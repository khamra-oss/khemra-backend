const express = require('express');
const router = express.Router();
const { 
    createCategory, 
    getCategories, 
    updateCategory, 
    deleteCategory 
} = require('../controllers/category.controller');

const { protect, isAdmin } = require('../middleware/auth.middleware');
const upload = require('../middleware/multer');

// Public
router.get('/', getCategories);

// Admin Only
router.post('/', protect, isAdmin, upload.single('image'), createCategory);
router.put('/:id', protect, isAdmin, upload.single('image'), updateCategory);
router.delete('/:id', protect, isAdmin, deleteCategory);

module.exports = router;