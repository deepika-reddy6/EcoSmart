import express from 'express';
import {
  createReport,
  getReports,
  getReportById,
  updateReportStatus,
} from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Apply protect middleware to all waste report endpoints
router.use(protect);

/**
 * @route   POST /api/reports
 * @desc    Create/Submit waste report
 * @access  Private (Citizen / Authenticated)
 */
router.post('/', createReport);

/**
 * @route   GET /api/reports
 * @desc    Get reports (Citizens get own, Admin gets all)
 * @access  Private
 */
router.get('/', getReports);

/**
 * @route   GET /api/reports/:id
 * @desc    Get single report by ID
 * @access  Private
 */
router.get('/:id', getReportById);

/**
 * @route   PUT /api/reports/:id/status
 * @desc    Update report status (verified, resolved, rejected)
 * @access  Private/Admin/Worker
 */
router.put('/:id/status', authorize('admin', 'worker'), updateReportStatus);

export default router;
