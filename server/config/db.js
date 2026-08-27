import mongoose from 'mongoose';

/**
 * @desc    Connect to MongoDB Database using Mongoose ODM
 * @returns {Promise<void>}
 */
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/ecosmart';

    const conn = await mongoose.connect(mongoURI);

    console.log(`[MongoDB] Database Connected: ${conn.connection.host}`);
    console.log(`[MongoDB] Database Name: ${conn.connection.name}`);
  } catch (error) {
    console.error(`[MongoDB Error] Connection Failed: ${error.message}`);
    // Optional: Log warning if local MongoDB is not currently running
    if (error.message.includes('ECONNREFUSED')) {
      console.warn(
        '[MongoDB Notice] Ensure MongoDB service is started locally or update MONGO_URI in server/.env with your MongoDB Atlas connection string.'
      );
    }
  }
};

export default connectDB;
