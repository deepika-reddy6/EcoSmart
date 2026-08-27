import CollectionRoute from '../models/CollectionRoute.js';
import Bin from '../models/Bin.js';
import routeOptimizationService from '../services/routeOptimizationService.js';

/**
 * @desc    Run route optimization algorithm on a list of bins
 * @route   POST /api/routes/optimize
 * @access  Private (Admin)
 */
export const optimizeRouteHandler = async (req, res) => {
  try {
    const { binIds, startLocation } = req.body;

    let targetBins = [];

    if (binIds && Array.isArray(binIds) && binIds.length > 0) {
      targetBins = await Bin.find({ _id: { $in: binIds } });
    } else {
      // If no binIds specified, default to full and overflowing bins
      targetBins = await Bin.find({ status: { $in: ['full', 'overflowing'] } });
    }

    if (targetBins.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No bins found for route optimization',
      });
    }

    const optimizationResult = routeOptimizationService.optimizeCollectionRoute(
      targetBins,
      startLocation
    );

    return res.status(200).json({
      success: true,
      message: 'Collection route optimized successfully',
      data: optimizationResult,
    });
  } catch (error) {
    console.error(`[Optimize Route Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error optimizing collection route: ' + error.message,
    });
  }
};

/**
 * @desc    Create a collection route from selected bins
 * @route   POST /api/routes
 * @access  Private/Admin
 */
export const createCollectionRoute = async (req, res) => {
  try {
    const { binIds, startLocation, scheduledDate, assignedTo } = req.body;

    if (!binIds || !Array.isArray(binIds) || binIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of binIds',
      });
    }

    // Fetch bin documents
    const bins = await Bin.find({ _id: { $in: binIds } });
    if (bins.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid bins found matching provided binIds',
      });
    }

    // Run optimization service
    const optimization = routeOptimizationService.optimizeCollectionRoute(bins, startLocation);

    const formattedSequence = optimization.optimizedSequence.map((item) => ({
      stepOrder: item.stepOrder,
      binId: item.bin._id,
      distanceFromPreviousKm: item.distanceFromPreviousKm,
    }));

    const collectionRoute = await CollectionRoute.create({
      bins: bins.map((b) => b._id),
      optimizedSequence: formattedSequence,
      estimatedDistance: optimization.estimatedDistanceKm,
      estimatedTime: optimization.estimatedTimeMinutes,
      status: 'assigned',
      assignedTo: assignedTo || null,
      scheduledDate: scheduledDate ? new Date(scheduledDate) : new Date(),
    });

    const populatedRoute = await CollectionRoute.findById(collectionRoute._id)
      .populate('bins')
      .populate('optimizedSequence.binId')
      .populate('assignedTo', 'name email role');

    return res.status(201).json({
      success: true,
      message: 'Collection route created and assigned successfully',
      data: populatedRoute,
    });
  } catch (error) {
    console.error(`[Create Route Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error creating collection route: ' + error.message,
    });
  }
};

/**
 * @desc    Get collection routes
 * @route   GET /api/routes
 * @access  Private
 */
export const getCollectionRoutes = async (req, res) => {
  try {
    const filter = {};

    const routes = await CollectionRoute.find(filter)
      .populate('bins', 'binId location currentFillLevel status')
      .populate('optimizedSequence.binId')
      .populate('assignedTo', 'name email role')
      .sort({ scheduledDate: -1 });

    return res.status(200).json({
      success: true,
      count: routes.length,
      data: routes,
    });
  } catch (error) {
    console.error(`[Get Routes Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error fetching routes: ' + error.message,
    });
  }
};

/**
 * @desc    Get single route by ID
 * @route   GET /api/routes/:id
 * @access  Private
 */
export const getRouteById = async (req, res) => {
  try {
    const { id } = req.params;

    const route = await CollectionRoute.findById(id)
      .populate('bins')
      .populate('optimizedSequence.binId')
      .populate('assignedTo', 'name email role');

    if (!route) {
      return res.status(404).json({
        success: false,
        message: `Collection route not found with ID: ${id}`,
      });
    }

    return res.status(200).json({
      success: true,
      data: route,
    });
  } catch (error) {
    console.error(`[Get Route By ID Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error fetching route details: ' + error.message,
    });
  }
};

/**
 * @desc    Assign route to worker
 * @route   PUT /api/routes/:id/assign
 * @access  Private/Admin
 */
export const assignWorkerToRoute = async (req, res) => {
  try {
    const { id } = req.params;
    const { workerId } = req.body;

    const route = await CollectionRoute.findById(id);
    if (!route) {
      return res.status(404).json({
        success: false,
        message: `Collection route not found with ID: ${id}`,
      });
    }

    route.assignedTo = workerId || null;
    await route.save();

    const updatedRoute = await CollectionRoute.findById(id)
      .populate('bins', 'binId location currentFillLevel status')
      .populate('optimizedSequence.binId')
      .populate('assignedTo', 'name email role');

    return res.status(200).json({
      success: true,
      message: 'Worker assigned to collection route successfully',
      data: updatedRoute,
    });
  } catch (error) {
    console.error(`[Assign Worker Route Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error assigning worker to route: ' + error.message,
    });
  }
};

/**
 * @desc    Update route status (assigned, in-progress, completed)
 * @route   PUT /api/routes/:id/status
 * @access  Private (Admin)
 */
export const updateRouteStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['assigned', 'in-progress', 'completed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Allowed values: assigned, in-progress, completed',
      });
    }

    const route = await CollectionRoute.findById(id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: `Collection route not found with ID: ${id}`,
      });
    }

    route.status = status;
    await route.save();

    // If route is marked as completed, reset fill levels of all assigned bins to 0% (empty)
    if (status === 'completed') {
      await Bin.updateMany(
        { _id: { $in: route.bins } },
        {
          $set: {
            currentFillLevel: 0,
            status: 'empty',
            lastCollectedAt: new Date(),
          },
        }
      );
    }

    const updatedRoute = await CollectionRoute.findById(route._id)
      .populate('bins')
      .populate('optimizedSequence.binId')
      .populate('assignedTo', 'name email role');

    return res.status(200).json({
      success: true,
      message: `Route status updated to '${status}' successfully`,
      data: updatedRoute,
    });
  } catch (error) {
    console.error(`[Update Route Status Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error updating route status: ' + error.message,
    });
  }
};
