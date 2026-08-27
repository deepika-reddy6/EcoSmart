import fs from 'fs';

/**
 * Isolated Image Storage Helper Service
 * Returns hosted image URL (Cloudinary or local static fallback)
 * 
 * @param {Object} file - Multer req.file object
 * @returns {Promise<string>} Uploaded Image URL
 */
export const uploadImageToStorage = async (file) => {
  if (!file) {
    throw new Error('No image file provided for upload');
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  // 1. If Cloudinary credentials are present, upload to Cloudinary CDN
  if (cloudName && apiKey && apiSecret) {
    try {
      // Dynamic import of cloudinary if credentials exist
      const { v2: cloudinary } = await import('cloudinary');
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      });

      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'ecosmart_waste_reports',
      });

      // Remove local temp file after Cloudinary upload
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      return result.secure_url;
    } catch (error) {
      console.warn(`[Cloudinary Warning] Upload failed: ${error.message}. Falling back to local storage.`);
    }
  }

  // 2. Local Storage Fallback URL
  return `/uploads/${file.filename}`;
};
