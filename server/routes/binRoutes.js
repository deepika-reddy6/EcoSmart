import express from 'express';
import {
  getBins,
  getBinById,
  createBin,
  updateBin,
  deleteBin,
} from '../controllers/binController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

/**
 * @route   GET /api/bins
 * @desc    Get all bins with optional filter (status, wasteTypeCategory, search)
 * @access  Public / Authenticated
 */
router.get('/', getBins);

/**
 * @route   GET /api/bins/:id
 * @desc    Get bin by Mongo _id or binId
 * @access  Public / Authenticated
 */
router.get('/:id', getBinById);

/**
 * @route   POST /api/bins
 * @desc    Create a new smart bin
 * @access  Private/Admin
 */
router.post('/', protect, authorize('admin'), createBin);

/**
 * @route   PUT /api/bins/:id
 * @desc    Update bin details or fill level
 * @access  Private/Admin
 */
router.put('/:id', protect, authorize('admin'), updateBin);

/**
 * @route   DELETE /api/bins/:id
 * @desc    Delete a smart bin
 * @access  Private/Admin
 */
router.delete('/:id', protect, authorize('admin'), deleteBin);

export default router;
