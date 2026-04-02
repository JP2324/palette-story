import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { getCollectionsCollection } from "@/lib/db/models"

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
      previewColors: doc.previewColors,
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

    const now = new Date()
    const document = {
      clerkId: userId,
      name: body.name.trim(),
      previewColors: [] as string[],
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
