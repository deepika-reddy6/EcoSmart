import express from 'express';
import upload from '../middleware/uploadMiddleware.js';
import { uploadImageToStorage } from '../config/cloudinary.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/upload
 * @desc    Upload single image (waste photo or bin image)
 * @access  Private (Authenticated users)
 */
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file uploaded or invalid file format',
      });
    }

    // Process storage (Cloudinary or local static fallback)
    const imageUrl = await uploadImageToStorage(req.file);

    return res.status(201).json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        imageUrl,
      },
    });
  } catch (error) {
    console.error(`[Image Upload Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error during image upload: ' + error.message,
    });
  }
});

export default router;
