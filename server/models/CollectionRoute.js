import mongoose from 'mongoose';

/**
 * Collection route schema for administrator-managed waste collection.
 */
const collectionRouteSchema = new mongoose.Schema(
  {
    bins: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bin',
      },
    ],
    optimizedSequence: [
      {
        stepOrder: { type: Number, required: true },
        binId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bin', required: true },
        distanceFromPreviousKm: { type: Number, default: 0 },
      },
    ],
    estimatedDistance: {
      type: Number,
      default: 0, // distance in kilometers
    },
    estimatedTime: {
      type: Number,
      default: 0, // estimated duration in minutes
    },
    status: {
      type: String,
      enum: {
        values: ['assigned', 'in-progress', 'completed'],
        message: '{VALUE} is not a valid route status',
      },
      default: 'assigned',
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    scheduledDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const CollectionRoute = mongoose.model('CollectionRoute', collectionRouteSchema);

export default CollectionRoute;
