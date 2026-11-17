import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import { env } from './env';

let embeddedMongoServer: any = null;

export const connectDB = async (): Promise<boolean> => {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    console.log('✅ MongoDB connected successfully');
  });

  mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('⚠️ MongoDB disconnected');
  });

  // 1. First attempt: connect to configured MONGO_URI
  try {
    await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 2000, // Quick 2s check
    });
    return true;
  } catch (error: any) {
    console.log(`ℹ️ External MongoDB at ${env.MONGO_URI} is not running.`);
  }

  // 2. Second attempt: Start persistent embedded MongoDB for seamless local development
  try {
    console.log('🔄 Starting embedded MongoDB database (persisted locally in backend/.data/db)...');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.resolve(process.cwd(), 'backend/.data/db');
    if (!fs.existsSync(dbPath)) {
      fs.mkdirSync(dbPath, { recursive: true });
    }

    embeddedMongoServer = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });

    const uri = embeddedMongoServer.getUri();
    await mongoose.connect(uri);
    console.log(`✅ Connected to local embedded database at ${uri}`);
    console.log('📁 Data will persist in backend/.data/db');
    return true;
  } catch (embeddedErr: any) {
    console.error('❌ Failed to start embedded MongoDB:', embeddedErr?.message || embeddedErr);
    return false;
  }
};

export const isDBConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};

export const closeDB = async (): Promise<void> => {
  await mongoose.disconnect();
  if (embeddedMongoServer) {
    await embeddedMongoServer.stop();
  }
};
