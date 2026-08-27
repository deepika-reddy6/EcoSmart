import express from 'express';
import {
  getAdminStats,
  getAllUsers,
  getAnalyticsOverview,
  getWasteCategoryDistribution,
  getFrequentlyOverflowingBins,
  getCollectionStats,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Apply protect and authorize('admin') to all routes in this router
router.use(protect);
router.use(authorize('admin'));

/**
 * @route   GET /api/admin/stats
 * @desc    Get admin high-level metrics
 * @access  Private/Admin
 */
router.get('/stats', getAdminStats);

/**
 * @route   GET /api/admin/users
 * @desc    Get list of registered users
 * @access  Private/Admin
 */
router.get('/users', getAllUsers);

/**
 * @route   GET /api/admin/analytics/overview
 * @desc    Get system-wide analytics overview
 * @access  Private/Admin
 */
router.get('/analytics/overview', getAnalyticsOverview);

/**
 * @route   GET /api/admin/analytics/waste-categories
 * @desc    Get waste category distribution metrics using Aggregation
 * @access  Private/Admin
 */
router.get('/analytics/waste-categories', getWasteCategoryDistribution);

/**
 * @route   GET /api/admin/analytics/frequently-overflowing
 * @desc    Get top overflowing bins using Aggregation lookup
 * @access  Private/Admin
 */
router.get('/analytics/frequently-overflowing', getFrequentlyOverflowingBins);

/**
 * @route   GET /api/admin/analytics/collection-stats
 * @desc    Get collection distance and time metrics using Aggregation
 * @access  Private/Admin
 */
router.get('/analytics/collection-stats', getCollectionStats);

export default router;
