import WasteReport from '../models/WasteReport.js';
import Bin from '../models/Bin.js';
import aiService from '../services/aiService.js';
import notificationService from '../services/notificationService.js';

/**
 * @desc    Submit a new waste report (Citizens)
 * @route   POST /api/reports
 * @access  Private (Citizen / Authenticated)
 */
export const createReport = async (req, res) => {
  try {
    const {
      binId,
      imageUrl,
      location,
      description,
      aiDetectedWasteType,
      aiWasteConfidence,
      aiDetectedFillLevel,
      aiFillConfidence,
    } = req.body;

    // 1. Validation
    if (!imageUrl || !location || location.latitude === undefined || location.longitude === undefined || !location.address) {
      return res.status(400).json({
        success: false,
        message: 'Please provide imageUrl and location object (latitude, longitude, address)',
      });
    }

    // Optional: Verify target Bin exists if binId is supplied
    let validBinId = null;
    if (binId) {
      const existingBin = await Bin.findById(binId) || await Bin.findOne({ binId: binId.toUpperCase() });
      if (existingBin) {
        validBinId = existingBin._id;
      }
    }

    // 2. Perform AI Vision Analysis if AI fields were not pre-calculated by frontend
    let finalWasteType = aiDetectedWasteType;
    let finalWasteConfidence = aiWasteConfidence;
    let finalFillLevel = aiDetectedFillLevel;
    let finalFillConfidence = aiFillConfidence;

    if (!finalWasteType || finalFillLevel === undefined) {
      try {
        const aiResult = await aiService.analyzeReportImage(imageUrl);
        if (!finalWasteType) {
          finalWasteType = aiResult.wasteClassification.wasteType;
          finalWasteConfidence = aiResult.wasteClassification.confidence;
        }
        if (finalFillLevel === undefined) {
          finalFillLevel = aiResult.fillLevelDetection.fillLevel;
          finalFillConfidence = aiResult.fillLevelDetection.confidence;
        }
      } catch (aiErr) {
        console.warn(`[Report AI Notice]: Failed to auto-analyze report image: ${aiErr.message}`);
      }
    }

    // 3. Create Waste Report Document
    const report = await WasteReport.create({
      userId: req.user._id,
      binId: validBinId,
      imageUrl,
      location: {
        latitude: Number(location.latitude),
        longitude: Number(location.longitude),
        address: location.address.trim(),
      },
      description: description ? description.trim() : '',
      aiDetectedWasteType: finalWasteType || 'unknown',
      aiWasteConfidence: finalWasteConfidence !== undefined ? Number(finalWasteConfidence) : 0.85,
      aiDetectedFillLevel: finalFillLevel !== undefined ? Number(finalFillLevel) : 50,
      aiFillConfidence: finalFillConfidence !== undefined ? Number(finalFillConfidence) : 0.85,
      status: 'pending',
    });

    const populatedReport = await WasteReport.findById(report._id)
      .populate('userId', 'name email role')
      .populate('binId', 'binId status location');

    return res.status(201).json({
      success: true,
      message: 'Waste report submitted successfully',
      data: populatedReport,
    });
  } catch (error) {
    console.error(`[Create Report Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error submitting waste report: ' + error.message,
    });
  }
};

/**
 * @desc    Get waste reports (Citizens see own, Admin sees all)
 * @route   GET /api/reports
 * @access  Private
 */
export const getReports = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    // Enforce data privacy: Citizens only view their own submitted reports
    if (req.user.role === 'citizen') {
      filter.userId = req.user._id;
    }

    if (status) {
      filter.status = status;
    }

    const reports = await WasteReport.find(filter)
      .populate('userId', 'name email role')
      .populate('binId', 'binId status location wasteTypeCategory')
      .sort({ reportedAt: -1 });

    return res.status(200).json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    console.error(`[Get Reports Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error fetching waste reports: ' + error.message,
    });
  }
};

/**
 * @desc    Get single report by ID
 * @route   GET /api/reports/:id
 * @access  Private
 */
export const getReportById = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await WasteReport.findById(id)
      .populate('userId', 'name email role')
      .populate('binId', 'binId status location capacity currentFillLevel');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: `Waste report not found with ID: ${id}`,
      });
    }

    // Citizens can only view their own report
    if (req.user.role === 'citizen' && report.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to view another citizen\'s report',
      });
    }

    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error(`[Get Report By ID Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error fetching report details: ' + error.message,
    });
  }
};

/**
 * @desc    Update report status (Verify, Resolve, Reject)
 * @route   PUT /api/reports/:id/status
 * @access  Private/Admin
 */
export const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['pending', 'verified', 'resolved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Allowed values: pending, verified, resolved, rejected',
      });
    }

    const report = await WasteReport.findById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: `Waste report not found with ID: ${id}`,
      });
    }

    report.status = status;

    if (status === 'verified') {
      report.verifiedAt = new Date();
    } else if (status === 'resolved') {
      report.resolvedAt = new Date();
    }

    const updatedReport = await report.save();

    // Send notification to the citizen who created the report
    await notificationService.sendNotification({
      userId: report.userId,
      message: `Your waste report status has been updated to '${status.toUpperCase()}'.`,
      type: 'report_update',
    });

    const populatedReport = await WasteReport.findById(updatedReport._id)
      .populate('userId', 'name email role')
      .populate('binId', 'binId status location');

    return res.status(200).json({
      success: true,
      message: `Report status updated to '${status}' successfully`,
      data: populatedReport,
    });
  } catch (error) {
    console.error(`[Update Report Status Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error updating report status: ' + error.message,
    });
  }
};
