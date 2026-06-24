import mongoose from 'mongoose';
import { env } from './env';

export async function connectDB(): Promise<void> {
  mongoose.connection.on('connected', () =>
    console.log('[DB] Connected to MongoDB')
  );
  mongoose.connection.on('error', (err) =>
    console.error('[DB] Mongoose error:', err)
  );
  mongoose.connection.on('disconnected', () =>
    console.warn('[DB] MongoDB disconnected')
  );

  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
}
