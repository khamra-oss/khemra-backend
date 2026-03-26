// // const mongoose = require('mongoose');
// // const bcrypt = require('bcryptjs');

// // const userSchema = new mongoose.Schema({
// //     name: { type: String, required: true },
// //     email: { type: String, required: true, unique: true },
// //     password: { type: String, required: true },
// //     phone: { type: String },
// //     avatar: {
// //         url: { type: String, default: "" },
// //         public_id: { type: String, default: "" }
// //     },
// //     role: { type: String, enum: ['user', 'admin'], default: 'user' }
// // }, { timestamps: true });

// // /**
// //  * Modern Mongoose Async Pre-Save Hook
// //  * No 'next' argument is needed here. 
// //  * Mongoose knows to wait for the Promise to resolve.
// //  */
// // userSchema.pre('save', async function () {
// //     // 1. Only hash the password if it's new or being modified
// //     if (!this.isModified('password')) {
// //         return; 
// //     }

// //     try {
// //         // 2. Generate salt and hash
// //         const salt = await bcrypt.genSalt(10);
// //         this.password = await bcrypt.hash(this.password, salt);
// //     } catch (error) {
// //         // 3. Throwing an error inside an async hook stops the save process
// //         throw new Error(error);
// //     }
// // });

// // // Method to compare entered password with hashed password
// // userSchema.methods.comparePassword = async function (enteredPassword) {
// //     return await bcrypt.compare(enteredPassword, this.password);
// // };

// // module.exports = mongoose.model('User', userSchema);
// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');

// const userSchema = new mongoose.Schema({
//     // Basic Info (Required for Register)
//     name: { 
//         type: String, 
//         required: [true, 'Please enter your name'] 
//     },
//     email: { 
//         type: String, 
//         required: [true, 'Please enter your email'], 
//         unique: true,
//         lowercase: true 
//     },
//     password: { 
//         type: String, 
//         required: [true, 'Please enter a password'],
//         minlength: 6 
//     },

//     // Extended Info (Optional - Updated after Login)
//     phone: { 
//         type: String, 
//         default: "" 
//     },
//     gender: { 
//         type: String, 
//         enum: ['Male', 'Female', 'Other', ''], 
//         default: '' 
//     },
//     dob: { 
//         type: Date 
//     },
    
//     // Profile Picture (Cloudinary)
//     avatar: {
//         url: { type: String, default: "" },
//         public_id: { type: String, default: "" }
//     },

//     // Address Info (Nested Object)
//     address: {
//         province: { type: String, default: "" },
//         district: { type: String, default: "" },
//         commune: { type: String, default: "" },
//         street: { type: String, default: "" },
//         houseNumber: { type: String, default: "" }
//     },

//     // Permissions
//     role: { 
//         type: String, 
//         enum: ['user', 'admin'], 
//         default: 'user' 
//     },

//     // Security (For Forgot Password Logic)
//     resetPasswordToken: {
//         type: String,
//         default: undefined
//     },
//     resetPasswordExpires: {
//         type: Date,
//         default: undefined
//     }

// }, { timestamps: true });

// // --- Middleware: Hash password before saving ---
// userSchema.pre('save', async function (next) {
//     if (!this.isModified('password')) {
//         return;
//     }
//     try {
//         const salt = await bcrypt.genSalt(10);
//         this.password = await bcrypt.hash(this.password, salt);
//     } catch (error) {
//         return;
//     }
// });

// // --- Method: Compare Password ---
// userSchema.methods.comparePassword = async function (enteredPassword) {
//     return await bcrypt.compare(enteredPassword, this.password);
// };

// module.exports = mongoose.model('User', userSchema);
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    gender: { type: String, enum: ['Male', 'Female', 'Other', ''], default: '' },
    dob: { type: Date },
    avatar: {
        url: { type: String, default: "" },
        public_id: { type: String, default: "" }
    },
    address: {
        province: { type: String, default: "" },
        district: { type: String, default: "" },
        commune: { type: String, default: "" },
        street: { type: String, default: "" },
        houseNumber: { type: String, default: "" }
    },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    resetPasswordToken: String,
    resetPasswordExpires: Date
}, { timestamps: true });

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return ;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);