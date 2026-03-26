// const User = require('../models/user.model');
// const uploadService = require('../services/upload.service');
// const generateToken = require('../utils/generateToken');

// // @desc    Register new user
// // @route   POST /api/auth/register
// exports.registerUser = async (req, res) => {
//     const { name, email, password } = req.body;

//     const userExists = await User.findOne({ email });
//     if (userExists) return res.status(400).json({ message: 'User already exists' });

//     const user = await User.create({ name, email, password });

//     if (user) {
//         res.status(201).json({
//             _id: user._id,
//             name: user.name,
//             email: user.email,
//             token: generateToken(user._id),
//         });
//     }
// };

// // @desc    Login user
// // @route   POST /api/auth/login
// exports.loginUser = async (req, res) => {
//     const { email, password } = req.body;
//     const user = await User.findOne({ email });

//     if (user && (await user.comparePassword(password))) {
//         res.json({
//             _id: user._id,
//             name: user.name,
//             role: user.role,
//             token: generateToken(user._id),
//         });
//     } else {
//         res.status(401).json({ message: 'Invalid email or password' });
//     }
// };
// exports.updateUserProfile = async (req, res) => {
//     try {
//         const user = await User.findById(req.user._id);

//         if (user) {
//             user.name = req.body.name || user.name;
//             user.email = req.body.email || user.email;

//             // 1. Check if the user is uploading a NEW file
//             if (req.file) {
//                 // 2. If user ALREADY has an image, delete it from Cloudinary first
//                 if (user.avatar && user.avatar.public_id) {
//                     console.log(`🗑️ Deleting old image: ${user.avatar.public_id}`);
//                     await uploadService.deleteImage(user.avatar.public_id);
//                 }

//                 // 3. Upload the new image to the 'avatars' folder
//                 const result = await uploadService.uploadSingle(req.file.path, 'avatars');
                
//                 // 4. Update the user object with the new cloud data
//                 user.avatar = {
//                     url: result.url,
//                     public_id: result.public_id
//                 };
//             }

//             // If the user wants to change their password
//             if (req.body.password) {
//                 user.password = req.body.password;
//             }

//             const updatedUser = await user.save();

//             res.json({
//                 success: true,
//                 _id: updatedUser._id,
//                 name: updatedUser.name,
//                 email: updatedUser.email,
//                 avatar: updatedUser.avatar.url, // Return the new URL to Flutter
//                 token: generateToken(updatedUser._id),
//             });
//         } else {
//             res.status(404).json({ message: 'User not found' });
//         }
//     } catch (error) {
//         res.status(500).json({ success: false, message: error.message });
//     }
// };
const User = require('../models/user.model');
const generateToken = require('../utils/generateToken');
const uploadService = require('../services/upload.service');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

exports.registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({ name, email, password });
    res.status(201).json({
        token: generateToken(user._id),
        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
        }
    });
};

    exports.loginUser = async (req, res) => {
        const { email, password } = req.body;

        // 1. Find user by email
        const user = await User.findOne({ email });
        
        // 2. Check if user exists and password matches
        if (user && (await user.comparePassword(password))) {
            res.json({
                success: true,
                token: generateToken(user._id),
                // RETURN FULL OBJECT SO FLUTTER CAN SAVE IT IMMEDIATELY
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone || "",
                    gender: user.gender || "",
                    dob: user.dob || null,
                    role: user.role,
                    // Include nested objects
                    avatar: {
                        url: user.avatar?.url || "",
                        public_id: user.avatar?.public_id || ""
                    },
                    address: {
                        province: user.address?.province || "",
                        district: user.address?.district || "",
                        commune: user.address?.commune || "",
                        street: user.address?.street || "",
                        houseNumber: user.address?.houseNumber || ""
                    }
                }
            });
        } else {
            res.status(401).json({ 
                success: false, 
                message: 'Invalid email or password' 
            });
        }
    };

// @desc    Update Profile (Progressive Profiling)
exports.updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Update basic optional info
        user.name = req.body.name || user.name;
        user.phone = req.body.phone || user.phone;
        user.gender = req.body.gender || user.gender;
        user.dob = req.body.dob || user.dob;

        // Update nested address object
        if (req.body.address) {
            user.address.province = req.body.address.province || user.address.province;
            user.address.district = req.body.address.district || user.address.district;
            user.address.commune = req.body.address.commune || user.address.commune;
            user.address.street = req.body.address.street || user.address.street;
            user.address.houseNumber = req.body.address.houseNumber || user.address.houseNumber;
        }

        // Image Handling
        if (req.file) {
            if (user.avatar?.public_id) await uploadService.deleteImage(user.avatar.public_id);
            const result = await uploadService.uploadSingle(req.file.path, 'avatars');
            user.avatar = { url: result.url, public_id: result.public_id };
        }

        const updatedUser = await user.save();
        res.json({ success: true, user: updatedUser });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- 3. FORGOT PASSWORD ---
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ success: false, message: "Email not found" });
        }

        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedCode = crypto.createHash("sha256").update(resetCode).digest("hex");

        user.resetPasswordToken = hashedCode;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; 
        await user.save();

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER, // Uses your .env
                pass: process.env.EMAIL_PASS  // Uses your .env
            }
        });

        const mailOptions = {
            from: `"KHEMRA-SHOP" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: 'Your Password Reset Code',
            html: `
                <div style="font-family: Arial; text-align: center;">
                    <h1>Password Reset</h1>
                    <p>Your 6-digit verification code is:</p>
                    <h2 style="color: #2196F3; font-size: 32px;">${resetCode}</h2>
                    <p>This code will expire in 15 minutes.</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        res.status(200).json({ success: true, message: "Code sent to Gmail!" });

    } catch (err) {
        console.error("Email Error:", err);
        res.status(500).json({ success: false, message: "Error sending email" });
    }
};

// --- 4. RESET PASSWORD ---
exports.resetPassword = async (req, res) => {
    try {
        const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid or expired code" });
        }

        user.password = req.body.password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.status(200).json({ success: true, message: "Password updated!" });
    } catch (err) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
    exports.getProfile = async (req, res) => {
        try {
            // req.user is populated by your 'protect' middleware
            const user = await User.findById(req.user._id).select('-password');
            if (user) {
                res.json({ success: true, user });
            } else {
                res.status(404).json({ success: false, message: 'User not found' });
            }
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    };