const express = require('express');
const router = express.Router();
const groceryController = require('../controllers/groceryController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/live-rates', groceryController.getLiveRates);
router.get('/lots', requireAuth, groceryController.getUserLots);
router.post('/buy', requireAuth, groceryController.buyGrocery);
router.post('/sell', requireAuth, groceryController.sellGrocery);

module.exports = router;

