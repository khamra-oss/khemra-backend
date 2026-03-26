const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: [true, "Category name is required"], 
        unique: true,
        trim: true 
    },
    description: { 
        type: String, 
        required: [true, "Description is required"] 
    },
    image: {
        url: { type: String, default: "" },
        public_id: { type: String, default: "" }
    }
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);