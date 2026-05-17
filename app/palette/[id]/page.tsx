import { redirect } from "next/navigation"
import { auth } from "@clerk/nextjs/server"
import { ObjectId } from "mongodb"
import PaletteFormEdit, { type PaletteFormEditInitialData } from "@/components/palette/PaletteFormEdit"
import { getCollectionsCollection, getPalettesCollection } from "@/lib/db/models"

type PaletteEditPageProps = {
  params: Promise<{ id: string }>
}

export default async function PaletteEditPage({ params }: PaletteEditPageProps) {
  const { userId } = await auth()

  if (!userId) {
    redirect("/sign-in")
  }

  const { id } = await params

  if (!ObjectId.isValid(id)) {
    redirect("/dashboard")
  }

  const palettesCollection = await getPalettesCollection()
  const palette = await palettesCollection.findOne({
    _id: new ObjectId(id),
    clerkId: userId,
  })

  if (!palette) {
    redirect("/dashboard")
  }

  const collectionsCollection = await getCollectionsCollection()
  const collection = await collectionsCollection.findOne({
    clerkId: userId,
    paletteIds: id,
  })

  const initialData: PaletteFormEditInitialData = {
    _id: palette._id.toString(),
    name: palette.name,
    colors: palette.colors,
    origin: palette.origin,
    narrativeExcerpt: palette.narrativeExcerpt,
    narrativeCinematic: palette.narrativeCinematic,
    narrativeSparse: palette.narrativeSparse,
    narrativePoetic: palette.narrativePoetic,
    narrativeStyle: palette.narrativeStyle,
    narrativeGeneratedAt: palette.narrativeGeneratedAt?.toISOString(),
    isPublished: palette.isPublished,
    photoOrigin: palette.photoOrigin,
    originDetails: palette.originDetails,
    collectionId: collection?._id.toString(),
    createdAt: palette.createdAt.toISOString(),
    updatedAt: palette.updatedAt.toISOString(),
  }

  return <PaletteFormEdit initialData={initialData} />
}
