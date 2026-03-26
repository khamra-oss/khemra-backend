const express = require('express');
const router = express.Router();
const { addToCart, getCart, removeItem } = require('../controllers/cart.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect); // All cart routes need login

router.get('/', getCart);
router.post('/add', addToCart);
router.delete('/:productId', removeItem);

module.exports = router;