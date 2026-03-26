const express = require('express');
const router = express.Router();
const { initiatePayment, verifyStatus } = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/:orderId', protect, initiatePayment);
router.get('/verify/:md5', protect, verifyStatus);

module.exports = router;