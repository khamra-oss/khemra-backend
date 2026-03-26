const express = require('express');
const router = express.Router();
const { createOrder, getOrderById, getMyOrders, cancelOrder } = require('../controllers/order.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect); // Must be logged in to do anything with orders

router.post('/', createOrder);
router.get('/myorders', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/cancel', protect, cancelOrder);
module.exports = router;