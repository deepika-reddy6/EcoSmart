import mongoose from 'mongoose';

/**
 * Notification Schema for System Alerts & Updates
 */
const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required for notifications'],
      index: true,
    },
    message: {
      type: String,
      required: [true, 'Notification message text is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: {
        values: ['info', 'alert', 'report_update', 'route_assignment', 'overflow_warning'],
        message: '{VALUE} is not a valid notification type',
      },
      default: 'info',
      index: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false, // Explicit createdAt field used
  }
);

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
