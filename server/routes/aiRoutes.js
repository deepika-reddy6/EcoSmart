import express from 'express';
import {
  classifyWasteHandler,
  detectFillLevelHandler,
  predictOverflowHandler,
  chatbotHandler,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply protect middleware to all AI endpoints
router.use(protect);

/**
 * @route   POST /api/ai/classify-waste
 * @desc    Classify waste category using AI Vision service
 * @access  Private
 */
router.post('/classify-waste', classifyWasteHandler);

/**
 * @route   POST /api/ai/detect-fill-level
 * @desc    Detect bin fill level percentage using AI Vision service
 * @access  Private
 */
router.post('/detect-fill-level', detectFillLevelHandler);

/**
 * @route   POST /api/ai/predict-overflow
 * @desc    Predict bin overflow timeline & risk level
 * @access  Private
 */
router.post('/predict-overflow', predictOverflowHandler);

/**
 * @route   POST /api/ai/chatbot
 * @desc    Interactive EcoSmart AI Assistant Chatbot
 * @access  Private
 */
router.post('/chatbot', chatbotHandler);

export default router;
