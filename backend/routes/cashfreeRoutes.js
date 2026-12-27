const express = require('express');
const router = express.Router();
const cashfreeController = require('../controllers/cashfreeController');
const { requireAuth } = require('../middleware/authMiddleware');

// Public config check (only exposes configured flag + environment)
router.get('/config', cashfreeController.getConfig);

// Public server-to-server webhook (verified via HMAC-SHA256 x-webhook-signature)
router.post('/webhook', cashfreeController.handleWebhook);

// Protected user endpoints
router.post('/create-order', requireAuth, cashfreeController.createOrder);
router.post('/verify-order', requireAuth, cashfreeController.verifyOrder);

module.exports = router;

