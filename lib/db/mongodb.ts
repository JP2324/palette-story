import { MongoClient, Db, type MongoClientOptions } from "mongodb"

const MONGO_CLIENT_OPTIONS: MongoClientOptions = {
  maxPoolSize: 10,
  maxIdleTimeMS: 30000,
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    return Promise.reject(
      new Error(
        "MONGODB_URI is not defined. Please check your environment variables."
      )
    )
  }

  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(uri, MONGO_CLIENT_OPTIONS)
    const connectionPromise = client.connect().catch((error) => {
      if (globalThis._mongoClientPromise === connectionPromise) {
        globalThis._mongoClientPromise = undefined
      }
      void client.close().catch(() => undefined)
      throw error
    })

    globalThis._mongoClientPromise = connectionPromise
  }

  return globalThis._mongoClientPromise
}

const clientPromise: Promise<MongoClient> = {
  then(onfulfilled, onrejected) {
    return getClientPromise().then(onfulfilled, onrejected)
  },
  catch(onrejected) {
    return getClientPromise().catch(onrejected)
  },
  finally(onfinally) {
    return getClientPromise().finally(onfinally)
  },
  [Symbol.toStringTag]: "Promise",
}

export async function getDb(): Promise<Db> {
  const dbName = process.env.MONGODB_DB_NAME

  if (!dbName) {
    throw new Error(
      "MONGODB_DB_NAME is not defined. Please check your environment variables."
    )
  }

  const connectedClient = await getClientPromise()
  return connectedClient.db(dbName)
}

export default clientPromise
