import mongoose from 'mongoose';
import { env } from './env';

export const connectDB = async (): Promise<boolean> => {
  try {
    mongoose.set('strictQuery', true);
    
    // Setup connection event listeners
    mongoose.connection.on('connected', () => {
      console.log('✅ MongoDB connected successfully');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

    await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging indefinitely
    });

    return true;
  } catch (error: any) {
    console.error('❌ Failed to connect to MongoDB:', error?.message || error);
    return false;
  }
};

export const isDBConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};
