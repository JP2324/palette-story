import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { ObjectId } from "mongodb"
import {
  getCollectionsCollection,
  getPalettesCollection,
  type CollectionDocument,
} from "@/lib/db/models"

export async function GET() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const collection = await getCollectionsCollection()
    const documents = await collection
      .find({ clerkId: userId })
      .sort({ createdAt: -1 })
      .toArray()

    const collections = documents.map((doc) => ({
      _id: doc._id.toString(),
      name: doc.name,
      paletteIds: doc.paletteIds ?? [],
      previewColors: doc.previewColors ?? [],
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    }))

    return NextResponse.json(collections)
  } catch (error) {
    console.error("Failed to fetch collections:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()

    if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
      return NextResponse.json({ error: "Name is required and must be a non-empty string" }, { status: 400 })
    }

    const rawPaletteIds: unknown[] = Array.isArray(body.paletteIds) ? body.paletteIds : []
    const paletteIds: string[] = []

    for (const paletteId of rawPaletteIds) {
      if (
        typeof paletteId === "string" &&
        ObjectId.isValid(paletteId) &&
        !paletteIds.includes(paletteId)
      ) {
        paletteIds.push(paletteId)
      }
    }

    const previewPaletteIds = paletteIds.slice(0, 3)
    let previewColors: string[] = []

    if (previewPaletteIds.length > 0) {
      const palettesCollection = await getPalettesCollection()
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

    const now = new Date()
    const document: CollectionDocument = {
      clerkId: userId,
      name: body.name.trim(),
      paletteIds,
      previewColors,
      createdAt: now,
      updatedAt: now,
    }

    const collection = await getCollectionsCollection()
    const result = await collection.insertOne(document)

    return NextResponse.json(
      { _id: result.insertedId.toString(), success: true },
      { status: 201 }
    )
  } catch (error) {
    console.error("Failed to create collection:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id || !ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Valid collection ID is required" }, { status: 400 })
    }

    const collection = await getCollectionsCollection()
    const result = await collection.deleteOne({
      _id: new ObjectId(id),
      clerkId: userId,
    })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Collection not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to delete collection:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const id = body.id

    if (!id || !ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Valid collection ID is required" }, { status: 400 })
    }

    if (body.action === "empty") {
      const collection = await getCollectionsCollection()
      const result = await collection.updateOne(
        { _id: new ObjectId(id), clerkId: userId },
        {
          $set: {
            paletteIds: [],
            previewColors: [],
            updatedAt: new Date(),
          },
        }
      )

      if (result.matchedCount === 0) {
        return NextResponse.json({ error: "Collection not found" }, { status: 404 })
      }

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("Failed to update collection:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
