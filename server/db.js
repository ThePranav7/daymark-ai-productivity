import mongoose from "mongoose";

let cached = globalThis.__daymarkMongo;

export async function connectMongo() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!process.env.MONGODB_URI) {
    const error = new Error("MongoDB is not configured. Add MONGODB_URI to the server environment.");
    error.status = 503;
    error.code = "MONGO_NOT_CONFIGURED";
    throw error;
  }
  if (!cached) {
    cached = globalThis.__daymarkMongo = { promise: null };
  }
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10,
    }).catch((error) => {
      cached.promise = null;
      throw error;
    });
  }
  await cached.promise;
  return mongoose.connection;
}
