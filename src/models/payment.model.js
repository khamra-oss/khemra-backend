const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    md5: { type: String, required: true, index: true }, // Added index for faster polling
    qrString: { type: String, required: true },
    status: { 
        type: String, 
        enum: ['pending', 'success', 'failed'], 
        default: 'pending' 
    },
    transactionHash: { type: String, unique: true, sparse: true } 
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);