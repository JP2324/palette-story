import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { ObjectId } from "mongodb";
import PaletteShareCardPage from "@/components/palette/PaletteShareCardPage";
import { getPalettesCollection } from "@/lib/db/models";

type PaletteSharePageProps = {
  params: Promise<{ id: string }>;
};

export default async function PaletteSharePage({ params }: PaletteSharePageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const { id } = await params;

  if (!ObjectId.isValid(id)) {
    redirect("/dashboard");
  }

  const palettesCollection = await getPalettesCollection();
  const palette = await palettesCollection.findOne({
    _id: new ObjectId(id),
    clerkId: userId,
  });

  if (!palette) {
    redirect("/dashboard");
  }

  return (
    <PaletteShareCardPage
      palette={{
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
        createdAt: palette.createdAt.toISOString(),
        updatedAt: palette.updatedAt.toISOString(),
      }}
    />
  );
}
