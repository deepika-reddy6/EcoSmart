import User from '../models/User.js';
import Bin from '../models/Bin.js';
import WasteReport from '../models/WasteReport.js';
import CollectionRoute from '../models/CollectionRoute.js';

/**
 * @desc    Get system overview statistics (Admin only)
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
export const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCitizens = await User.countDocuments({ role: 'citizen' });
    const totalWorkers = await User.countDocuments({ role: 'worker' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });

    return res.status(200).json({
      success: true,
      message: 'Admin statistics fetched successfully',
      data: {
        totalUsers,
        totalCitizens,
        totalWorkers,
        totalAdmins,
      },
    });
  } catch (error) {
    console.error(`[Admin Stats Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error fetching admin stats: ' + error.message,
    });
  }
};

/**
 * @desc    Get all users list (Admin only)
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
export const getAllUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) {
      filter.role = req.query.role;
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error(`[Admin Get Users Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error fetching users list: ' + error.message,
    });
  }
};

/**
 * @desc    Get comprehensive analytics overview
 * @route   GET /api/admin/analytics/overview
 * @access  Private/Admin
 */
export const getAnalyticsOverview = async (req, res) => {
  try {
    // 1. User Metrics
    const totalUsers = await User.countDocuments();
    const totalCitizens = await User.countDocuments({ role: 'citizen' });
    const totalWorkers = await User.countDocuments({ role: 'worker' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });

    // 2. Bin Metrics
    const totalBins = await Bin.countDocuments();
    const emptyBins = await Bin.countDocuments({ status: 'empty' });
    const partialBins = await Bin.countDocuments({ status: 'partial' });
    const fullBins = await Bin.countDocuments({ status: 'full' });
    const overflowingBins = await Bin.countDocuments({ status: 'overflowing' });

    // 3. Report Metrics
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const totalReports = await WasteReport.countDocuments();
    const reportsToday = await WasteReport.countDocuments({ reportedAt: { $gte: startOfToday } });
    const pendingReports = await WasteReport.countDocuments({ status: 'pending' });
    const verifiedReports = await WasteReport.countDocuments({ status: 'verified' });
    const resolvedReports = await WasteReport.countDocuments({ status: 'resolved' });
    const rejectedReports = await WasteReport.countDocuments({ status: 'rejected' });

    return res.status(200).json({
      success: true,
      data: {
        users: { total: totalUsers, citizens: totalCitizens, workers: totalWorkers, admins: totalAdmins },
        bins: {
          total: totalBins,
          empty: emptyBins,
          partial: partialBins,
          full: fullBins,
          overflowing: overflowingBins,
        },
        reports: {
          total: totalReports,
          today: reportsToday,
          pending: pendingReports,
          verified: verifiedReports,
          resolved: resolvedReports,
          rejected: rejectedReports,
        },
      },
    });
  } catch (error) {
    console.error(`[Analytics Overview Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error calculating analytics overview: ' + error.message,
    });
  }
};

/**
 * @desc    Get waste category distribution stats using Aggregation Pipeline
 * @route   GET /api/admin/analytics/waste-categories
 * @access  Private/Admin
 */
export const getWasteCategoryDistribution = async (req, res) => {
  try {
    const binDistribution = await Bin.aggregate([
      {
        $group: {
          _id: '$wasteTypeCategory',
          count: { $sum: 1 },
          avgFillLevel: { $avg: '$currentFillLevel' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    const reportDistribution = await WasteReport.aggregate([
      {
        $group: {
          _id: '$aiDetectedWasteType',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    return res.status(200).json({
      success: true,
      data: {
        binsByCategory: binDistribution,
        reportsByCategory: reportDistribution,
      },
    });
  } catch (error) {
    console.error(`[Waste Category Aggregation Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error aggregating waste categories: ' + error.message,
    });
  }
};

/**
 * @desc    Get most frequently overflowing bins using Aggregation Pipeline
 * @route   GET /api/admin/analytics/frequently-overflowing
 * @access  Private/Admin
 */
export const getFrequentlyOverflowingBins = async (req, res) => {
  try {
    const overflowingBins = await WasteReport.aggregate([
      {
        $match: {
          binId: { $ne: null },
        },
      },
      {
        $group: {
          _id: '$binId',
          reportCount: { $sum: 1 },
          lastReportedAt: { $max: '$reportedAt' },
        },
      },
      { $sort: { reportCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'bins',
          localField: '_id',
          foreignField: '_id',
          as: 'binDetails',
        },
      },
      { $unwind: '$binDetails' },
    ]);

    return res.status(200).json({
      success: true,
      count: overflowingBins.length,
      data: overflowingBins,
    });
  } catch (error) {
    console.error(`[Frequently Overflowing Aggregation Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error aggregating overflowing bins: ' + error.message,
    });
  }
};

/**
 * @desc    Get collection stats using Aggregation Pipeline
 * @route   GET /api/admin/analytics/collection-stats
 * @access  Private/Admin
 */
export const getCollectionStats = async (req, res) => {
  try {
    const routeStats = await CollectionRoute.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalDistanceKm: { $sum: '$estimatedDistance' },
          totalTimeMinutes: { $sum: '$estimatedTime' },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      data: routeStats,
    });
  } catch (error) {
    console.error(`[Collection Stats Aggregation Error]: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Server Error aggregating collection stats: ' + error.message,
    });
  }
};
