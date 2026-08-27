import aiService from '../services/aiService.js';
import predictionService from '../services/predictionService.js';
import Bin from '../models/Bin.js';

/**
 * @desc    Classify waste type from image
 * @route   POST /api/ai/classify-waste
 * @access  Private (Authenticated users)
 */
export const classifyWasteHandler = async (req, res) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an imageUrl string in the request body',
      });
    }

    const result = await aiService.classifyWaste(imageUrl);

    return res.status(200).json({
      success: true,
      message: 'Waste classification completed successfully',
      data: result,
    });
  } catch (error) {
    console.error(`[AI Classify Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error during waste classification: ' + error.message,
    });
  }
};

/**
 * @desc    Detect bin fill level percentage from image
 * @route   POST /api/ai/detect-fill-level
 * @access  Private (Authenticated users)
 */
export const detectFillLevelHandler = async (req, res) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an imageUrl string in the request body',
      });
    }

    const result = await aiService.detectFillLevel(imageUrl);

    return res.status(200).json({
      success: true,
      message: 'Fill level detection completed successfully',
      data: result,
    });
  } catch (error) {
    console.error(`[AI Fill Level Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error during fill level detection: ' + error.message,
    });
  }
};

/**
 * @desc    Predict bin overflow timeline & risk level
 * @route   POST /api/ai/predict-overflow
 * @access  Private (Authenticated users)
 */
export const predictOverflowHandler = async (req, res) => {
  try {
    const { binId, currentFillLevel, lastCollectedAt, previousFillLevel, hoursElapsed } = req.body;

    let fillLevel = currentFillLevel;
    let collectionDate = lastCollectedAt;

    if (binId) {
      const bin = await Bin.findById(binId) || await Bin.findOne({ binId: String(binId).toUpperCase() });
      if (bin) {
        if (fillLevel === undefined) fillLevel = bin.currentFillLevel;
        if (!collectionDate) collectionDate = bin.lastCollectedAt || bin.updatedAt;
      }
    }

    if (fillLevel === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either a valid binId or currentFillLevel percentage',
      });
    }

    const prediction = predictionService.predictOverflow({
      currentFillLevel: fillLevel,
      lastCollectedAt: collectionDate,
      previousFillLevel,
      hoursElapsed,
    });

    return res.status(200).json({
      success: true,
      message: 'Bin overflow prediction calculated successfully',
      data: prediction,
    });
  } catch (error) {
    console.error(`[AI Overflow Prediction Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error during overflow prediction: ' + error.message,
    });
  }
};

/**
 * @desc    Interactive EcoSmart AI Chatbot endpoint
 * @route   POST /api/ai/chatbot
 * @access  Private (Authenticated users)
 */
export const chatbotHandler = async (req, res) => {
  try {
    const { message, history, userRole: bodyRole } = req.body;
    const userRole = req.user?.role || bodyRole || 'citizen';

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid text message in the request body',
      });
    }

    const result = await aiService.chatAssistant(message, userRole, history);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error(`[AI Chatbot Handler Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error in chatbot response: ' + error.message,
    });
  }
};
