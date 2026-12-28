const db = require('../db');
const {
  getLiveGroceryRates,
  getLiveGroceryPayload,
  syncGroceryInventoryFromDb
} = require('../services/groceryPriceService');

const PLATFORM_FEE_PCT = 0.01; // 0.01%

const HOLDING_TIERS = {
  'none': { key: 'none', label: 'No Lock (Market Price)', days: 0, bonusPct: 0, multiplier: 1.00 },
  '1m': { key: '1m', label: 'Every Month', days: 30, bonusPct: 2, multiplier: 1.02 },
  '6m': { key: '6m', label: '6 Months', days: 180, bonusPct: 5, multiplier: 1.05 },
  '1y': { key: '1y', label: '1 Year', days: 365, bonusPct: 10, multiplier: 1.10 }
};

function getElapsedBonus(purchasedAt) {
  const days = (Date.now() - new Date(purchasedAt).getTime()) / (1000 * 60 * 60 * 24);
  if (days >= 365) return { days, bonusPct: 10, multiplier: 1.10, tierLabel: '1 Year (+10%)' };
  if (days >= 180) return { days, bonusPct: 5, multiplier: 1.05, tierLabel: '6 Months (+5%)' };
  if (days >= 30) return { days, bonusPct: 2, multiplier: 1.02, tierLabel: 'Every Month (+2%)' };
  return { days, bonusPct: 0, multiplier: 1.00, tierLabel: 'Standard (0% bonus)' };
}

exports.getLiveRates = async (req, res) => {
  await syncGroceryInventoryFromDb();
  return res.json({
    success: true,
    ...getLiveGroceryPayload()
  });
};

exports.getUserLots = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const result = await db.query(
      `SELECT * FROM grocery_lots WHERE user_id = $1 ORDER BY purchased_at DESC`,
      [userId]
    );
    return res.json({ success: true, lots: result.rows });
  } catch (err) {
    console.error('[GroceryController] getUserLots error:', err.message);
    return res.status(500).json({ success: false, error: 'Failed to load grocery orders' });
  }
};

exports.buyGrocery = async (req, res) => {
  const userId = req.user?.id;
  const userEmail = req.user?.email;
  const { groceryId, amountInr, holdingPlan = 'none' } = req.body;

  if (!userId) return res.status(401).json({ success: false, error: 'Unauthorized' });

  const investAmount = Number(amountInr);
  if (!groceryId || !Number.isFinite(investAmount) || investAmount <= 0) {
    return res.status(400).json({ success: false, error: 'Valid groceryId and positive amountInr are required' });
  }

  const tier = HOLDING_TIERS[holdingPlan] || HOLDING_TIERS['none'];
  const rates = getLiveGroceryRates();
  const item = rates[groceryId];
  if (!item) return res.status(404).json({ success: false, error: 'Grocery item not found' });

  const marketPrice = Number(item.price);
  if (!marketPrice || marketPrice <= 0) {
    return res.status(400).json({ success: false, error: 'Invalid market price for item' });
  }

  const qtyKg = Number((investAmount / marketPrice).toFixed(4));
  const grossSaleInr = Number((investAmount * tier.multiplier).toFixed(2));
  const feeInr = Number(((investAmount * PLATFORM_FEE_PCT) / 100).toFixed(2));
  const netCreditInr = Number((grossSaleInr - feeInr).toFixed(2));

  let gstPct = 0;
  try {
    const gstRes = await db.query(`SELECT value FROM platform_settings WHERE key = 'gst_percentage'`);
    if (gstRes.rows.length > 0) gstPct = Math.max(0, parseFloat(gstRes.rows[0].value) || 0);
  } catch {
    gstPct = 0;
  }
  const gstInr = Number(((investAmount * gstPct) / 100).toFixed(2));
  const totalDebitInr = Number((investAmount + gstInr).toFixed(2));

  let client;
  try {
    client = await db.connect();
    await client.query('BEGIN');

    const invRes = await client.query(
      `SELECT * FROM grocery_inventory WHERE grocery_id = $1 FOR UPDATE`,
      [groceryId]
    );
    if (invRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, error: 'Grocery inventory pool not initialized' });
    }

    const availableKg = parseFloat(invRes.rows[0].unsealed_kg);
    if (availableKg < qtyKg) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        error: `Insufficient stock in 1,00,000 kg pool. Remaining: ${availableKg.toFixed(2)} kg`
      });
    }

    const walletRes = await client.query(
      `SELECT balance FROM "Wallet" WHERE "userId" = $1 FOR UPDATE`,
      [userId]
    );
    const currentBalance = walletRes.rows.length > 0 ? parseFloat(walletRes.rows[0].balance) : 0;
    if (currentBalance < totalDebitInr) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        error: `Insufficient wallet balance. Available: ₹${currentBalance.toFixed(2)}, Required: ₹${totalDebitInr.toFixed(2)}${gstInr > 0 ? ` (incl. ₹${gstInr.toFixed(2)} GST)` : ''}`
      });
    }

    const updatedWallet = await client.query(
      `UPDATE "Wallet" SET balance = balance - $1, "updatedAt" = NOW() WHERE "userId" = $2 RETURNING balance`,
      [totalDebitInr, userId]
    );

    await client.query(
      `UPDATE grocery_inventory
       SET sealed_kg = sealed_kg + $1,
           unsealed_kg = GREATEST(0, unsealed_kg - $1),
           updated_at = NOW()
       WHERE grocery_id = $2`,
      [qtyKg, groceryId]
    );

    const purchasedAt = new Date();
    // No-lock ('none') orders never auto-sell; push settles_at far into the future so only manual Sell Now closes them
    const settlesAt = tier.days > 0
      ? new Date(purchasedAt.getTime() + tier.days * 24 * 60 * 60 * 1000)
      : new Date(purchasedAt.getTime() + 100 * 365 * 24 * 60 * 60 * 1000);
    const lotRes = await client.query(
      `INSERT INTO grocery_lots (
         user_id, user_email, grocery_id, grocery_name,
         invested_amount_inr, quantity_kg, buy_price_inr,
         holding_plan, holding_days, bonus_pct,
         hike_multiplier, platform_fee_pct, gross_sale_inr, fee_inr, net_credit_inr,
         status, purchased_at, settles_at
       ) VALUES (
         $1, $2, $3, $4,
         $5, $6, $7,
         $8, $9, $10,
         $11, $12, $13, $14, $15,
         'SEALED', $16, $17
       ) RETURNING *`,
      [
        userId, userEmail, groceryId, item.name,
        investAmount, qtyKg, marketPrice,
        tier.key, tier.days, tier.bonusPct,
        tier.multiplier, PLATFORM_FEE_PCT, grossSaleInr, feeInr, netCreditInr,
        purchasedAt.toISOString(), settlesAt.toISOString()
      ]
    );

    await client.query(
      `INSERT INTO "Transaction" ("userId", type, asset, amount, fee, gst, details, "createdAt")
       VALUES ($1, 'grocery_buy', $2, $3, 0, $4, $5, NOW())`,
      [
        userId,
        groceryId,
        totalDebitInr,
        gstInr,
        `Purchased ${qtyKg.toFixed(2)} kg ${item.name} @ ₹${marketPrice.toFixed(2)}/kg (${tier.label} +${tier.bonusPct}% target)${gstInr > 0 ? ` + ₹${gstInr.toFixed(2)} GST (${gstPct}%)` : ''}`
      ]
    );

    await client.query('COMMIT');

    await syncGroceryInventoryFromDb();
    const io = req.app.get('io');
    if (io) io.emit('grocery_rates_update', getLiveGroceryPayload());

    return res.json({
      success: true,
      lot: lotRes.rows[0],
      newWalletBalance: parseFloat(updatedWallet.rows[0].balance),
      message: `Purchased ${qtyKg.toFixed(2)} kg of ${item.name}. Sell anytime, or hold ${tier.label} for +${tier.bonusPct}% (₹${netCreditInr.toLocaleString('en-IN')}).`
    });
  } catch (err) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    console.error('[GroceryController] buyGrocery error:', err.message);
    return res.status(500).json({ success: false, error: 'Failed to process grocery purchase' });
  } finally {
    if (client) client.release();
  }
};

exports.sellGrocery = async (req, res) => {
  const userId = req.user?.id;
  const { lotId, groceryId } = req.body;

  if (!userId) return res.status(401).json({ success: false, error: 'Unauthorized' });

  let client;
  try {
    client = await db.connect();
    await client.query('BEGIN');

    let lotRes;
    if (lotId) {
      lotRes = await client.query(
        `SELECT * FROM grocery_lots WHERE id = $1 AND user_id = $2 AND status = 'SEALED' FOR UPDATE`,
        [lotId, userId]
      );
    } else if (groceryId) {
      lotRes = await client.query(
        `SELECT * FROM grocery_lots WHERE grocery_id = $1 AND user_id = $2 AND status = 'SEALED' ORDER BY purchased_at ASC LIMIT 1 FOR UPDATE`,
        [groceryId, userId]
      );
    } else {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, error: 'lotId or groceryId is required' });
    }

    if (lotRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, error: 'No active grocery order found to sell.' });
    }

    const lot = lotRes.rows[0];
    const investAmount = parseFloat(lot.invested_amount_inr);
    const qtyKg = parseFloat(lot.quantity_kg);
    const elapsed = getElapsedBonus(lot.purchased_at);

    const grossSaleInr = Number((investAmount * elapsed.multiplier).toFixed(2));
    const feeInr = Number(((investAmount * PLATFORM_FEE_PCT) / 100).toFixed(2));
    const netCreditInr = Number((grossSaleInr - feeInr).toFixed(2));

    const updatedWallet = await client.query(
      `INSERT INTO "Wallet" ("userId", balance, "updatedAt")
       VALUES ($1, $2, NOW())
       ON CONFLICT ("userId") DO UPDATE
       SET balance = "Wallet".balance + $2, "updatedAt" = NOW()
       RETURNING balance`,
      [userId, netCreditInr]
    );

    await client.query(
      `INSERT INTO "Transaction" ("userId", type, asset, amount, fee, gst, details, "createdAt")
       VALUES ($1, 'grocery_sell', $2, $3, $4, 0, $5, NOW())`,
      [
        userId,
        lot.grocery_id,
        netCreditInr,
        feeInr,
        `Sold ${qtyKg.toFixed(2)} kg ${lot.grocery_name} (${elapsed.tierLabel}, 0.01% fee ₹${feeInr.toFixed(2)})`
      ]
    );

    await client.query(
      `UPDATE grocery_lots
       SET status = 'SETTLED',
           bonus_pct = $2,
           hike_multiplier = $3,
           gross_sale_inr = $4,
           fee_inr = $5,
           net_credit_inr = $6,
           settled_at = NOW()
       WHERE id = $1`,
      [lot.id, elapsed.bonusPct, elapsed.multiplier, grossSaleInr, feeInr, netCreditInr]
    );

    await client.query(
      `UPDATE grocery_inventory
       SET sealed_kg = GREATEST(0, sealed_kg - $1),
           unsealed_kg = LEAST(total_capacity_kg, unsealed_kg + $1),
           updated_at = NOW()
       WHERE grocery_id = $2`,
      [qtyKg, lot.grocery_id]
    );

    await client.query('COMMIT');

    await syncGroceryInventoryFromDb();
    const io = req.app.get('io');
    if (io) {
      io.emit('grocery_rates_update', getLiveGroceryPayload());
      io.emit('grocery_lot_settled', {
        userId,
        lotId: lot.id,
        groceryId: lot.grocery_id,
        groceryName: lot.grocery_name,
        netCreditInr
      });
    }

    return res.json({
      success: true,
      netCreditInr,
      bonusPct: elapsed.bonusPct,
      newWalletBalance: parseFloat(updatedWallet.rows[0].balance),
      message: `Sold ${qtyKg.toFixed(2)} kg of ${lot.grocery_name} (${elapsed.tierLabel}). ₹${netCreditInr.toLocaleString('en-IN')} credited to your wallet.`
    });
  } catch (err) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    console.error('[GroceryController] sellGrocery error:', err.message);
    return res.status(500).json({ success: false, error: 'Failed to sell grocery order' });
  } finally {
    if (client) client.release();
  }
};

