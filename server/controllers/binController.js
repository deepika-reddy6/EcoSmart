import Bin from '../models/Bin.js';
import { calculateBinStatus } from '../utils/binStatusHelper.js';

/**
 * @desc    Get all bins with optional filtering
 * @route   GET /api/bins
 * @access  Public / Authenticated
 */
export const getBins = async (req, res) => {
  try {
    const { status, wasteTypeCategory, search } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (wasteTypeCategory) {
      filter.wasteTypeCategory = wasteTypeCategory;
    }

    if (search) {
      filter.$or = [
        { binId: { $regex: search, $options: 'i' } },
        { 'location.address': { $regex: search, $options: 'i' } },
      ];
    }

    const bins = await Bin.find(filter).sort({ binId: 1 });

    return res.status(200).json({
      success: true,
      count: bins.length,
      data: bins,
    });
  } catch (error) {
    console.error(`[Get Bins Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error fetching bins: ' + error.message,
    });
  }
};

/**
 * @desc    Get single bin by MongoDB _id or custom binId
 * @route   GET /api/bins/:id
 * @access  Public / Authenticated
 */
export const getBinById = async (req, res) => {
  try {
    const { id } = req.params;

    // Search by _id if valid ObjectId string, otherwise search by binId
    let bin;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      bin = await Bin.findById(id);
    } else {
      bin = await Bin.findOne({ binId: id.toUpperCase() });
    }

    if (!bin) {
      return res.status(404).json({
        success: false,
        message: `Bin not found with ID: ${id}`,
      });
    }

    return res.status(200).json({
      success: true,
      data: bin,
    });
  } catch (error) {
    console.error(`[Get Bin By ID Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error fetching bin details: ' + error.message,
    });
  }
};

/**
 * @desc    Create a new smart bin
 * @route   POST /api/bins
 * @access  Private/Admin
 */
export const createBin = async (req, res) => {
  try {
    const { binId, location, capacity, currentFillLevel, wasteTypeCategory } = req.body;

    // 1. Validation
    if (!binId || !location || location.latitude === undefined || location.longitude === undefined || !location.address) {
      return res.status(400).json({
        success: false,
        message: 'Please provide binId and location object (latitude, longitude, address)',
      });
    }

    // Validate coordinate ranges
    if (location.latitude < -90 || location.latitude > 90 || location.longitude < -180 || location.longitude > 180) {
      return res.status(400).json({
        success: false,
        message: 'Invalid location coordinates. Latitude must be -90 to 90, Longitude must be -180 to 180.',
      });
    }

    // 2. Check for duplicate binId
    const binExists = await Bin.findOne({ binId: binId.toUpperCase().trim() });
    if (binExists) {
      return res.status(400).json({
        success: false,
        message: `Bin with ID '${binId.toUpperCase()}' already exists`,
      });
    }

    // 3. Create Bin (status automatically calculated in pre-save hook)
    const fillLevel = currentFillLevel !== undefined ? Number(currentFillLevel) : 0;

    const bin = await Bin.create({
      binId: binId.toUpperCase().trim(),
      location: {
        latitude: Number(location.latitude),
        longitude: Number(location.longitude),
        address: location.address.trim(),
      },
      capacity: capacity ? Number(capacity) : 100,
      currentFillLevel: fillLevel,
      wasteTypeCategory: wasteTypeCategory || 'mixed',
      status: calculateBinStatus(fillLevel),
    });

    return res.status(201).json({
      success: true,
      message: 'Waste Bin created successfully',
      data: bin,
    });
  } catch (error) {
    console.error(`[Create Bin Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error creating bin: ' + error.message,
    });
  }
};

/**
 * @desc    Update bin details or fill level
 * @route   PUT /api/bins/:id
 * @access  Private/Admin
 */
export const updateBin = async (req, res) => {
  try {
    const { id } = req.params;
    const { location, capacity, currentFillLevel, wasteTypeCategory, lastCollectedAt } = req.body;

    let bin = await Bin.findById(id);
    if (!bin) {
      // Try finding by binId string
      bin = await Bin.findOne({ binId: id.toUpperCase() });
    }

    if (!bin) {
      return res.status(404).json({
        success: false,
        message: `Bin not found with ID: ${id}`,
      });
    }

    // Update location if provided
    if (location) {
      if (location.latitude !== undefined) bin.location.latitude = Number(location.latitude);
      if (location.longitude !== undefined) bin.location.longitude = Number(location.longitude);
      if (location.address) bin.location.address = location.address.trim();
    }

    if (capacity !== undefined) bin.capacity = Number(capacity);
    if (wasteTypeCategory) bin.wasteTypeCategory = wasteTypeCategory;
    if (lastCollectedAt) bin.lastCollectedAt = new Date(lastCollectedAt);

    // Update fill level and status if provided
    if (currentFillLevel !== undefined) {
      bin.currentFillLevel = Number(currentFillLevel);
      bin.status = calculateBinStatus(bin.currentFillLevel);
    }

    const updatedBin = await bin.save();

    return res.status(200).json({
      success: true,
      message: 'Bin details updated successfully',
      data: updatedBin,
    });
  } catch (error) {
    console.error(`[Update Bin Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error updating bin: ' + error.message,
    });
  }
};

/**
 * @desc    Delete a bin
 * @route   DELETE /api/bins/:id
 * @access  Private/Admin
 */
export const deleteBin = async (req, res) => {
  try {
    const { id } = req.params;

    const bin = await Bin.findById(id) || await Bin.findOne({ binId: id.toUpperCase() });

    if (!bin) {
      return res.status(404).json({
        success: false,
        message: `Bin not found with ID: ${id}`,
      });
    }

    await bin.deleteOne();

    return res.status(200).json({
      success: true,
      message: `Bin '${bin.binId}' deleted successfully`,
    });
  } catch (error) {
    console.error(`[Delete Bin Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error deleting bin: ' + error.message,
    });
  }
};
