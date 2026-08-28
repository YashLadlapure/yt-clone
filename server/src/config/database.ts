import mongoose from 'mongoose';
import { config } from './env';

export async function connectDB(): Promise<void> {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(config.mongoUri);
  console.log(`[DB] Connected to ${conn.connection.host}`);
}
