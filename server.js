// server.js
require('dotenv').config(); // MUST BE LINE 1

const app = require('./src/app');
const connectDB = require('./src/config/db');

connectDB();
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});

// app.listen(PORT, '0.0.0.0', () => {
//     console.log(`🚀 Server is LIVE`);
//     console.log(`🏠 Local: http://localhost:${PORT}`);
//     console.log(`📱 Network: http://192.168.1.9:${PORT}`);
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//     console.log(`🚀 Server running on port ${PORT}`);
//     // This MUST show your ID, not 'undefined'
//     //console.log(`✅ BAKONG_ACCOUNT Check: ${process.env.BAKONG_ACCOUNT}`);
// });
// require('dotenv').config(); // Load the .env file
// const express = require('express');
// const mongoose = require('mongoose');

// // Now you can use the variables
// const PORT = process.env.PORT || 5000;
// const MONGO_URI = process.env.MONGO_URI;

// mongoose.connect(MONGO_URI)
//   .then(() => console.log("✅ MongoDB Connected"))
//   .catch(err => console.log("❌ DB Error:", err));