import express from 'express';
import {
  optimizeRouteHandler,
  createCollectionRoute,
  getCollectionRoutes,
  getRouteById,
  updateRouteStatus,
  assignWorkerToRoute,
} from '../controllers/routeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Apply protect middleware to all collection route endpoints
router.use(protect);

/**
 * @route   POST /api/routes/optimize
 * @desc    Run route optimization algorithm on bins
 * @access  Private/Admin
 */
router.post('/optimize', authorize('admin'), optimizeRouteHandler);

/**
 * @route   POST /api/routes
 * @desc    Create and assign a collection route
 * @access  Private/Admin
 */
router.post('/', authorize('admin'), createCollectionRoute);

/**
 * @route   GET /api/routes
 * @desc    Get collection routes
 * @access  Private/Admin/Worker
 */
router.get('/', authorize('admin', 'worker'), getCollectionRoutes);

/**
 * @route   GET /api/routes/:id
 * @desc    Get collection route details
 * @access  Private/Admin/Worker
 */
router.get('/:id', authorize('admin', 'worker'), getRouteById);

/**
 * @route   PUT /api/routes/:id/assign
 * @desc    Assign route to worker
 * @access  Private/Admin
 */
router.put('/:id/assign', authorize('admin'), assignWorkerToRoute);

/**
 * @route   PUT /api/routes/:id/status
 * @desc    Update collection route status (assigned, in-progress, completed)
 * @access  Private/Admin/Worker
 */
router.put('/:id/status', authorize('admin', 'worker'), updateRouteStatus);

export default router;
