import mongoose from 'mongoose';

/**
 * Waste Report Schema for Citizen overflow reports
 */
const wasteReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required for reporting waste'],
      index: true,
    },
    binId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bin',
      default: null,
      index: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Report image URL is required'],
    },
    location: {
      latitude: {
        type: Number,
        required: [true, 'Report latitude is required'],
        min: -90,
        max: 90,
      },
      longitude: {
        type: Number,
        required: [true, 'Report longitude is required'],
        min: -180,
        max: 180,
      },
      address: {
        type: String,
        required: [true, 'Report address is required'],
        trim: true,
      },
    },
    aiDetectedWasteType: {
      type: String,
      enum: ['plastic', 'paper', 'metal', 'organic', 'glass', 'e-waste', 'mixed', 'unknown'],
      default: 'unknown',
    },
    aiWasteConfidence: {
      type: Number,
      default: 0,
      min: 0,
      max: 1,
    },
    aiDetectedFillLevel: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    aiFillConfidence: {
      type: Number,
      default: 0,
      min: 0,
      max: 1,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'verified', 'resolved', 'rejected'],
        message: '{VALUE} is not a valid report status',
      },
      default: 'pending',
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    reportedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const WasteReport = mongoose.model('WasteReport', wasteReportSchema);

export default WasteReport;
