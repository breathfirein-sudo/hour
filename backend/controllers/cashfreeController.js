const axios = require('axios');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const db = require('../db');

const prisma = new PrismaClient();

const CASHFREE_API_VERSION = '2023-08-01';

function getCashfreeConfig(reqOrigin) {
  const appId = (process.env.CASHFREE_APP_ID || '').trim();
  const secretKey = (process.env.CASHFREE_SECRET_KEY || '').trim();
  // Auto-detect environment from Cashfree key prefix so Sandbox/Prod keys never mismatch URLs
  let env = (process.env.CASHFREE_ENV || 'SANDBOX').toUpperCase() === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX';
  if (secretKey.startsWith('cfsk_ma_prod_')) {
    env = 'PRODUCTION';
  } else if (secretKey.startsWith('cfsk_ma_test_') || appId.toUpperCase().startsWith('TEST')) {
    env = 'SANDBOX';
  }
  const baseUrl = env === 'PRODUCTION'
    ? 'https://api.cashfree.com/pg'
    : 'https://sandbox.cashfree.com/pg';
  const envReturnUrl = (process.env.CASHFREE_RETURN_URL || process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '');
  const returnUrlBase = (reqOrigin && /^https?:\/\//i.test(reqOrigin))
    ? reqOrigin.replace(/\/$/, '')
    : envReturnUrl;

  return {
    env,
    appId,
    secretKey,
    baseUrl,
    returnUrlBase,
    configured: Boolean(appId && secretKey)
  };
}

function getCashfreeHeaders(cfg) {
  return {
    'x-client-id': cfg.appId,
    'x-client-secret': cfg.secretKey,
    'x-api-version': CASHFREE_API_VERSION,
    'Content-Type': 'application/json'
  };
}

async function getMinDepositInr() {
  try {
    const res = await db.query(
      "SELECT value FROM platform_settings WHERE key = 'min_deposit_inr' LIMIT 1"
    );
    const val = parseFloat(res.rows?.[0]?.value);
    return Number.isFinite(val) && val > 0 ? val : 100;
  } catch {
    return 100;
  }
}

/**
 * Idempotently credits a PAID Cashfree order inside a Prisma transaction.
 * Safe to call from both /verify-order and /webhook without double-crediting.
 */
async function creditPaidOrder(orderId, cfPaymentId, io) {
  const existing = await prisma.payment.findUnique({
    where: { orderId },
    include: { user: true }
  });

  if (!existing) {
    return { found: false, alreadyProcessed: false };
  }

  if (existing.status === 'successful') {
    const wallet = await prisma.wallet.findUnique({ where: { userId: existing.userId } });
    return {
      found: true,
      alreadyProcessed: true,
      isUnlock: existing.paymentMethod === 'cashfree_unlock',
      newBalance: wallet ? wallet.balance : null,
      amount: existing.amount
    };
  }

  const isUnlock = existing.paymentMethod === 'cashfree_unlock';

  if (isUnlock) {
    await prisma.$transaction([
      prisma.payment.update({
        where: { orderId },
        data: {
          status: 'successful',
          paymentId: cfPaymentId || existing.paymentId || orderId
        }
      }),
      prisma.user.update({
        where: { id: existing.userId },
        data: { isUnlocked: true }
      }),
      prisma.transaction.create({
        data: {
          userId: existing.userId,
          type: 'unlock_fee',
          asset: 'wallet',
          amount: existing.amount,
          details: `Account unlocked via Cashfree (Order: ${orderId}${cfPaymentId ? `, Payment: ${cfPaymentId}` : ''})`
        }
      })
    ]);

    if (io) {
      io.emit('wallet_updated', { userId: existing.userId, isUnlocked: true, orderId });
    }

    return { found: true, alreadyProcessed: false, isUnlock: true, newBalance: null, amount: existing.amount };
  }

  // Atomic conditional update ensures only one concurrent call credits the wallet
  const updatedWallet = await prisma.$transaction(async (tx) => {
    const lock = await tx.payment.updateMany({
      where: { orderId, status: { not: 'successful' } },
      data: {
        status: 'successful',
        paymentId: cfPaymentId || existing.paymentId || orderId
      }
    });

    if (lock.count === 0) {
      return null; // Already credited by a racing webhook/verify call
    }

    const wallet = await tx.wallet.upsert({
      where: { userId: existing.userId },
      update: { balance: { increment: existing.amount } },
      create: { userId: existing.userId, balance: existing.amount }
    });

    await tx.transaction.create({
      data: {
        userId: existing.userId,
        type: 'deposit',
        asset: 'wallet',
        amount: existing.amount,
        details: `Deposited via Cashfree PG (Order: ${orderId}${cfPaymentId ? `, Payment: ${cfPaymentId}` : ''})`
      }
    });

    return wallet;
  });

  if (!updatedWallet) {
    const wallet = await prisma.wallet.findUnique({ where: { userId: existing.userId } });
    return {
      found: true,
      alreadyProcessed: true,
      isUnlock: false,
      newBalance: wallet ? wallet.balance : null,
      amount: existing.amount
    };
  }

  if (io) {
    io.emit('wallet_updated', {
      userId: existing.userId,
      email: existing.user?.email,
      balance: updatedWallet.balance,
      orderId
    });
  }

  return {
    found: true,
    alreadyProcessed: false,
    isUnlock: false,
    newBalance: updatedWallet.balance,
    amount: existing.amount
  };
}

exports.getConfig = (req, res) => {
  const cfg = getCashfreeConfig();
  return res.json({
    success: true,
    configured: cfg.configured,
    environment: cfg.env
  });
};

exports.createOrder = async (req, res) => {
  try {
    const cfg = getCashfreeConfig(req.headers.origin);
    if (!cfg.configured) {
      return res.status(503).json({
        success: false,
        error: 'Cashfree API keys are not configured yet. Add CASHFREE_APP_ID and CASHFREE_SECRET_KEY in backend/.env.'
      });
    }

    const user = req.user;
    const { amount, type = 'deposit' } = req.body;
    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ success: false, error: 'Please enter a valid positive amount.' });
    }

    if (type === 'unlock') {
      if (parsedAmount !== 10) {
        return res.status(400).json({ success: false, error: 'Unlock fee must be exactly ₹10.' });
      }
    } else {
      const minDeposit = await getMinDepositInr();
      if (parsedAmount < minDeposit || parsedAmount > 100000) {
        return res.status(400).json({
          success: false,
          error: `Deposit amount must be between ₹${minDeposit} and ₹1,00,000.`
        });
      }
    }

    const orderId = `cf_${user.id}_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;
    const cleanPhone = String(user.phone || '').replace(/\D/g, '').slice(-10);
    const customerPhone = cleanPhone.length === 10 ? cleanPhone : '9999999999';

    const payload = {
      order_id: orderId,
      order_amount: Number(parsedAmount.toFixed(2)),
      order_currency: 'INR',
      customer_details: {
        customer_id: `cust_${user.id}`,
        customer_name: user.name || user.email.split('@')[0] || 'Investhour User',
        customer_email: user.email,
        customer_phone: customerPhone
      },
      order_note: type === 'unlock' ? 'Investhour Account Unlock' : 'Investhour Wallet Deposit'
    };

    // Cashfree PRODUCTION requires return_url to be HTTPS; omit on local http:// dev (modal checkout verifies directly)
    const isHttpsReturn = cfg.returnUrlBase.startsWith('https://');
    if (cfg.env === 'SANDBOX' || isHttpsReturn) {
      payload.order_meta = {
        return_url: `${cfg.returnUrlBase}/?cf_order_id={order_id}`
      };
    }

    const cfRes = await axios.post(`${cfg.baseUrl}/orders`, payload, {
      headers: getCashfreeHeaders(cfg),
      timeout: 15000
    });

    const data = cfRes.data;
    if (!data || !data.payment_session_id) {
      return res.status(502).json({
        success: false,
        error: 'Cashfree did not return a valid payment session.'
      });
    }

    await prisma.payment.create({
      data: {
        userId: user.id,
        orderId,
        amount: Number(parsedAmount.toFixed(2)),
        currency: 'INR',
        status: 'created',
        paymentMethod: type === 'unlock' ? 'cashfree_unlock' : 'cashfree'
      }
    });

    return res.status(200).json({
      success: true,
      orderId: data.order_id || orderId,
      paymentSessionId: data.payment_session_id,
      environment: cfg.env.toLowerCase() // 'sandbox' | 'production'
    });
  } catch (error) {
    const cfMsg = error.response?.data?.message || error.message || 'Failed to create Cashfree order';
    console.error('[CASHFREE] createOrder error:', error.response?.data || error.message);
    const isNotEnabled = String(cfMsg).toLowerCase().includes('transactions are not enabled');
    return res.status(error.response?.status || 500).json({
      success: false,
      error: isNotEnabled
        ? 'Cashfree Production PG is not activated on this account yet ("transactions are not enabled"). Click "Switch to Test" in Cashfree, paste your Test keys (cfsk_ma_test_...) into backend/.env to test immediately, or complete Cashfree activation for live payments.'
        : `Cashfree Order Error: ${cfMsg}`
    });
  }
};

exports.verifyOrder = async (req, res) => {
  try {
    const cfg = getCashfreeConfig();
    if (!cfg.configured) {
      return res.status(503).json({
        success: false,
        error: 'Cashfree API keys are not configured.'
      });
    }

    const { orderId } = req.body;
    if (!orderId || typeof orderId !== 'string') {
      return res.status(400).json({ success: false, error: 'orderId is required.' });
    }

    const localPayment = await prisma.payment.findUnique({ where: { orderId } });
    if (!localPayment || localPayment.userId !== req.user.id) {
      return res.status(404).json({ success: false, error: 'Payment order not found.' });
    }

    const cfRes = await axios.get(`${cfg.baseUrl}/orders/${encodeURIComponent(orderId)}`, {
      headers: getCashfreeHeaders(cfg),
      timeout: 15000
    });

    const orderStatus = cfRes.data?.order_status;
    if (orderStatus === 'PAID') {
      const cfPaymentId = cfRes.data?.cf_order_id ? String(cfRes.data.cf_order_id) : undefined;
      const result = await creditPaidOrder(orderId, cfPaymentId, req.app.get('io'));
      return res.status(200).json({
        success: true,
        orderStatus: 'PAID',
        alreadyProcessed: result.alreadyProcessed,
        isUnlock: result.isUnlock,
        newBalance: result.newBalance,
        amount: result.amount,
        message: result.alreadyProcessed
          ? 'Payment already verified and credited.'
          : result.isUnlock
            ? 'Payment verified and account unlocked!'
            : `₹${Number(result.amount).toFixed(2)} added to your wallet via Cashfree!`
      });
    }

    if (orderStatus === 'EXPIRED' || orderStatus === 'TERMINATED') {
      await prisma.payment.updateMany({
        where: { orderId, status: { not: 'successful' } },
        data: { status: 'failed' }
      });
    }

    return res.status(200).json({
      success: false,
      orderStatus: orderStatus || 'ACTIVE',
      message: `Payment status is ${orderStatus || 'PENDING'}.`
    });
  } catch (error) {
    const cfMsg = error.response?.data?.message || error.message || 'Verification failed';
    console.error('[CASHFREE] verifyOrder error:', error.response?.data || error.message);
    return res.status(500).json({
      success: false,
      error: `Cashfree Verify Error: ${cfMsg}`
    });
  }
};

exports.handleWebhook = async (req, res) => {
  try {
    const cfg = getCashfreeConfig();
    if (!cfg.configured) {
      return res.status(503).json({ success: false, error: 'Not configured' });
    }

    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];
    const rawBody = req.rawBody;

    if (!signature || !timestamp || !rawBody) {
      return res.status(400).json({ success: false, error: 'Missing webhook signature headers or body' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', cfg.secretKey)
      .update(`${timestamp}${rawBody}`)
      .digest('base64');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSignature);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      console.warn('[CASHFREE WEBHOOK] Invalid signature rejected');
      return res.status(401).json({ success: false, error: 'Invalid signature' });
    }

    const event = req.body;
    const eventType = event?.type;
    const orderId = event?.data?.order?.order_id;
    const paymentStatus = event?.data?.payment?.payment_status;
    const cfPaymentId = event?.data?.payment?.cf_payment_id ? String(event.data.payment.cf_payment_id) : undefined;

    if (eventType === 'PAYMENT_SUCCESS_WEBHOOK' && paymentStatus === 'SUCCESS' && orderId) {
      await creditPaidOrder(orderId, cfPaymentId, req.app.get('io'));
      console.log(`[CASHFREE WEBHOOK] Credited order ${orderId}`);
    } else if (
      (eventType === 'PAYMENT_FAILED_WEBHOOK' || eventType === 'PAYMENT_USER_DROPPED_WEBHOOK') &&
      orderId
    ) {
      await prisma.payment.updateMany({
        where: { orderId, status: { not: 'successful' } },
        data: { status: 'failed' }
      });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('[CASHFREE WEBHOOK] Error:', error.message);
    return res.status(500).json({ success: false, error: 'Webhook processing failed' });
  }
};

