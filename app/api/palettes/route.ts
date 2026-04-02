import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { ObjectId } from "mongodb"
import {
  getCollectionsCollection,
  getPalettesCollection,
  type PaletteOrigin,
} from "@/lib/db/models"

export async function GET() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const collection = await getPalettesCollection()
    const documents = await collection
      .find({ clerkId: userId })
      .sort({ createdAt: -1 })
      .toArray()

    const palettes = documents.map((doc) => ({
      _id: doc._id.toString(),
      name: doc.name,
      colors: doc.colors,
      origin: doc.origin,
      narrativeExcerpt: doc.narrativeExcerpt,
      isPublished: doc.isPublished,
      originDetails: doc.originDetails,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    }))

    return NextResponse.json(palettes)
  } catch (error) {
    console.error("Failed to fetch palettes:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

const VALID_ORIGINS: PaletteOrigin[] = ["Photo", "Music", "Fragrance", "Moment"]
const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/

export async function POST(request: Request) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()

    // Validate required fields
    if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
      return NextResponse.json({ error: "Name is required and must be a non-empty string" }, { status: 400 })
    }

    if (!Array.isArray(body.colors) || body.colors.length < 3 || body.colors.length > 6) {
      return NextResponse.json({ error: "Colors must be an array of 3 to 6 hex strings" }, { status: 400 })
    }

    for (const color of body.colors) {
      if (typeof color !== "string" || !HEX_REGEX.test(color)) {
        return NextResponse.json({ error: `Invalid hex color: ${color}` }, { status: 400 })
      }
    }

    if (!body.origin || !VALID_ORIGINS.includes(body.origin)) {
      return NextResponse.json({ error: "Origin must be one of: Photo, Music, Fragrance, Moment" }, { status: 400 })
    }

    // Build originDetails based on origin type
    const originDetails: Record<string, string> = {}
    switch (body.origin) {
      case "Fragrance":
        if (body.originDetails?.fragranceName) originDetails.fragranceName = body.originDetails.fragranceName
        break
      case "Moment":
        if (body.originDetails?.momentText) originDetails.momentText = body.originDetails.momentText
        break
      case "Music":
        if (body.originDetails?.musicName) originDetails.musicName = body.originDetails.musicName
        if (body.originDetails?.musicLink) originDetails.musicLink = body.originDetails.musicLink
        break
      case "Photo":
        if (body.originDetails?.photoSourceNote) originDetails.photoSourceNote = body.originDetails.photoSourceNote
        break
    }

    const now = new Date()
    const document = {
      clerkId: userId,
      name: body.name.trim(),
      colors: body.colors,
      origin: body.origin as PaletteOrigin,
      narrativeExcerpt: "",
      isPublished: body.isPublished === true,
      originDetails: Object.keys(originDetails).length > 0 ? originDetails : undefined,
      createdAt: now,
      updatedAt: now,
    }

    const palettesCollection = await getPalettesCollection()
    const result = await palettesCollection.insertOne(document)

    if (typeof body.collectionId === "string" && ObjectId.isValid(body.collectionId)) {
      const collectionsCollection = await getCollectionsCollection()
      const existingCollection = await collectionsCollection.findOne({
        _id: new ObjectId(body.collectionId),
        clerkId: userId,
      })

      if (existingCollection) {
        const insertedPaletteId = result.insertedId.toString()
        const currentPaletteIds = existingCollection.paletteIds ?? []
        const nextPaletteIds = currentPaletteIds.includes(insertedPaletteId)
          ? currentPaletteIds
          : [...currentPaletteIds, insertedPaletteId]

        const previewPaletteIds = nextPaletteIds
          .slice(0, 3)
          .filter((paletteId) => ObjectId.isValid(paletteId))
        let previewColors: string[] = []

        if (previewPaletteIds.length > 0) {
          const previewDocuments = await palettesCollection
            .find({
              clerkId: userId,
              _id: { $in: previewPaletteIds.map((paletteId) => new ObjectId(paletteId)) },
            })
            .project({ colors: 1 })
            .toArray()

          const previewById = new Map(
            previewDocuments.map((doc) => [doc._id?.toString(), doc.colors?.[0]])
          )

          previewColors = previewPaletteIds
            .map((paletteId) => previewById.get(paletteId))
            .filter((color): color is string => typeof color === "string")
        }

        await collectionsCollection.updateOne(
          { _id: existingCollection._id },
          {
            $set: {
              paletteIds: nextPaletteIds,
              previewColors,
              updatedAt: now,
            },
          }
        )
      }
    }

    return NextResponse.json(
      { _id: result.insertedId.toString(), success: true },
      { status: 201 }
    )
  } catch (error) {
    console.error("Failed to create palette:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
