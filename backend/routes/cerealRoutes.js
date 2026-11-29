const express = require('express');
const router = express.Router();
const cerealController = require('../controllers/cerealController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/live-rates', cerealController.getLiveRates);
router.post('/toggle-live-api', cerealController.toggleLiveApi);
router.get('/lots', requireAuth, cerealController.getUserLots);
router.post('/buy', requireAuth, cerealController.buyCereal);
router.post('/sell', requireAuth, cerealController.sellCereal);

module.exports = router;
