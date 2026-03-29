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
