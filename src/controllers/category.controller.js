const Category = require('../models/category.model');
const { uploadSingle, deleteImage } = require('../services/upload.service');
const fs = require('fs');

// 1. Create Category (Admin Only)
exports.createCategory = async (req, res, next) => {
    try {
        const { name, description } = req.body;
        let imageData = { url: "", public_id: "" };

        if (req.file) {
            imageData = await uploadSingle(req.file.path, 'categories');
            fs.unlinkSync(req.file.path); // Delete local temp file
        }

        const category = await Category.create({
            name,
            description,
            image: imageData
        });

        res.status(201).json({ success: true, data: category });
    } catch (error) { next(error); }
};

// 2. Get All Categories (Public)
exports.getCategories = async (req, res, next) => {
    try {
        const categories = await Category.find();
        res.status(200).json({ success: true, data: categories });
    } catch (error) { next(error); }
};

// 3. Update Category (Admin Only + Auto-Delete Old Image)
exports.updateCategory = async (req, res, next) => {
    try {
        let category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ message: "Not found" });

        if (req.file) {
            // Delete old image from Cloudinary if it exists
            if (category.image.public_id) {
                await deleteImage(category.image.public_id);
            }
            // Upload new image
            category.image = await uploadSingle(req.file.path, 'categories');
            fs.unlinkSync(req.file.path);
        }

        category.name = req.body.name || category.name;
        category.description = req.body.description || category.description;

        await category.save();
        res.status(200).json({ success: true, data: category });
    } catch (error) { next(error); }
};

// 4. Delete Category (Admin Only + Delete Image)
exports.deleteCategory = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ message: "Not found" });

        if (category.image.public_id) {
            await deleteImage(category.image.public_id);
        }

        await category.deleteOne();
        res.status(200).json({ success: true, message: "Category deleted" });
    } catch (error) { next(error); }
};