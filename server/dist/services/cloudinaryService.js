"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImage = exports.uploadImageBuffer = void 0;
const cloudinary_1 = require("cloudinary");
const index_js_1 = __importDefault(require("../config/index.js"));
const logger_js_1 = require("../utils/logger.js");
const fs_1 = __importDefault(require("fs"));
// Configure Cloudinary
const isConfigured = index_js_1.default.cloudinary.cloudName &&
    index_js_1.default.cloudinary.cloudName !== 'demo' &&
    index_js_1.default.cloudinary.apiKey &&
    index_js_1.default.cloudinary.apiSecret;
if (isConfigured) {
    cloudinary_1.v2.config({
        cloud_name: index_js_1.default.cloudinary.cloudName,
        api_key: index_js_1.default.cloudinary.apiKey,
        api_secret: index_js_1.default.cloudinary.apiSecret,
    });
    logger_js_1.logger.info('Cloudinary configured successfully.');
}
else {
    logger_js_1.logger.warn('Cloudinary not configured or using default demo credentials.');
}
/**
 * Uploads an in-memory Buffer directly to Cloudinary via upload_stream.
 * This avoids any disk I/O and works on Vercel's read-only serverless filesystem.
 * @param buffer File buffer from multer memoryStorage
 * @param mimeType MIME type of the file (e.g. 'image/jpeg')
 * @param folder Cloudinary folder name
 */
const uploadImageBuffer = async (buffer, mimeType, folder = 'bizhub') => {
    if (!isConfigured) {
        throw new Error('Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET environment variables.');
    }
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary_1.v2.uploader.upload_stream({
            folder,
            resource_type: 'image',
            allowed_formats: ['jpg', 'png', 'jpeg', 'webp', 'gif'],
        }, (error, result) => {
            if (error) {
                logger_js_1.logger.error('Cloudinary upload_stream error:', error);
                return reject(new Error('Failed to upload image to Cloudinary'));
            }
            if (!result) {
                return reject(new Error('Cloudinary returned no result'));
            }
            resolve(result.secure_url);
        });
        uploadStream.end(buffer);
    });
};
exports.uploadImageBuffer = uploadImageBuffer;
/**
 * Uploads a local file path to Cloudinary.
 * Used for compatibility with any legacy code that still passes a file path.
 * @param filePath Path to the temporary local file
 * @param folder Cloudinary folder name
 */
const uploadImage = async (filePath, folder = 'bizhub') => {
    try {
        if (isConfigured) {
            const result = await cloudinary_1.v2.uploader.upload(filePath, {
                folder,
                resource_type: 'image',
                allowed_formats: ['jpg', 'png', 'jpeg', 'webp', 'gif'],
            });
            // Clean up the local file asynchronously
            fs_1.default.unlink(filePath, (err) => {
                if (err)
                    logger_js_1.logger.error('Failed to delete temp file:', err);
            });
            return result.secure_url;
        }
        else {
            throw new Error('Cloudinary is not configured. Cannot upload image.');
        }
    }
    catch (error) {
        logger_js_1.logger.error('Error during image upload:', error);
        // Cleanup on error
        if (fs_1.default.existsSync(filePath)) {
            fs_1.default.unlinkSync(filePath);
        }
        throw new Error('Failed to upload image');
    }
};
exports.uploadImage = uploadImage;
//# sourceMappingURL=cloudinaryService.js.map