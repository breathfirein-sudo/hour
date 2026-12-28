const db = require('../db');
const { syncInventoryFromDb, getLiveCerealPayload } = require('./cerealPriceService');

let settlementTimer = null;
let globalIo = null;

async function processDueCerealLots() {
  let client;
  try {
    client = await db.connect();
    await client.query('BEGIN');

    // Lock due SEALED lots only when a maturity holding plan was explicitly selected
    const dueRes = await client.query(
      `SELECT * FROM cereal_lots
       WHERE status = 'SEALED'
         AND holding_plan IS NOT NULL
         AND holding_plan <> 'none'
         AND COALESCE(holding_days, 0) > 0
         AND COALESCE(bonus_pct, 0) > 0
         AND settles_at <= NOW()
       FOR UPDATE SKIP LOCKED`
    );

    if (dueRes.rows.length === 0) {
      await client.query('COMMIT');
      return 0;
    }

    let settledCount = 0;
    for (const lot of dueRes.rows) {
      const netCredit = parseFloat(lot.net_credit_inr);
      const feeInr = parseFloat(lot.fee_inr);
      const qtyKg = parseFloat(lot.quantity_kg);

      // 1. Auto-credit user's wallet
      await client.query(
        `INSERT INTO "Wallet" ("userId", balance, "updatedAt")
         VALUES ($1, $2, NOW())
         ON CONFLICT ("userId") DO UPDATE
         SET balance = "Wallet".balance + $2, "updatedAt" = NOW()`,
        [lot.user_id, netCredit]
      );

      // 2. Log auto-sale transaction
      await client.query(
        `INSERT INTO "Transaction" ("userId", type, asset, amount, fee, gst, details, "createdAt")
         VALUES ($1, 'cereal_auto_sell', $2, $3, $4, 0, $5, NOW())`,
        [
          lot.user_id,
          lot.cereal_id,
          netCredit,
          feeInr,
          `Next-Day Auto-Sale (${lot.cereal_name} ${qtyKg.toFixed(2)} kg @ 1.1x hike, 0.01% fee ₹${feeInr.toFixed(2)})`
        ]
      );

      // 3. Mark lot SETTLED
      await client.query(
        `UPDATE cereal_lots SET status = 'SETTLED', settled_at = NOW() WHERE id = $1`,
        [lot.id]
      );

      // 4. Release sealed_kg back to unsealed_kg pool for next day's trading
      await client.query(
        `UPDATE cereal_inventory
         SET sealed_kg = GREATEST(0, sealed_kg - $1),
             unsealed_kg = LEAST(total_capacity_kg, unsealed_kg + $1),
             updated_at = NOW()
         WHERE cereal_id = $2`,
        [qtyKg, lot.cereal_id]
      );

      settledCount++;
      if (globalIo) {
        globalIo.emit('cereal_lot_settled', {
          userId: lot.user_id,
          lotId: lot.id,
          cerealId: lot.cereal_id,
          cerealName: lot.cereal_name,
          netCreditInr: netCredit
        });
      }
    }

    await client.query('COMMIT');
    if (settledCount > 0) {
      console.log(`[CerealSettlement] Auto-settled ${settledCount} T+1 cereal lot(s).`);
      await syncInventoryFromDb();
      if (globalIo) {
        globalIo.emit('cereal_rates_update', getLiveCerealPayload());
      }
    }
    return settledCount;
  } catch (err) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
    }
    console.error('[CerealSettlement] Error processing due lots:', err.message);
    return 0;
  } finally {
    if (client) client.release();
  }
}

function startCerealSettlementEngine(io) {
  globalIo = io;
  if (settlementTimer) clearInterval(settlementTimer);

  // Run immediately once after startup, then every 15 seconds for exact 24h settlement
  setTimeout(() => {
    processDueCerealLots();
  }, 4000);

  settlementTimer = setInterval(() => {
    processDueCerealLots();
  }, 15000);
}

module.exports = {
  processDueCerealLots,
  startCerealSettlementEngine
};

