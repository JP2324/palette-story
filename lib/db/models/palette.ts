import { ObjectId, Collection } from "mongodb"
import { getDb } from "../mongodb"
import type { NarrativeStyle } from "../../types/narrative"

export type PaletteOrigin = "Photo" | "Music" | "Fragrance" | "Moment"

export type PaletteDocument = {
  _id?: ObjectId
  clerkId: string
  name: string
  colors: string[]
  origin: PaletteOrigin
  narrativeExcerpt: string
  narrativeCinematic?: string
  narrativeSparse?: string
  narrativePoetic?: string
  narrativeStyle?: NarrativeStyle
  narrativeGeneratedAt?: Date
  isPublished: boolean
  photoOrigin?: {
    url: string
    fileId: string
    caption: string
    description?: string
  }
  originDetails?: {
    // Legacy palettes may store the full fragrance text in this field.
    fragranceName?: string
    fragranceDescription?: string
    momentText?: string
    musicName?: string
    musicLink?: string
    musicNote?: string
    photoSourceNote?: string
  }
  authorName?: string
  remixCount?: number
  createdAt: Date
  updatedAt: Date
}

export async function getPalettesCollection(): Promise<Collection<PaletteDocument>> {
  const db = await getDb()
  return db.collection<PaletteDocument>("palettes")
}
