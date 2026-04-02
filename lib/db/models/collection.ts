import { ObjectId, Collection } from "mongodb"
import { getDb } from "../mongodb"

export type CollectionDocument = {
  _id?: ObjectId
  clerkId: string
  name: string
  paletteIds: string[]
  previewColors: string[]
  createdAt: Date
  updatedAt: Date
}

export async function getCollectionsCollection(): Promise<Collection<CollectionDocument>> {
  const db = await getDb()
  return db.collection<CollectionDocument>("collections")
}
