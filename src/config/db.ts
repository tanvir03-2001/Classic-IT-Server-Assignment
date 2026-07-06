import mongoose from "mongoose";
import { env } from "./env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = global.mongooseCache ?? { conn: null, promise: null };
global.mongooseCache = cache;

export const connectDB = async (): Promise<void> => {
  if (cache.conn) {
    return;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(env.mongoUri).then((connection) => {
      console.log("MongoDB connected successfully");
      return connection;
    });
  }

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    console.error("MongoDB connection error:", error);
    throw error;
  }
};
