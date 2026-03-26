const Payment = require('../models/payment.model');
const Order = require('../models/order.model');
const bakongService = require('../services/bakong.service');

// exports.initiatePayment = async (req, res) => {
//     try {
//         const { orderId } = req.params;

//         // 1. Fetch the order
//         const order = await Order.findById(orderId);
//         if (!order) return res.status(404).json({ success: false, message: "Order not found" });

//         // 🛑 PROTECTION 1: If Order is already Paid, do NOT show the QR
//         if (order.isPaid || order.status === 'Paid') {
//             return res.status(400).json({ 
//                 success: false, 
//                 message: "This order has already been paid. QR is no longer available." 
//             });
//         }

//         // 2. PROTECTION 2: Check for existing PENDING payment
//         // This stops the "3 times paid" bug you mentioned earlier
//         let payment = await Payment.findOne({ order: orderId, status: 'pending' });
        
//         if (payment) {
//             return res.status(200).json({ 
//                 success: true, 
//                 qrString: payment.qrString, 
//                 md5: payment.md5 
//             });
//         }

//         // 3. Generate NEW Dynamic QR ONLY if no payment exists and order is unpaid
//         const bakongData = bakongService.generateQR(order);
        
//         payment = await Payment.create({
//             order: order._id,
//             user: req.user._id,
//             amount: order.totalPrice,
//             md5: bakongData.md5,
//             qrString: bakongData.qrString
//         });

//         res.status(200).json({ 
//             success: true, 
//             qrString: payment.qrString, 
//             md5: payment.md5 
//         });

//     } catch (error) {
//         res.status(500).json({ success: false, message: error.message });
//     }
// };
exports.initiatePayment = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ success: false, message: "Order not found" });

        // 🛑 NEW PROTECTION: Block Cancelled Orders
        if (order.status === 'Cancelled') {
            return res.status(400).json({ 
                success: false, 
                message: "This order has been cancelled. Please create a new order to proceed." 
            });
        }

        // PROTECTION 1: If Order is already Paid
        if (order.isPaid || order.status === 'Paid') {
            return res.status(400).json({ 
                success: false, 
                message: "This order has already been paid." 
            });
        }

        // Check for existing pending payment (existing logic)
        let payment = await Payment.findOne({ order: orderId, status: 'pending' });
        
        if (payment) {
            return res.status(200).json({ 
                success: true, 
                qrString: payment.qrString, 
                md5: payment.md5 
            });
        }

        const bakongData = bakongService.generateQR(order);
        
        payment = await Payment.create({
            order: order._id,
            user: req.user._id,
            amount: order.totalPrice,
            md5: bakongData.md5,
            qrString: bakongData.qrString
        });

        res.status(200).json({ 
            success: true, 
            qrString: payment.qrString, 
            md5: payment.md5 
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
// exports.verifyStatus = async (req, res) => {
//   try {
//     const { md5 } = req.params;
//     const result = await bakongService.verifyTransaction(md5);

//     // responseCode 0 = Found in NBC Blockchain
//     if (result && result.responseCode === 0) {
//     //   const payment = await Payment.findOneAndUpdate(
//     //     { md5: md5, status: 'pending' },
//     //     { status: 'success', transactionHash: result.data.hash },
//     //     { new: true }
//     //   );
//     const payment = await Payment.findOneAndUpdate(
//         { md5: md5, status: 'pending' },
//         { status: 'success', transactionHash: result.data.hash },
//         { returnDocument: 'after' } // <--- The modern way
//     );

//       if (payment) {
//         // UPDATE THE ORDER STATUS
//         await Order.findByIdAndUpdate(payment.order, { 
//           isPaid: true, 
//           paidAt: new Date(),
//           status: 'Paid' // Matches your enum exactly
//         });
//         return res.status(200).json({ paid: true, message: "Success!" });
//       }
//     }
//     res.status(200).json({ paid: false, message: "Pending..." });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };
exports.verifyStatus = async (req, res) => {
  try {
    const { md5 } = req.params;
    const result = await bakongService.verifyTransaction(md5);

    if (result && result.responseCode === 0) {
      const payment = await Payment.findOneAndUpdate(
        { md5: md5, status: 'pending' },
        { status: 'success', transactionHash: result.data.hash },
        { returnDocument: 'after' } // Modern syntax
      );

      if (payment) {
        const updatedOrder = await Order.findByIdAndUpdate(
          payment.order, 
          { isPaid: true, paidAt: new Date(), status: 'Paid' },
          { returnDocument: 'after' } 
        );

        if (!updatedOrder) {
          return res.status(404).json({ success: false, message: "Order not found" });
        }

        // Send confirmed data back to Flutter
        return res.status(200).json({ 
          paid: true, 
          message: "Payment Successful",
          orderId: updatedOrder._id,      
          totalPrice: updatedOrder.totalPrice 
        });
      }
    }
    res.status(200).json({ paid: false, message: "Pending..." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};