import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import PaletteCreateRoute from "@/components/palette/PaletteCreateRoute"
import { getCollectionsCollection } from "@/lib/db/models"

export default async function NewPalettePage() {
  const { userId } = await auth()

  if (!userId) {
    redirect("/sign-in")
  }

  const collectionsCollection = await getCollectionsCollection()
  const collectionDocuments = await collectionsCollection
    .find({ clerkId: userId })
    .sort({ createdAt: -1 })
    .toArray()

  const collections = collectionDocuments.map((doc) => ({
    _id: doc._id.toString(),
    name: doc.name,
    paletteIds: doc.paletteIds ?? [],
    previewColors: doc.previewColors ?? [],
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  }))

  return <PaletteCreateRoute collections={collections} />
}
