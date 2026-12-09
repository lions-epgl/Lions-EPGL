import mongoose from "mongoose";
import { getEnv } from "@/config/env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  memoryServer: { stop: () => Promise<boolean>; getUri: () => string } | null;
  seeded: boolean;
}

declare global {
  var __mongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = globalThis.__mongooseCache ?? {
  conn: null,
  promise: null,
  memoryServer: null,
  seeded: false,
};

globalThis.__mongooseCache = cache;

export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    const { mongodbUri } = getEnv();

    cache.promise = (async () => {
      let uri = mongodbUri;

      if (uri.startsWith("memory://")) {
        if (!cache.memoryServer) {
          const { MongoMemoryServer } = await import("mongodb-memory-server");
          const dbName = uri.replace("memory://", "").split("?")[0] || "lions_epgl";
          cache.memoryServer = await MongoMemoryServer.create({
            instance: { dbName },
          });
        }
        uri = cache.memoryServer.getUri();
      }

      mongoose.set("strictQuery", true);

      const conn = await mongoose.connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
      });

      return conn;
    })();
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }

  if (!cache.seeded) {
    cache.seeded = true;
    const { seedDatabaseIfEmpty } = await import("@/backend/services/seedService");
    await seedDatabaseIfEmpty().catch((err) => {
      console.error("Auto-seed error:", err);
    });
  }

  return cache.conn;
}

export async function disconnectDB(): Promise<void> {
  if (cache.conn) {
    await mongoose.disconnect();
    cache.conn = null;
    cache.promise = null;
  }
  if (cache.memoryServer) {
    await cache.memoryServer.stop();
    cache.memoryServer = null;
  }
  cache.seeded = false;
}
