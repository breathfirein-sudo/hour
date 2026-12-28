const db = require('../db');
const {
  getLiveCerealRates,
  getLiveCerealPayload,
  setLiveApiEnabled,
  syncInventoryFromDb
} = require('../services/cerealPriceService');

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
  await syncInventoryFromDb();
  return res.json({
    success: true,
    ...getLiveCerealPayload()
  });
};

exports.toggleLiveApi = async (req, res) => {
  const { enabled } = req.body;
  const payload = setLiveApiEnabled(Boolean(enabled));
  return res.json({
    success: true,
    ...payload
  });
};

exports.getUserLots = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }
    const result = await db.query(
      `SELECT * FROM cereal_lots WHERE user_id = $1 ORDER BY purchased_at DESC`,
      [userId]
    );
    return res.json({
      success: true,
      lots: result.rows
    });
  } catch (err) {
    console.error('[CerealController] getUserLots error:', err.message);
    return res.status(500).json({ success: false, error: 'Failed to load cereal lots' });
  }
};

exports.buyCereal = async (req, res) => {
  const userId = req.user?.id;
  const userEmail = req.user?.email;
  const { cerealId, amountInr, holdingPlan = 'none' } = req.body;

  if (!userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const investAmount = Number(amountInr);
  if (!cerealId || !Number.isFinite(investAmount) || investAmount <= 0) {
    return res.status(400).json({ success: false, error: 'Valid cerealId and positive amountInr are required' });
  }

  const tier = HOLDING_TIERS[holdingPlan] || HOLDING_TIERS['none'];
  const rates = getLiveCerealRates();
  const cerealInfo = rates[cerealId];
  if (!cerealInfo) {
    return res.status(404).json({ success: false, error: 'Cereal variety not found' });
  }

  const marketPrice = Number(cerealInfo.price);
  if (!marketPrice || marketPrice <= 0) {
    return res.status(400).json({ success: false, error: 'Invalid market price for cereal' });
  }

  const qtyKg = Number((investAmount / marketPrice).toFixed(4));
  const grossSaleInr = Number((investAmount * tier.multiplier).toFixed(2));
  const feeInr = Number(((investAmount * PLATFORM_FEE_PCT) / 100).toFixed(2)); // 0.01%
  const netCreditInr = Number((grossSaleInr - feeInr).toFixed(2));

  let gstPct = 0;
  try {
    const gstRes = await db.query(`SELECT value FROM platform_settings WHERE key = 'gst_percentage'`);
    if (gstRes.rows.length > 0) {
      gstPct = Math.max(0, parseFloat(gstRes.rows[0].value) || 0);
    }
  } catch {
    gstPct = 0;
  }
  const gstInr = Number(((investAmount * gstPct) / 100).toFixed(2));
  const totalDebitInr = Number((investAmount + gstInr).toFixed(2));

  let client;
  try {
    client = await db.connect();
    await client.query('BEGIN');

    // 1. Check 1,00,000 kg available inventory pool
    const invRes = await client.query(
      `SELECT * FROM cereal_inventory WHERE cereal_id = $1 FOR UPDATE`,
      [cerealId]
    );
    if (invRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, error: 'Cereal inventory pool not initialized' });
    }

    const availableKg = parseFloat(invRes.rows[0].unsealed_kg);
    if (availableKg < qtyKg) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        error: `Insufficient stock in 1,00,000 kg pool. Remaining: ${availableKg.toFixed(2)} kg`
      });
    }

    // 2. Check & debit user wallet (principal + GST if configured)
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

    // 3. Reserve quantity in 1,00,000 kg pool
    await client.query(
      `UPDATE cereal_inventory
       SET sealed_kg = sealed_kg + $1,
           unsealed_kg = GREATEST(0, unsealed_kg - $1),
           updated_at = NOW()
       WHERE cereal_id = $2`,
      [qtyKg, cerealId]
    );

    // 4. Create active holding lot (sellable anytime; no-lock 'none' orders NEVER auto-sell)
    const purchasedAt = new Date();
    const settlesAt = tier.days > 0
      ? new Date(purchasedAt.getTime() + tier.days * 24 * 60 * 60 * 1000)
      : new Date(purchasedAt.getTime() + 100 * 365 * 24 * 60 * 60 * 1000);
    const lotRes = await client.query(
      `INSERT INTO cereal_lots (
         user_id, user_email, cereal_id, cereal_name,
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
        userId, userEmail, cerealId, cerealInfo.name,
        investAmount, qtyKg, marketPrice,
        tier.key, tier.days, tier.bonusPct,
        tier.multiplier, PLATFORM_FEE_PCT, grossSaleInr, feeInr, netCreditInr,
        purchasedAt.toISOString(), settlesAt.toISOString()
      ]
    );

    // 5. Log transaction
    await client.query(
      `INSERT INTO "Transaction" ("userId", type, asset, amount, fee, gst, details, "createdAt")
       VALUES ($1, 'cereal_buy', $2, $3, 0, $4, $5, NOW())`,
      [
        userId,
        cerealId,
        totalDebitInr,
        gstInr,
        `Purchased ${qtyKg.toFixed(2)} kg ${cerealInfo.name} @ ₹${marketPrice.toFixed(2)}/kg (${tier.label} +${tier.bonusPct}% target)${gstInr > 0 ? ` + ₹${gstInr.toFixed(2)} GST (${gstPct}%)` : ''}`
      ]
    );

    await client.query('COMMIT');

    await syncInventoryFromDb();
    const io = req.app.get('io');
    if (io) {
      io.emit('cereal_rates_update', getLiveCerealPayload());
    }

    return res.json({
      success: true,
      lot: lotRes.rows[0],
      newWalletBalance: parseFloat(updatedWallet.rows[0].balance),
      message: `Purchased ${qtyKg.toFixed(2)} kg of ${cerealInfo.name}. Sell anytime, or hold ${tier.label} for +${tier.bonusPct}% (₹${netCreditInr.toLocaleString('en-IN')}).`
    });
  } catch (err) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
    }
    console.error('[CerealController] buyCereal error:', err.message);
    return res.status(500).json({ success: false, error: 'Failed to process cereal purchase' });
  } finally {
    if (client) client.release();
  }
};

exports.sellCereal = async (req, res) => {
  const userId = req.user?.id;
  const { lotId, cerealId } = req.body;

  if (!userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  let client;
  try {
    client = await db.connect();
    await client.query('BEGIN');

    let lotRes;
    if (lotId) {
      lotRes = await client.query(
        `SELECT * FROM cereal_lots WHERE id = $1 AND user_id = $2 AND status = 'SEALED' FOR UPDATE`,
        [lotId, userId]
      );
    } else if (cerealId) {
      lotRes = await client.query(
        `SELECT * FROM cereal_lots WHERE cereal_id = $1 AND user_id = $2 AND status = 'SEALED' ORDER BY purchased_at ASC LIMIT 1 FOR UPDATE`,
        [cerealId, userId]
      );
    } else {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, error: 'lotId or cerealId is required' });
    }

    if (lotRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, error: 'No active cereal order found to sell.' });
    }

    const lot = lotRes.rows[0];
    const investAmount = parseFloat(lot.invested_amount_inr);
    const qtyKg = parseFloat(lot.quantity_kg);
    const elapsed = getElapsedBonus(lot.purchased_at);

    const grossSaleInr = Number((investAmount * elapsed.multiplier).toFixed(2));
    const feeInr = Number(((investAmount * PLATFORM_FEE_PCT) / 100).toFixed(2));
    const netCreditInr = Number((grossSaleInr - feeInr).toFixed(2));

    // 1. Credit user wallet
    const updatedWallet = await client.query(
      `INSERT INTO "Wallet" ("userId", balance, "updatedAt")
       VALUES ($1, $2, NOW())
       ON CONFLICT ("userId") DO UPDATE
       SET balance = "Wallet".balance + $2, "updatedAt" = NOW()
       RETURNING balance`,
      [userId, netCreditInr]
    );

    // 2. Log sale transaction
    await client.query(
      `INSERT INTO "Transaction" ("userId", type, asset, amount, fee, gst, details, "createdAt")
       VALUES ($1, 'cereal_sell', $2, $3, $4, 0, $5, NOW())`,
      [
        userId,
        lot.cereal_id,
        netCreditInr,
        feeInr,
        `Sold ${qtyKg.toFixed(2)} kg ${lot.cereal_name} (${elapsed.tierLabel}, 0.01% fee ₹${feeInr.toFixed(2)})`
      ]
    );

    // 3. Mark lot settled
    await client.query(
      `UPDATE cereal_lots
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

    // 4. Return quantity to 1,00,000 kg available pool
    await client.query(
      `UPDATE cereal_inventory
       SET sealed_kg = GREATEST(0, sealed_kg - $1),
           unsealed_kg = LEAST(total_capacity_kg, unsealed_kg + $1),
           updated_at = NOW()
       WHERE cereal_id = $2`,
      [qtyKg, lot.cereal_id]
    );

    await client.query('COMMIT');

    await syncInventoryFromDb();
    const io = req.app.get('io');
    if (io) {
      io.emit('cereal_rates_update', getLiveCerealPayload());
      io.emit('cereal_lot_settled', {
        userId,
        lotId: lot.id,
        cerealId: lot.cereal_id,
        cerealName: lot.cereal_name,
        netCreditInr
      });
    }

    return res.json({
      success: true,
      netCreditInr,
      bonusPct: elapsed.bonusPct,
      newWalletBalance: parseFloat(updatedWallet.rows[0].balance),
      message: `Sold ${qtyKg.toFixed(2)} kg of ${lot.cereal_name} (${elapsed.tierLabel}). ₹${netCreditInr.toLocaleString('en-IN')} credited to your wallet.`
    });
  } catch (err) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
    }
    console.error('[CerealController] sellCereal error:', err.message);
    return res.status(500).json({ success: false, error: 'Failed to sell cereal order' });
  } finally {
    if (client) client.release();
  }
};
