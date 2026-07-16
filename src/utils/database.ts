import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
	throw new Error("Please define the MONGODB_URI environment variable.");
}

interface MongooseCache {
	conn: typeof mongoose | null;
	promise: Promise<typeof mongoose> | null;
}

declare global {
	var mongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = global.mongooseCache ?? {
	conn: null,
	promise: null,
};

global.mongooseCache = cache;

export async function connectToDatabase() {
	if (cache.conn) {
		return cache.conn;
	}

	if (!cache.promise) {
		cache.promise = mongoose.connect(process.env.MONGODB_URI as string, {
			bufferCommands: false,
		});
	}

	try {
		cache.conn = await cache.promise;
		return cache.conn;
	} catch (error) {
		cache.promise = null;
		throw error;
	}
}
