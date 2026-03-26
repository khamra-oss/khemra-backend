const multer = require('multer');

// Store file in memory temporarily
const storage = multer.diskStorage({}); 

const upload = multer({ 
    storage,
    limits: { fileSize: 30 * 1024 * 1024 } // Limit to 50MB
});

module.exports = upload;