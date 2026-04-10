import { ObjectId, Collection } from "mongodb"
import { getDb } from "../mongodb"

export type PaletteOrigin = "Photo" | "Music" | "Fragrance" | "Moment"

export type PaletteDocument = {
  _id?: ObjectId
  clerkId: string
  name: string
  colors: string[]
  origin: PaletteOrigin
  narrativeExcerpt: string
  isPublished: boolean
  photoOrigin?: {
    url: string
    fileId: string
    caption: string
  }
  originDetails?: {
    fragranceName?: string
    momentText?: string
    musicName?: string
    musicLink?: string
    photoSourceNote?: string
  }
  createdAt: Date
  updatedAt: Date
}

export async function getPalettesCollection(): Promise<Collection<PaletteDocument>> {
  const db = await getDb()
  return db.collection<PaletteDocument>("palettes")
}
