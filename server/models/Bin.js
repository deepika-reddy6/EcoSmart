import mongoose from 'mongoose';
import { calculateBinStatus } from '../utils/binStatusHelper.js';

/**
 * Bin Schema definition for EcoSmart Waste Management
 */
const binSchema = new mongoose.Schema(
  {
    binId: {
      type: String,
      required: [true, 'Please provide a unique Bin ID (e.g. BIN-101)'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    location: {
      latitude: {
        type: Number,
        required: [true, 'Latitude is required'],
        min: [-90, 'Latitude must be between -90 and 90'],
        max: [90, 'Latitude must be between -90 and 90'],
      },
      longitude: {
        type: Number,
        required: [true, 'Longitude is required'],
        min: [-180, 'Longitude must be between -180 and 180'],
        max: [180, 'Longitude must be between -180 and 180'],
      },
      address: {
        type: String,
        required: [true, 'Location address is required'],
        trim: true,
      },
    },
    capacity: {
      type: Number,
      default: 100, // standard capacity in liters
      min: [1, 'Capacity must be greater than 0'],
    },
    currentFillLevel: {
      type: Number,
      default: 0,
      min: [0, 'Fill level cannot be negative'],
      max: [100, 'Fill level cannot exceed 100%'],
    },
    wasteTypeCategory: {
      type: String,
      enum: {
        values: ['plastic', 'paper', 'metal', 'organic', 'glass', 'e-waste', 'mixed'],
        message: '{VALUE} is not a valid waste category',
      },
      default: 'mixed',
    },
    status: {
      type: String,
      enum: ['empty', 'partial', 'full', 'overflowing'],
      default: 'empty',
      index: true,
    },
    lastCollectedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Pre-save middleware: Automatically calculate and set bin status from fill level
 */
binSchema.pre('save', function () {
  this.status = calculateBinStatus(this.currentFillLevel);
});

const Bin = mongoose.model('Bin', binSchema);

export default Bin;
