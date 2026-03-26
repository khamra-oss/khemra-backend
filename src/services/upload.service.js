const cloudinary = require('../config/cloudinary');

/**
 * @desc Uploads a single file to Cloudinary
 * @param {string} filePath - The local path to the temp file
 * @param {string} folder - The Cloudinary folder name (e.g., 'products')
 */
exports.uploadSingle = async (filePath, folder) => {
    try {
        const result = await cloudinary.uploader.upload(filePath, {
            folder: folder,
            resource_type: 'auto', // Automatically detects if it's an image or video
        });

        return {
            url: result.secure_url,
            public_id: result.public_id,
        };
    } catch (error) {
        console.error("Cloudinary Upload Error:", error);
        throw new Error("Failed to upload image to Cloudinary");
    }
};

/**
 * @desc Deletes a file from Cloudinary
 * @param {string} public_id - The ID stored in our MongoDB
 */
exports.deleteImage = async (public_id) => {
    try {
        if (!public_id) return null;
        
        const result = await cloudinary.uploader.destroy(public_id);
        
        // Log result to terminal for debugging
        console.log(`Cloudinary Delete Result for ${public_id}:`, result); 
        
        return result;
    } catch (error) {
        console.error("Cloudinary Delete Error:", error);
        throw new Error("Failed to delete image from Cloudinary");
    }
};