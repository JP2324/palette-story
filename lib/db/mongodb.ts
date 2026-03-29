import { MongoClient, Db } from "mongodb"

const uri = process.env.MONGODB_URI as string
const dbName = process.env.MONGODB_DB_NAME as string

if (!uri) {
  throw new Error(
    "MONGODB_URI is not defined. Please check your environment variables."
  )
}

if (!dbName) {
  throw new Error(
    "MONGODB_DB_NAME is not defined. Please check your environment variables."
  )
}

let client: MongoClient
let clientPromise: Promise<MongoClient>

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri)
    global._mongoClientPromise = client.connect()
  }
  clientPromise = global._mongoClientPromise
} else {
  client = new MongoClient(uri)
  clientPromise = client.connect()
}

export async function getDb(): Promise<Db> {
  const connectedClient = await clientPromise
  return connectedClient.db(dbName)
}

export default clientPromise
