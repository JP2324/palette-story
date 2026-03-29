import { getDb } from "./mongodb"

export async function verifyDatabaseConnection(): Promise<void> {
  try {
    const db = await getDb()
    await db.command({ ping: 1 })
    console.log(
      "\x1b[32m%s\x1b[0m",
      "✓ MongoDB connected successfully to database: " + process.env.MONGODB_DB_NAME
    )
  } catch (error) {
    console.error(
      "\x1b[31m%s\x1b[0m",
      "✗ MongoDB connection failed:",
      error
    )
    throw error
  }
}
