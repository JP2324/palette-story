import { NextResponse, type NextRequest } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { getPalettesCollection } from "@/lib/db/models"

function serializePalette(doc: Record<string, unknown>) {
  return {
    _id: doc._id?.toString() ?? "",
    name: doc.name ?? "",
    colors: Array.isArray(doc.colors) ? doc.colors : [],
    origin: doc.origin ?? "",
    narrativeExcerpt: doc.narrativeExcerpt ?? "",
    authorName:
      typeof doc.authorName === "string" && doc.authorName.trim()
        ? doc.authorName.trim()
        : "Community Member",
    remixCount: typeof doc.remixCount === "number" ? doc.remixCount : 0,
    createdAt:
      doc.createdAt instanceof Date
        ? doc.createdAt.toISOString()
        : String(doc.createdAt ?? ""),
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = request.nextUrl
    const page = Math.max(1, Number(searchParams.get("page")) || 1)
    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 8)
    )

    const collection = await getPalettesCollection()

    // --- Spotlight: "Today's Palette" ---
    // Try to find the most-remixed palette created today
    const now = new Date()
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    )

    let spotlightDoc = await collection.findOne(
      { createdAt: { $gte: startOfDay } },
      { sort: { remixCount: -1, createdAt: -1 } }
    )

    // Fallback 1: highest remixCount overall
    if (!spotlightDoc) {
      spotlightDoc = await collection.findOne(
        {},
        { sort: { remixCount: -1, createdAt: -1 } }
      )
    }

    // Fallback 2: most recently created
    if (!spotlightDoc) {
      spotlightDoc = await collection.findOne({}, { sort: { createdAt: -1 } })
    }

    const spotlight = spotlightDoc ? serializePalette(spotlightDoc as Record<string, unknown>) : null

    // --- Community Palettes (paginated) ---
    const skip = (page - 1) * limit

    const [documents, total] = await Promise.all([
      collection
        .find({})
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      collection.countDocuments({}),
    ])

    const palettes = documents.map((doc) =>
      serializePalette(doc as Record<string, unknown>)
    )

    const hasMore = page * limit < total

    return NextResponse.json({
      spotlight,
      palettes,
      hasMore,
      page,
      total,
    })
  } catch (error) {
    console.error("Failed to fetch explore data:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
