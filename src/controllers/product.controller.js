const Product = require('../models/product.model');
const Category = require('../models/category.model');
const { uploadSingle, deleteImage } = require('../services/upload.service');
const fs = require('fs');

// 1. CREATE PRODUCT
exports.createProduct = async (req, res, next) => {
    try {
        const { name, description, price, stock, category } = req.body;
        const files = req.files;

        if (!files || files.length === 0) return res.status(400).json({ message: "Upload images" });

        const images = [];
        for (const file of files) {
            const result = await uploadSingle(file.path, 'products');
            images.push(result);
            if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        }

        const product = await Product.create({
            name, description, price, stock, category, images, admin: req.user._id
        });

        res.status(201).json({ success: true, data: product });
    } catch (error) { next(error); }
};

// 2. GET ALL & SEARCH
exports.getProducts = async (req, res, next) => {
    try {
        const keyword = req.query.keyword ? {
            name: { $regex: req.query.keyword, $options: 'i' }
        } : {};

        const products = await Product.find({ ...keyword }).populate('category', 'name');
        res.status(200).json({ success: true, count: products.length, data: products });
    } catch (error) { next(error); }
};

// 3. GET SINGLE BY ID
exports.getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id).populate('category', 'name');
        if (!product) return res.status(404).json({ message: "Product not found" });
        res.status(200).json({ success: true, data: product });
    } catch (error) { next(error); }
};

// 4. UPDATE PRODUCT (With old image deletion)
exports.updateProduct = async (req, res, next) => {
    try {
        let product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: "Product not found" });

        // Safety: remove empty strings so they don't break Mongoose IDs
        Object.keys(req.body).forEach(k => (req.body[k] === "") && delete req.body[k]);

        if (req.files && req.files.length > 0) {
            // DELETE OLD IMAGES FROM CLOUDINARY
            for (const img of product.images) { await deleteImage(img.public_id); }
            
            // UPLOAD NEW IMAGES
            const newImages = [];
            for (const file of req.files) {
                const result = await uploadSingle(file.path, 'products');
                newImages.push(result);
                if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            }
            req.body.images = newImages;
        }

        product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.status(200).json({ success: true, data: product });
    } catch (error) { next(error); }
};

// 5. DELETE PRODUCT (Complete cleanup)
exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: "Product not found" });

        // DELETE FROM CLOUDINARY
        for (const img of product.images) { await deleteImage(img.public_id); }

        await product.deleteOne();
        res.status(200).json({ success: true, message: "Product and images deleted" });
    } catch (error) { next(error); }
};
exports.getAdminStats = async (req, res) => {
    try {
        const totalProducts = await Product.countDocuments();
        const totalCategories = await Category.countDocuments();
        
        // Find products with stock less than 10
        const lowStock = await Product.find({ stock: { $lt: 10 } })
            .populate('category', 'name')
            .limit(5);

        // Find 5 most recently added products
        const recentProducts = await Product.find()
            .sort({ createdAt: -1 })
            .populate('category', 'name')
            .limit(5);

        res.status(200).json({
            success: true,
            totalProducts,
            totalCategories,
            lowStock,
            recentProducts
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};