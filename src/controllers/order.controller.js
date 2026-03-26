const Order = require('../models/order.model');
const Product = require('../models/product.model');
const Cart = require('../models/cart.model');

// 1. CREATE NEW ORDER (Full Logic with Price Calculation)
exports.createOrder = async (req, res, next) => {
    try {
        const { orderItems } = req.body;

        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ success: false, message: "No order items" });
        }

        let calculatedTotal = 0;
        const finalOrderItems = [];

        // --- STEP 1: Verify Stock & Calculate Real Price ---
        for (const item of orderItems) {
            const dbProduct = await Product.findById(item.product);

            if (!dbProduct) {
                return res.status(404).json({ message: `Product ${item.name} not found.` });
            }

            if (dbProduct.stock < item.quantity) {
                return res.status(400).json({ 
                    success: false,
                    message: `Insufficient stock for ${dbProduct.name}. Only ${dbProduct.stock} left.` 
                });
            }

            // Calculate subtotal for this item (Price * Quantity)
            const itemSubtotal = dbProduct.price * item.quantity;
            calculatedTotal += itemSubtotal;

            // Push clean data to our array (don't trust frontend price)
            finalOrderItems.push({
                product: dbProduct._id,
                name: dbProduct.name,
                quantity: item.quantity,
                price: dbProduct.price // Use the price from our Database
            });
        }

        // --- STEP 2: Create the Order ---
        const order = new Order({
            user: req.user._id,
            orderItems: finalOrderItems,
            totalPrice: calculatedTotal,
            status: 'Pending',
            isPaid: false
        });

        const createdOrder = await order.save();

        // --- STEP 3: Decrease Stock ---
        for (const item of finalOrderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: -item.quantity }
            });
        }

        // --- STEP 4: Clear User's Cart ---
        await Cart.findOneAndDelete({ user: req.user._id });

        res.status(201).json({ 
            success: true, 
            message: "Order created successfully",
            data: createdOrder 
        });
    } catch (error) { 
        next(error); 
    }
};

// 2. GET ORDER BY ID
exports.getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'name email');
        if (!order) return res.status(404).json({ message: "Order not found" });
        res.status(200).json({ success: true, data: order });
    } catch (error) { next(error); }
};

// 3. GET LOGGED IN USER ORDERS
exports.getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: orders });
    } catch (error) { next(error); }
};

// 4. CANCEL ORDER (Restore Stock)
// exports.cancelOrder = async (req, res, next) => {
//     try {
//         const order = await Order.findById(req.params.id);

//         if (!order) return res.status(404).json({ message: "Order not found" });

//         if (order.user.toString() !== req.user._id.toString()) {
//             return res.status(401).json({ message: "Not authorized" });
//         }

//         if (order.status !== 'Pending') {
//             return res.status(400).json({ message: `Cannot cancel an order that is already ${order.status}` });
//         }

//         order.status = 'Cancelled';
//         await order.save();

//         // Restore Stock
//         for (const item of order.orderItems) {
//             await Product.findByIdAndUpdate(item.product, {
//                 $inc: { stock: item.quantity }
//             });
//         }

//         res.status(200).json({ success: true, message: "Order cancelled and stock restored" });
//     } catch (error) { next(error); }
// };
exports.cancelOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) return res.status(404).json({ message: "Order not found" });

        // Authorization check
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: "Not authorized" });
        }

        // Only allow cancellation if Pending
        if (order.status !== 'Pending') {
            return res.status(400).json({ 
                message: `Cannot cancel an order that is already ${order.status}` 
            });
        }

        // --- SOFT DELETE: Keep the data, change the status ---
        order.status = 'Cancelled';
        await order.save();

        // --- RESTORE STOCK ---
        for (const item of order.orderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: item.quantity }
            });
        }

        // Also, mark any pending payment attempts as 'failed' so they can't be used
        await Payment.updateMany(
            { order: order._id, status: 'pending' },
            { status: 'failed' }
        );

        res.status(200).json({ 
            success: true, 
            message: "Order cancelled (Soft Delete) and stock restored." 
        });
    } catch (error) { next(error); }
};