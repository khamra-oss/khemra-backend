const Cart = require('../models/cart.model');
const Product = require('../models/product.model');

// 1. ADD TO CART / UPDATE QUANTITY
exports.addToCart = async (req, res, next) => {
    try {
        const { productId, quantity } = req.body;
        const userId = req.user._id;

        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ message: "Product not found" });

        // Check if stock is enough
        if (product.stock < quantity) {
            return res.status(400).json({ message: `Only ${product.stock} items left in stock` });
        }

        let cart = await Cart.findOne({ user: userId });

        if (cart) {
            // Check if product already exists in cart
            const itemIndex = cart.items.findIndex(p => p.product.toString() === productId);

            if (itemIndex > -1) {
                // Update quantity
                cart.items[itemIndex].quantity = quantity;
            } else {
                // Add new item
                cart.items.push({ product: productId, quantity, price: product.price });
            }
        } else {
            // Create new cart for user
            cart = new Cart({
                user: userId,
                items: [{ product: productId, quantity, price: product.price }]
            });
        }

        // Calculate Total Price
        cart.totalPrice = cart.items.reduce((acc, item) => acc + (item.quantity * item.price), 0);
        
        await cart.save();
        res.status(200).json({ success: true, data: cart });
    } catch (error) { next(error); }
};

// 2. GET USER CART
exports.getCart = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name images price');
        
        if (!cart) return res.status(200).json({ success: true, data: { items: [], totalPrice: 0 } });

        res.status(200).json({ success: true, data: cart });
    } catch (error) { next(error); }
};

// 3. REMOVE ITEM FROM CART
exports.removeItem = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart) return res.status(404).json({ message: "Cart not found" });

        cart.items = cart.items.filter(item => item.product.toString() !== req.params.productId);

        // Recalculate Total
        cart.totalPrice = cart.items.reduce((acc, item) => acc + (item.quantity * item.price), 0);

        await cart.save();
        res.status(200).json({ success: true, data: cart });
    } catch (error) { next(error); }
};