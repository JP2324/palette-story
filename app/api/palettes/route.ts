import { NextResponse } from "next/server"
import { auth, currentUser } from "@clerk/nextjs/server"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/db/mongodb"
import { deleteImageKitFile } from "@/lib/imagekit/deleteFile"
import { narrativeStyles, type NarrativeStyle } from "@/lib/types/narrative"
import {
  getCollectionsCollection,
  getPalettesCollection,
  type PaletteDocument,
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
      narrativeCinematic: doc.narrativeCinematic,
      narrativeSparse: doc.narrativeSparse,
      narrativePoetic: doc.narrativePoetic,
      narrativeStyle: doc.narrativeStyle,
      narrativeGeneratedAt: doc.narrativeGeneratedAt?.toISOString(),
      isPublished: doc.isPublished,
      photoOrigin: doc.photoOrigin,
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
type PalettesCollection = Awaited<ReturnType<typeof getPalettesCollection>>
type CollectionsCollection = Awaited<ReturnType<typeof getCollectionsCollection>>
type PhotoOriginMetadata = NonNullable<PaletteDocument["photoOrigin"]>
type PhotoOriginParseResult =
  | { ok: true; value?: PhotoOriginMetadata }
  | { ok: false; error: string }
type PersistedNarrativeFields = {
  narrativeStyle: NarrativeStyle
  narrativeGeneratedAt: Date
  narrativeCinematic?: string
  narrativeSparse?: string
  narrativePoetic?: string
}
type NarrativeFieldsParseResult =
  | { ok: true; value?: PersistedNarrativeFields }
  | { ok: false; error: string }

function isRequestRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function getOriginDetails(origin: PaletteOrigin, rawOriginDetails: unknown) {
  const source = isRequestRecord(rawOriginDetails) ? rawOriginDetails : {}
  const originDetails: Record<string, string> = {}

  switch (origin) {
    case "Fragrance":
      if (typeof source.fragranceName === "string" && source.fragranceName.trim()) {
        originDetails.fragranceName = source.fragranceName.trim()
      }
      if (typeof source.fragranceDescription === "string" && source.fragranceDescription.trim()) {
        originDetails.fragranceDescription = source.fragranceDescription.trim()
      }
      break
    case "Moment":
      if (typeof source.momentText === "string" && source.momentText.trim()) {
        originDetails.momentText = source.momentText.trim()
      }
      break
    case "Music":
      if (typeof source.musicName === "string" && source.musicName.trim()) {
        originDetails.musicName = source.musicName.trim()
      }
      if (typeof source.musicLink === "string" && source.musicLink.trim()) {
        originDetails.musicLink = source.musicLink.trim()
      }
      if (typeof source.musicNote === "string" && source.musicNote.trim()) {
        originDetails.musicNote = source.musicNote.trim()
      }
      break
    case "Photo":
      if (typeof source.photoSourceNote === "string" && source.photoSourceNote.trim()) {
        originDetails.photoSourceNote = source.photoSourceNote.trim()
      }
      break
  }

  return originDetails
}

function getPhotoOrigin(rawPhotoOrigin: unknown): PhotoOriginParseResult {
  if (rawPhotoOrigin === undefined || rawPhotoOrigin === null) {
    return { ok: true, value: undefined }
  }

  if (!isRequestRecord(rawPhotoOrigin)) {
    return { ok: false, error: "Photo origin metadata must be an object" }
  }

  const url = typeof rawPhotoOrigin.url === "string" ? rawPhotoOrigin.url.trim() : ""
  const fileId = typeof rawPhotoOrigin.fileId === "string" ? rawPhotoOrigin.fileId.trim() : ""
  const caption = typeof rawPhotoOrigin.caption === "string" ? rawPhotoOrigin.caption.trim() : ""
  const description =
    typeof rawPhotoOrigin.description === "string" && rawPhotoOrigin.description.trim()
      ? rawPhotoOrigin.description.trim()
      : undefined

  if (!url || !fileId) {
    return { ok: false, error: "Photo origin metadata requires url and fileId" }
  }

  return {
    ok: true,
    value: {
      url,
      fileId,
      caption,
      description,
    },
  }
}

function getNarrativeFields(rawBody: unknown): NarrativeFieldsParseResult {
  if (!isRequestRecord(rawBody)) {
    return { ok: true, value: undefined }
  }

  const hasNarrativePayload = [
    "narrativeCinematic",
    "narrativeSparse",
    "narrativePoetic",
    "narrativeStyle",
    "narrativeGeneratedAt",
  ].some((key) => Object.prototype.hasOwnProperty.call(rawBody, key))

  if (!hasNarrativePayload) {
    return { ok: true, value: undefined }
  }

  const narrativeStyle =
    typeof rawBody.narrativeStyle === "string" &&
    narrativeStyles.includes(rawBody.narrativeStyle as NarrativeStyle)
      ? (rawBody.narrativeStyle as NarrativeStyle)
      : null

  if (!narrativeStyle) {
    return { ok: false, error: "Narrative style must be cinematic, sparse, or poetic" }
  }

  if (typeof rawBody.narrativeGeneratedAt !== "string" || !rawBody.narrativeGeneratedAt.trim()) {
    return { ok: false, error: "Narrative generatedAt is required when saving a narrative" }
  }

  const narrativeGeneratedAt = new Date(rawBody.narrativeGeneratedAt)

  if (Number.isNaN(narrativeGeneratedAt.getTime())) {
    return { ok: false, error: "Narrative generatedAt must be a valid ISO date string" }
  }

  const narrativeByStyle = {
    cinematic:
      typeof rawBody.narrativeCinematic === "string" && rawBody.narrativeCinematic.trim()
        ? rawBody.narrativeCinematic.trim()
        : undefined,
    sparse:
      typeof rawBody.narrativeSparse === "string" && rawBody.narrativeSparse.trim()
        ? rawBody.narrativeSparse.trim()
        : undefined,
    poetic:
      typeof rawBody.narrativePoetic === "string" && rawBody.narrativePoetic.trim()
        ? rawBody.narrativePoetic.trim()
        : undefined,
  }

  const selectedNarrative = narrativeByStyle[narrativeStyle]

  if (!selectedNarrative) {
    return { ok: false, error: "Selected narrative text is missing" }
  }

  return {
    ok: true,
    value: {
      narrativeStyle,
      narrativeGeneratedAt,
      ...(narrativeStyle === "cinematic" ? { narrativeCinematic: selectedNarrative } : {}),
      ...(narrativeStyle === "sparse" ? { narrativeSparse: selectedNarrative } : {}),
      ...(narrativeStyle === "poetic" ? { narrativePoetic: selectedNarrative } : {}),
    },
  }
}

function getStoredPhotoFileId(photoOrigin: PaletteDocument["photoOrigin"]) {
  return typeof photoOrigin?.fileId === "string" ? photoOrigin.fileId.trim() : ""
}

async function getPreviewColorsForPaletteIds(
  paletteIds: string[],
  clerkId: string,
  palettesCollection: PalettesCollection
) {
  const previewPaletteIds = paletteIds
    .slice(0, 3)
    .filter((paletteId) => ObjectId.isValid(paletteId))

  if (previewPaletteIds.length === 0) {
    return []
  }

  const previewDocuments = await palettesCollection
    .find({
      clerkId,
      _id: { $in: previewPaletteIds.map((paletteId) => new ObjectId(paletteId)) },
    })
    .project({ colors: 1 })
    .toArray()

  const previewById = new Map(
    previewDocuments.map((doc) => [doc._id?.toString(), doc.colors?.[0]])
  )

  return previewPaletteIds
    .map((paletteId) => previewById.get(paletteId))
    .filter((color): color is string => typeof color === "string")
}

async function syncPaletteCollectionMembership({
  paletteId,
  selectedCollectionId,
  clerkId,
  palettesCollection,
  collectionsCollection,
  now,
}: {
  paletteId: string
  selectedCollectionId: string | null | undefined
  clerkId: string
  palettesCollection: PalettesCollection
  collectionsCollection: CollectionsCollection
  now: Date
}) {
  const currentCollections = await collectionsCollection
    .find({
      clerkId,
      paletteIds: paletteId,
    })
    .toArray()

  let selectedCollection = null
  if (selectedCollectionId) {
    selectedCollection = await collectionsCollection.findOne({
      _id: new ObjectId(selectedCollectionId),
      clerkId,
    })

    if (!selectedCollection) {
      return false
    }
  }

  const affectedCollections = new Map(
    currentCollections.map((collection) => [collection._id?.toString(), collection])
  )

  if (selectedCollection) {
    affectedCollections.set(selectedCollection._id?.toString(), selectedCollection)
  }

  for (const collection of affectedCollections.values()) {
    if (!collection._id) continue

    const currentPaletteIds = collection.paletteIds ?? []
    let nextPaletteIds = currentPaletteIds

    if (selectedCollectionId === undefined) {
      nextPaletteIds = currentPaletteIds
    } else if (selectedCollectionId && collection._id.toString() === selectedCollectionId) {
      nextPaletteIds = currentPaletteIds.includes(paletteId)
        ? currentPaletteIds
        : [...currentPaletteIds, paletteId]
    } else {
      nextPaletteIds = currentPaletteIds.filter((id) => id !== paletteId)
    }

    const previewColors = await getPreviewColorsForPaletteIds(
      nextPaletteIds,
      clerkId,
      palettesCollection
    )

    await collectionsCollection.updateOne(
      {
        _id: collection._id,
        clerkId,
      },
      {
        $set: {
          paletteIds: nextPaletteIds,
          previewColors,
          updatedAt: now,
        },
      }
    )
  }

  return true
}

export async function POST(request: Request) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch full Clerk user to derive authorName for the Explore page
    const user = await currentUser()
    const clerkFirstName = user?.firstName?.trim() || ""
    const clerkLastName = user?.lastName?.trim() || ""
    const authorName = clerkFirstName
      ? `${clerkFirstName} ${clerkLastName ? clerkLastName[0] + "." : ""}`.trim()
      : user?.username?.trim() || "Anonymous"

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
        if (body.originDetails?.fragranceDescription) {
          originDetails.fragranceDescription = body.originDetails.fragranceDescription
        }
        break
      case "Moment":
        if (body.originDetails?.momentText) originDetails.momentText = body.originDetails.momentText
        break
      case "Music":
        if (body.originDetails?.musicName) originDetails.musicName = body.originDetails.musicName
        if (body.originDetails?.musicLink) originDetails.musicLink = body.originDetails.musicLink
        if (body.originDetails?.musicNote) originDetails.musicNote = body.originDetails.musicNote
        break
      case "Photo":
        if (body.originDetails?.photoSourceNote) originDetails.photoSourceNote = body.originDetails.photoSourceNote
        break
    }

    const photoOriginResult =
      body.origin === "Photo" ? getPhotoOrigin(body.photoOrigin) : { ok: true as const, value: undefined }

    if (photoOriginResult.ok === false) {
      return NextResponse.json({ error: photoOriginResult.error }, { status: 400 })
    }

    const narrativeFieldsResult = getNarrativeFields(body)

    if (narrativeFieldsResult.ok === false) {
      return NextResponse.json({ error: narrativeFieldsResult.error }, { status: 400 })
    }

    const now = new Date()
    const document = {
      clerkId: userId,
      name: body.name.trim(),
      colors: body.colors,
      origin: body.origin as PaletteOrigin,
      narrativeExcerpt: "",
      ...(narrativeFieldsResult.value ?? {}),
      isPublished: body.isPublished === true,
      photoOrigin: photoOriginResult.value,
      originDetails: Object.keys(originDetails).length > 0 ? originDetails : undefined,
      authorName,
      remixCount: 0,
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

    // Increment remix count on the source palette if this is a remix
    if (
      typeof body.remixSourcePaletteId === "string" &&
      body.remixSourcePaletteId.trim() &&
      ObjectId.isValid(body.remixSourcePaletteId)
    ) {
      try {
        await palettesCollection.updateOne(
          { _id: new ObjectId(body.remixSourcePaletteId) },
          { $inc: { remixCount: 1 } }
        )
      } catch (remixError) {
        // Log but don't fail the palette creation if remix count update fails
        console.error("Failed to increment remix count:", remixError)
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

export async function PATCH(request: Request) {
  try {
    const { userId } = await auth()
    const clerkId = userId

    if (!clerkId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

  let body: unknown

  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request body" },
      { status: 400 }
    )
  }

  if (!isRequestRecord(body)) {
    return NextResponse.json(
      { success: false, error: "Invalid request body" },
      { status: 400 }
    )
  }

  const paletteId = body._id

  if (typeof paletteId !== "string" || !ObjectId.isValid(paletteId)) {
    return NextResponse.json(
      { success: false, error: "Invalid palette id" },
      { status: 400 }
    )
  }

  const paletteObjectId = new ObjectId(paletteId)

  if (Array.isArray(body.colors)) {
    const trimmedName = typeof body.name === "string" ? body.name.trim() : ""

    if (!trimmedName) {
      return NextResponse.json(
        { success: false, error: "Name is required" },
        { status: 400 }
      )
    }

    if (body.colors.length < 3 || body.colors.length > 6) {
      return NextResponse.json(
        { success: false, error: "Colors must be an array of 3 to 6 hex strings" },
        { status: 400 }
      )
    }

    for (const color of body.colors) {
      if (typeof color !== "string" || !HEX_REGEX.test(color)) {
        return NextResponse.json(
          { success: false, error: `Invalid hex color: ${color}` },
          { status: 400 }
        )
      }
    }

    if (!VALID_ORIGINS.includes(body.origin as PaletteOrigin)) {
      return NextResponse.json(
        { success: false, error: "Origin must be one of: Photo, Music, Fragrance, Moment" },
        { status: 400 }
      )
    }

    const colors = body.colors as string[]
    const hasCollectionSelection = Object.prototype.hasOwnProperty.call(body, "collectionId")
    let selectedCollectionId: string | null | undefined

    if (hasCollectionSelection) {
      selectedCollectionId =
        typeof body.collectionId === "string" && body.collectionId.trim()
          ? body.collectionId
          : null

      if (selectedCollectionId && !ObjectId.isValid(selectedCollectionId)) {
        return NextResponse.json(
          { success: false, error: "Invalid collection id" },
          { status: 400 }
        )
      }
    }

    try {
      const palettesCollection = await getPalettesCollection()
      const existingPalette = await palettesCollection.findOne({
        _id: paletteObjectId,
        clerkId,
      })

      if (!existingPalette) {
        return NextResponse.json(
          { success: false, error: "Palette not found" },
          { status: 404 }
        )
      }

      const now = new Date()
      const origin = body.origin as PaletteOrigin
      const originDetails = getOriginDetails(origin, body.originDetails)
      const hasPhotoOriginPayload = Object.prototype.hasOwnProperty.call(body, "photoOrigin")
      const photoOriginResult =
        origin === "Photo" && hasPhotoOriginPayload
          ? getPhotoOrigin(body.photoOrigin)
          : { ok: true as const, value: undefined }

      if (photoOriginResult.ok === false) {
        return NextResponse.json(
          { success: false, error: photoOriginResult.error },
          { status: 400 }
        )
      }

      const narrativeFieldsResult = getNarrativeFields(body)

      if (narrativeFieldsResult.ok === false) {
        return NextResponse.json(
          { success: false, error: narrativeFieldsResult.error },
          { status: 400 }
        )
      }

      const existingPhotoFileId = getStoredPhotoFileId(existingPalette.photoOrigin)
      const shouldDeleteExistingPhoto =
        Boolean(existingPhotoFileId) &&
        (origin !== "Photo" || (hasPhotoOriginPayload && !photoOriginResult.value))

      const updateSet: {
        name: string
        colors: string[]
        origin: PaletteOrigin
        isPublished: boolean
        updatedAt: Date
        originDetails?: Record<string, string>
        photoOrigin?: PhotoOriginMetadata
        narrativeCinematic?: string
        narrativeSparse?: string
        narrativePoetic?: string
        narrativeStyle?: NarrativeStyle
        narrativeGeneratedAt?: Date
      } = {
        name: trimmedName,
        colors,
        origin,
        isPublished: body.isPublished === true,
        updatedAt: now,
      }
      const updateUnset: Record<string, 1> = {}

      if (Object.keys(originDetails).length > 0) {
        updateSet.originDetails = originDetails
      } else {
        updateUnset.originDetails = 1
      }

      if (origin !== "Photo") {
        updateUnset.photoOrigin = 1
      } else if (hasPhotoOriginPayload) {
        if (photoOriginResult.value) {
          updateSet.photoOrigin = photoOriginResult.value
        } else {
          updateUnset.photoOrigin = 1
        }
      }

      if (narrativeFieldsResult.value) {
        updateUnset.narrativeCinematic = 1
        updateUnset.narrativeSparse = 1
        updateUnset.narrativePoetic = 1

        Object.assign(updateSet, narrativeFieldsResult.value)

        if (narrativeFieldsResult.value.narrativeCinematic) {
          delete updateUnset.narrativeCinematic
        }
        if (narrativeFieldsResult.value.narrativeSparse) {
          delete updateUnset.narrativeSparse
        }
        if (narrativeFieldsResult.value.narrativePoetic) {
          delete updateUnset.narrativePoetic
        }
      }

      const update =
        Object.keys(updateUnset).length > 0
          ? { $set: updateSet, $unset: updateUnset }
          : { $set: updateSet }

      if (shouldDeleteExistingPhoto && existingPhotoFileId) {
        await deleteImageKitFile(existingPhotoFileId)
      }

      await palettesCollection.updateOne(
        {
          _id: paletteObjectId,
          clerkId,
        },
        update
      )

      const collectionsCollection = await getCollectionsCollection()
      const didSyncCollections = await syncPaletteCollectionMembership({
        paletteId,
        selectedCollectionId,
        clerkId,
        palettesCollection,
        collectionsCollection,
        now,
      })

      if (!didSyncCollections) {
        return NextResponse.json(
          { success: false, error: "Collection not found" },
          { status: 404 }
        )
      }

      return NextResponse.json({ success: true }, { status: 200 })
    } catch (error) {
      console.error("Failed to update palette:", error)
      return NextResponse.json(
        { success: false, error: "Failed to update palette" },
        { status: 500 }
      )
    }
  }

  if (typeof body.addToCollectionId === "string") {
    if (!ObjectId.isValid(body.addToCollectionId)) {
      return NextResponse.json(
        { success: false, error: "Invalid collection id" },
        { status: 400 }
      )
    }

    try {
      const palettesCollection = await getPalettesCollection()
      const existingPalette = await palettesCollection.findOne({
        _id: paletteObjectId,
        clerkId,
      })

      if (!existingPalette) {
        return NextResponse.json(
          { success: false, error: "Palette not found" },
          { status: 404 }
        )
      }

      const collectionsCollection = await getCollectionsCollection()
      const collectionObjectId = new ObjectId(body.addToCollectionId)
      const existingCollection = await collectionsCollection.findOne({
        _id: collectionObjectId,
        clerkId,
      })

      if (!existingCollection) {
        return NextResponse.json(
          { success: false, error: "Collection not found" },
          { status: 404 }
        )
      }

      const currentPaletteIds = existingCollection.paletteIds ?? []
      const nextPaletteIds = currentPaletteIds.includes(paletteId)
        ? currentPaletteIds
        : [...currentPaletteIds, paletteId]
      const now = new Date()
      const previewColors = await getPreviewColorsForPaletteIds(
        nextPaletteIds,
        clerkId,
        palettesCollection
      )

      await collectionsCollection.updateOne(
        {
          _id: collectionObjectId,
          clerkId,
        },
        {
          $addToSet: {
            paletteIds: paletteId,
          },
          $set: {
            previewColors,
            updatedAt: now,
          },
        }
      )

      return NextResponse.json({ success: true }, { status: 200 })
    } catch (error) {
      console.error("Failed to add palette to collection:", error)
      return NextResponse.json(
        { success: false },
        { status: 500 }
      )
    }
  }

  if (typeof body.name === "string") {
    const trimmedName = body.name.trim()

    if (!trimmedName) {
      return NextResponse.json(
        { success: false, error: "Name is required" },
        { status: 400 }
      )
    }

    try {
      const palettesCollection = await getPalettesCollection()
      const existingPalette = await palettesCollection.findOne({
        _id: paletteObjectId,
        clerkId,
      })

      if (!existingPalette) {
        return NextResponse.json(
          { success: false, error: "Palette not found" },
          { status: 404 }
        )
      }

      await palettesCollection.updateOne(
        {
          _id: paletteObjectId,
          clerkId,
        },
        {
          $set: {
            name: trimmedName,
            updatedAt: new Date(),
          },
        }
      )

      return NextResponse.json({ success: true, name: trimmedName }, { status: 200 })
    } catch (error) {
      console.error("Failed to rename palette:", error)
      return NextResponse.json(
        { success: false, error: "Failed to rename palette" },
        { status: 500 }
      )
    }
  }

    return NextResponse.json(
      { success: false, error: "Unsupported palette update" },
      { status: 400 }
    )
  } catch (error) {
    console.error("Failed to patch palette:", error)
    return NextResponse.json(
      { success: false, error: "Failed to update palette" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const paletteId = searchParams.get("id")

    if (!paletteId || !ObjectId.isValid(paletteId)) {
      return NextResponse.json(
        { success: false, error: "Invalid palette id" },
        { status: 400 }
      )
    }

    const paletteObjectId = new ObjectId(paletteId)
    const palettesCollection = await getPalettesCollection()
    const collectionsCollection = await getCollectionsCollection()

    const existingPalette = await palettesCollection.findOne({
      _id: paletteObjectId,
      clerkId: userId,
    })

    if (!existingPalette) {
      return NextResponse.json(
        { success: false, error: "Palette not found" },
        { status: 404 }
      )
    }

    const existingPhotoFileId = getStoredPhotoFileId(existingPalette.photoOrigin)

    if (existingPhotoFileId) {
      await deleteImageKitFile(existingPhotoFileId)
    }

    const client = await clientPromise
    const session = client.startSession()

    try {
      await session.withTransaction(async () => {
        const affectedCollections = await collectionsCollection
          .find(
            {
              clerkId: userId,
              paletteIds: paletteId,
            },
            { session }
          )
          .toArray()

        if (affectedCollections.length > 0) {
          const updates = affectedCollections.map((collection) => ({
            collectionId: collection._id,
            nextPaletteIds: (collection.paletteIds ?? []).filter((id) => id !== paletteId),
          }))

          const previewPaletteIds = Array.from(
            new Set(
              updates.flatMap(({ nextPaletteIds }) =>
                nextPaletteIds.slice(0, 3).filter((id) => ObjectId.isValid(id))
              )
            )
          )

          let previewColorById = new Map<string, string>()

          if (previewPaletteIds.length > 0) {
            const previewDocuments = await palettesCollection
              .find(
                {
                  clerkId: userId,
                  _id: { $in: previewPaletteIds.map((id) => new ObjectId(id)) },
                },
                { session }
              )
              .project({ colors: 1 })
              .toArray()

            previewColorById = new Map(
              previewDocuments
                .map((doc) => [doc._id?.toString(), doc.colors?.[0]] as const)
                .filter((entry): entry is [string, string] => typeof entry[0] === "string" && typeof entry[1] === "string")
            )
          }

          const now = new Date()

          for (const update of updates) {
            const previewColors = update.nextPaletteIds
              .slice(0, 3)
              .map((id) => previewColorById.get(id))
              .filter((color): color is string => typeof color === "string")

            await collectionsCollection.updateOne(
              {
                _id: update.collectionId,
                clerkId: userId,
              },
              {
                $set: {
                  paletteIds: update.nextPaletteIds,
                  previewColors,
                  updatedAt: now,
                },
              },
              { session }
            )
          }
        }

        const deleteResult = await palettesCollection.deleteOne(
          {
            _id: paletteObjectId,
            clerkId: userId,
          },
          { session }
        )

        if (deleteResult.deletedCount !== 1) {
          throw new Error("Failed to delete palette")
        }
      })
    } finally {
      await session.endSession()
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error("Failed to delete palette:", error)
    return NextResponse.json(
      { success: false, error: "Failed to delete palette" },
      { status: 500 }
    )
  }
}
