// // const express = require('express');
// // const router = express.Router();
// // const { registerUser, loginUser, updateUserProfile } = require('../controllers/auth.controller');
// // const { protect } = require('../middleware/auth.middleware');
// // const upload = require('../middleware/multer');

// // router.post('/register', registerUser);
// // router.post('/login', loginUser);

// // router.put('/profile', protect, upload.single('avatar'), updateUserProfile);
// // module.exports = router;
// const express = require('express');
// const router = express.Router();
// const { 
//     registerUser, 
//     loginUser, 
//     updateUserProfile, 
//     forgotPassword, 
//     resetPassword 
// } = require('../controllers/auth.controller');
// const { protect } = require('../middleware/auth.middleware');
// const upload = require('../middleware/multer');

// router.post('/register', registerUser);
// router.post('/login', loginUser);
// router.post('/forgot-password', forgotPassword);
// router.put('/reset-password/:token', resetPassword);

// // Protected update route
// router.put('/profile', protect, upload.single('avatar'), updateUserProfile);

// module.exports = router;
const express = require('express');
const router = express.Router();
const { 
    registerUser, 
    loginUser, 
    getProfile,
    updateUserProfile, 
    forgotPassword, 
    resetPassword 
} = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/multer');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.put('/profile', protect, upload.single('avatar'), updateUserProfile);
router.get('/profile', protect, getProfile);
module.exports = router;