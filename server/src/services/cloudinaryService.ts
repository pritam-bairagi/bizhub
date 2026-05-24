import { v2 as cloudinary } from 'cloudinary';
import config from '../config/index.js';
import { logger } from '../utils/logger.js';
import fs from 'fs';

// Configure Cloudinary
const isConfigured =
  config.cloudinary.cloudName &&
  config.cloudinary.cloudName !== 'demo' &&
  config.cloudinary.apiKey &&
  config.cloudinary.apiSecret;

if (isConfigured) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
  });
  logger.info('Cloudinary configured successfully.');
} else {
  logger.warn('Cloudinary not configured or using default demo credentials. Falling back to local upload logic.');
}

/**
 * Uploads a local file to Cloudinary.
 * If Cloudinary is not configured, it will return a path relative to the server
 * or a mock URL to ensure the application remains perfectly functional.
 * @param filePath Path to the temporary local file
 * @param folder Cloudinary folder name
 */
export const uploadImage = async (filePath: string, folder = 'bizhub'): Promise<string> => {
  try {
    if (isConfigured) {
      const result = await cloudinary.uploader.upload(filePath, {
        folder: folder,
        resource_type: 'image',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp', 'gif'],
      });
      // Clean up the local file asynchronously
      fs.unlink(filePath, (err) => {
        if (err) logger.error('Failed to delete temp file:', err);
      });
      return result.secure_url;
    } else {
      // Local fallback logic
      // In a real local fallback we might copy this file to a public/uploads dir.
      // Let's copy it to a public uploads directory or just base64 it or mock it.
      const publicUploadsDir = './public/uploads';
      if (!fs.existsSync(publicUploadsDir)) {
        fs.mkdirSync(publicUploadsDir, { recursive: true });
      }

      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
      const fileExt = filePath.split('.').pop() || 'png';
      const destination = `${publicUploadsDir}/${fileName}.${fileExt}`;

      fs.copyFileSync(filePath, destination);
      // Clean up local temp file
      fs.unlink(filePath, (err) => {
        if (err) logger.error('Failed to delete temp file:', err);
      });

      // Return a path that can be served via the express server static middleware
      return `/uploads/${fileName}.${fileExt}`;
    }
  } catch (error) {
    logger.error('Error during image upload:', error);
    // Cleanup on error
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    throw new Error('Failed to upload image');
  }
};
