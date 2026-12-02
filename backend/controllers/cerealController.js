const db = require('../db');
const {
  getLiveCerealRates,
  getLiveCerealPayload,
  setLiveApiEnabled,
  syncInventoryFromDb
} = require('../services/cerealPriceService');

const HIKE_MULTIPLIER = 1.1;
const PLATFORM_FEE_PCT = 0.01; // 0.01%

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
  const { cerealId, amountInr } = req.body;

  if (!userId) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const investAmount = Number(amountInr);
  if (!cerealId || !Number.isFinite(investAmount) || investAmount <= 0) {
    return res.status(400).json({ success: false, error: 'Valid cerealId and positive amountInr are required' });
  }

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
  const grossSaleInr = Number((investAmount * HIKE_MULTIPLIER).toFixed(2));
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

    // 1. Check 1,00,000 kg unsealed inventory pool
    const invRes = await client.query(
      `SELECT * FROM cereal_inventory WHERE cereal_id = $1 FOR UPDATE`,
      [cerealId]
    );
    if (invRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, error: 'Cereal inventory pool not initialized' });
    }

    const unsealedKg = parseFloat(invRes.rows[0].unsealed_kg);
    if (unsealedKg < qtyKg) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        error: `Insufficient unsealed stock in 1,00,000 kg pool. Remaining: ${unsealedKg.toFixed(2)} kg`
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

    // 3. Seal quantity in 1,00,000 kg inventory pool
    await client.query(
      `UPDATE cereal_inventory
       SET sealed_kg = sealed_kg + $1,
           unsealed_kg = GREATEST(0, unsealed_kg - $1),
           updated_at = NOW()
       WHERE cereal_id = $2`,
      [qtyKg, cerealId]
    );

    // 4. Create SEALED lot scheduled for exact 24 hours (T+1) auto-sale at 1.1x
    const purchasedAt = new Date();
    const settlesAt = new Date(purchasedAt.getTime() + 24 * 60 * 60 * 1000);
    const lotRes = await client.query(
      `INSERT INTO cereal_lots (
         user_id, user_email, cereal_id, cereal_name,
         invested_amount_inr, quantity_kg, buy_price_inr,
         hike_multiplier, platform_fee_pct, gross_sale_inr, fee_inr, net_credit_inr,
         status, purchased_at, settles_at
       ) VALUES (
         $1, $2, $3, $4,
         $5, $6, $7,
         $8, $9, $10, $11, $12,
         'SEALED', $13, $14
       ) RETURNING *`,
      [
        userId, userEmail, cerealId, cerealInfo.name,
        investAmount, qtyKg, marketPrice,
        HIKE_MULTIPLIER, PLATFORM_FEE_PCT, grossSaleInr, feeInr, netCreditInr,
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
        `Purchased ${qtyKg.toFixed(2)} kg ${cerealInfo.name} @ ₹${marketPrice.toFixed(2)}/kg${gstInr > 0 ? ` + ₹${gstInr.toFixed(2)} GST (${gstPct}%)` : ''} (24h Auto-Sale: ₹${netCreditInr.toFixed(2)})`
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
      message: `Purchased ${qtyKg.toFixed(2)} kg of ${cerealInfo.name}. Auto-sells in 24 hours at 1.1x (₹${netCreditInr.toLocaleString()}).`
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
  return res.status(400).json({
    success: false,
    error: 'Same-day selling is disabled. Purchased cereal lots automatically sell after 24 hours at 1.1x minus 0.01% platform fee.'
  });
};

