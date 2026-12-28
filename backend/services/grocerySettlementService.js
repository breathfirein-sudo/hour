const db = require('../db');
const { syncGroceryInventoryFromDb, getLiveGroceryPayload } = require('./groceryPriceService');

let settlementTimer = null;
let globalIo = null;

async function processDueGroceryLots() {
  let client;
  try {
    client = await db.connect();
    await client.query('BEGIN');

    const dueRes = await client.query(
      `SELECT * FROM grocery_lots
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

      await client.query(
        `INSERT INTO "Wallet" ("userId", balance, "updatedAt")
         VALUES ($1, $2, NOW())
         ON CONFLICT ("userId") DO UPDATE
         SET balance = "Wallet".balance + $2, "updatedAt" = NOW()`,
        [lot.user_id, netCredit]
      );

      await client.query(
        `INSERT INTO "Transaction" ("userId", type, asset, amount, fee, gst, details, "createdAt")
         VALUES ($1, 'grocery_auto_sell', $2, $3, $4, 0, $5, NOW())`,
        [
          lot.user_id,
          lot.grocery_id,
          netCredit,
          feeInr,
          `Maturity Auto-Sale (${lot.grocery_name} ${qtyKg.toFixed(2)} kg, +${lot.bonus_pct}% bonus, 0.01% fee ₹${feeInr.toFixed(2)})`
        ]
      );

      await client.query(
        `UPDATE grocery_lots SET status = 'SETTLED', settled_at = NOW() WHERE id = $1`,
        [lot.id]
      );

      await client.query(
        `UPDATE grocery_inventory
         SET sealed_kg = GREATEST(0, sealed_kg - $1),
             unsealed_kg = LEAST(total_capacity_kg, unsealed_kg + $1),
             updated_at = NOW()
         WHERE grocery_id = $2`,
        [qtyKg, lot.grocery_id]
      );

      settledCount++;
      if (globalIo) {
        globalIo.emit('grocery_lot_settled', {
          userId: lot.user_id,
          lotId: lot.id,
          groceryId: lot.grocery_id,
          groceryName: lot.grocery_name,
          netCreditInr: netCredit
        });
      }
    }

    await client.query('COMMIT');
    if (settledCount > 0) {
      await syncGroceryInventoryFromDb();
      if (globalIo) {
        globalIo.emit('grocery_rates_update', getLiveGroceryPayload());
      }
    }
    return settledCount;
  } catch (err) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    console.error('[GrocerySettlement] Error processing due lots:', err.message);
    return 0;
  } finally {
    if (client) client.release();
  }
}

function startGrocerySettlementEngine(io) {
  globalIo = io;
  if (settlementTimer) clearInterval(settlementTimer);

  setTimeout(() => processDueGroceryLots(), 5000);
  settlementTimer = setInterval(() => processDueGroceryLots(), 30000);
}

module.exports = {
  processDueGroceryLots,
  startGrocerySettlementEngine
};

