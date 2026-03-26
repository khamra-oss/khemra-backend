const express = require('express');
const router = express.Router();
const { 
    getProducts, getProductById, createProduct, updateProduct, deleteProduct ,getAdminStats
} = require('../controllers/product.controller');
const { protect, isAdmin } = require('../middleware/auth.middleware');
const upload = require('../middleware/multer');

// Public
router.get('/', getProducts);
router.get('/:id', getProductById);

// Admin
router.post('/', protect, isAdmin, upload.array('images', 5), createProduct);
router.put('/:id', protect, isAdmin, upload.array('images', 5), updateProduct);
router.delete('/:id', protect, isAdmin, deleteProduct);
router.get('/admin/stats', protect, isAdmin, getAdminStats);
module.exports = router;