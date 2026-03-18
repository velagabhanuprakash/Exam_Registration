/**
 * Database configuration.
 * Uses SQLite (no setup) when MONGODB_URI is not configured.
 * Uses MongoDB Atlas when a valid connection string is provided.
 */
const uri = process.env.MONGODB_URI || '';
const useSqlite =
  !uri ||
  uri.includes('YOUR_USERNAME') ||
  uri.includes('YOUR_PASSWORD') ||
  uri.includes('YOUR_CLUSTER') ||
  uri.includes('username:password');

export const USE_SQLITE = useSqlite;

export default async function connectDB() {
  if (useSqlite) {
    const { getSqliteDb } = await import('./sqlite.js');
    getSqliteDb();
    return Promise.resolve(null);
  }
  const mongoose = (await import('mongoose')).default;
  let cached = global.mongoose;
  if (!cached) cached = global.mongoose = { conn: null, promise: null };
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, { bufferCommands: false });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
