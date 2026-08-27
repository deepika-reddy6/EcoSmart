import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Bin from '../models/Bin.js';
import WasteReport from '../models/WasteReport.js';
import CollectionRoute from '../models/CollectionRoute.js';
import Notification from '../models/Notification.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ecosmart';

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB for seeding...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB.');

    // Clear existing data
    await User.deleteMany({});
    await Bin.deleteMany({});
    await WasteReport.deleteMany({});
    await CollectionRoute.deleteMany({});
    await Notification.deleteMany({});
    console.log('Cleared existing database collections.');

    // 1. Seed Demo Users
    console.log('Seeding demo user accounts...');
    const citizenUser = await User.create({
      name: 'John Citizen',
      email: 'citizen@example.com',
      password: 'Password@123',
      role: 'citizen',
    });

    const workerUser = await User.create({
      name: 'Robert Worker',
      email: 'worker@example.com',
      password: 'Password@123',
      role: 'worker',
    });

    const adminUser = await User.create({
      name: 'Alice Administrator',
      email: 'admin@example.com',
      password: 'Password@123',
      role: 'admin',
    });

    console.log('Demo Users Created:');
    console.log(` - Citizen: ${citizenUser.email} (Password@123)`);
    console.log(` - Worker:  ${workerUser.email} (Password@123)`);
    console.log(` - Admin:   ${adminUser.email} (Password@123)`);

    // 2. Seed Smart Bins
    console.log('Seeding smart waste bins...');
    const bin1 = await Bin.create({
      binId: 'BIN-CP-001',
      location: {
        latitude: 28.6315,
        longitude: 77.2167,
        address: 'Connaught Place Block C, Central Delhi',
      },
      capacity: 200,
      currentFillLevel: 95,
      status: 'overflowing',
      wasteTypeCategory: 'plastic',
      lastCollectedAt: new Date(Date.now() - 48 * 3600 * 1000),
    });

    const bin2 = await Bin.create({
      binId: 'BIN-IG-002',
      location: {
        latitude: 28.6129,
        longitude: 77.2295,
        address: 'India Gate Circle, Central Delhi',
      },
      capacity: 250,
      currentFillLevel: 80,
      status: 'full',
      wasteTypeCategory: 'paper',
      lastCollectedAt: new Date(Date.now() - 24 * 3600 * 1000),
    });

    const bin3 = await Bin.create({
      binId: 'BIN-LG-003',
      location: {
        latitude: 28.5933,
        longitude: 77.2197,
        address: 'Lodhi Garden Gate 2, New Delhi',
      },
      capacity: 180,
      currentFillLevel: 45,
      status: 'partial',
      wasteTypeCategory: 'organic',
      lastCollectedAt: new Date(Date.now() - 12 * 3600 * 1000),
    });

    const bin4 = await Bin.create({
      binId: 'BIN-CC-004',
      location: {
        latitude: 28.6506,
        longitude: 77.2303,
        address: 'Chandni Chowk Main Market, Old Delhi',
      },
      capacity: 300,
      currentFillLevel: 15,
      status: 'empty',
      wasteTypeCategory: 'metal',
      lastCollectedAt: new Date(Date.now() - 4 * 3600 * 1000),
    });

    const bin5 = await Bin.create({
      binId: 'BIN-RP-005',
      location: {
        latitude: 28.6143,
        longitude: 77.2008,
        address: 'Rashtrapati Bhavan Road, New Delhi',
      },
      capacity: 200,
      currentFillLevel: 25,
      status: 'empty',
      wasteTypeCategory: 'e-waste',
      lastCollectedAt: new Date(Date.now() - 6 * 3600 * 1000),
    });

    console.log('Smart Bins Created: 5 bins across Delhi');

    // 3. Seed Waste Reports
    console.log('Seeding citizen waste reports...');
    await WasteReport.create({
      userId: citizenUser._id,
      binId: bin1._id,
      imageUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=600&q=80',
      location: {
        latitude: 28.6315,
        longitude: 77.2167,
        address: 'Connaught Place Block C, Central Delhi',
      },
      description: 'Severe plastic bottle spillover spilling onto sidewalk near metro gate 2.',
      aiDetectedWasteType: 'plastic',
      aiWasteConfidence: 0.94,
      aiDetectedFillLevel: 95,
      aiFillConfidence: 0.92,
      status: 'verified',
    });

    await WasteReport.create({
      userId: citizenUser._id,
      binId: bin2._id,
      imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=600&q=80',
      location: {
        latitude: 28.6129,
        longitude: 77.2295,
        address: 'India Gate Circle, Central Delhi',
      },
      description: 'Cardboard box pileup overflowing behind food kiosk.',
      aiDetectedWasteType: 'paper',
      aiWasteConfidence: 0.88,
      aiDetectedFillLevel: 80,
      aiFillConfidence: 0.9,
      status: 'pending',
    });

    console.log('Waste Reports Created: 2 citizen reports');

    // 4. Seed Initial Collection Route
    console.log('Seeding collection route dispatch...');
    await CollectionRoute.create({
      bins: [bin1._id, bin2._id],
      optimizedSequence: [
        { binId: bin1._id, stepOrder: 1, distanceFromPreviousKm: 0 },
        { binId: bin2._id, stepOrder: 2, distanceFromPreviousKm: 2.4 },
      ],
      estimatedDistance: 2.4,
      estimatedTime: 15,
      status: 'assigned',
      scheduledDate: new Date(),
    });

    // 5. Seed Initial Notifications
    console.log('Seeding initial notifications...');
    await Notification.create({
      userId: adminUser._id,
      message: 'New collection route generated with 2 high-priority pickup bins.',
      type: 'route_assignment',
      isRead: false,
    });

    await Notification.create({
      userId: citizenUser._id,
      message: 'Your report at Connaught Place has been verified by city administration.',
      type: 'report_update',
      isRead: false,
    });

    console.log('==================================================');
    console.log('✅ EcoSmart Database Seeding Completed Successfully!');
    console.log('==================================================');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error Seeding Database:', error);
    process.exit(1);
  }
};

seedDatabase();
