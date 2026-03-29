import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { getPalettesCollection } from "@/lib/db/models"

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
      collectionId: doc.collectionId ? doc.collectionId.toString() : null,
      isPublished: doc.isPublished,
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
