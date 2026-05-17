"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";
import PaletteCard from "./PaletteCard";
import EmptyState from "./EmptyState";
import type { SerializedCollection, SerializedPalette } from "./types";

interface CollectionDetailViewProps {
  collection: SerializedCollection;
  palettes: SerializedPalette[];
  onBack: () => void;
  openMenuCardId: string | null;
  onTogglePaletteMenu: (cardId: string) => void;
  onClosePaletteMenu: (cardId: string) => void;
  onRequestDeletePalette: (paletteId: string) => void;
  isMenuDisabled: boolean;
  paletteErrors: Record<string, string>;
  onPaletteInteraction: (paletteId: string) => void;
  onAddToCollectionSuccess: (palette: SerializedPalette, collectionId: string) => void;
  onOpenPalette: (palette: SerializedPalette) => void;
}

export default function CollectionDetailView({
  collection,
  palettes,
  onBack,
  openMenuCardId,
  onTogglePaletteMenu,
  onClosePaletteMenu,
  onRequestDeletePalette,
  isMenuDisabled,
  paletteErrors,
  onPaletteInteraction,
  onAddToCollectionSuccess,
  onOpenPalette,
}: CollectionDetailViewProps) {
  const paletteIds = new Set(collection.paletteIds);
  const collectionPalettes = palettes.filter((palette) => paletteIds.has(palette._id));
  const paletteCountLabel =
    collectionPalettes.length === 1 ? "1 palette" : `${collectionPalettes.length} palettes`;

  return (
    <div className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-8 max-w-[1600px] mx-auto w-full">
      <div className="px-4 md:px-8">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-medium text-black/50 hover:text-black/80 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Collections
        </button>

        <h2 className="font-display font-bold text-4xl md:text-5xl text-black/90">
          {collection.name}
        </h2>
        <p className="text-sm text-black/50 mt-2">{paletteCountLabel}</p>
      </div>

      {collectionPalettes.length === 0 ? (
        <EmptyState
          heading="No palettes here yet"
          subtext="Create a palette and add it to this collection."
          variant="section"
        />
      ) : (
        <section className="px-4 md:px-8 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 h-auto">
            {collectionPalettes.map((palette) => (
              <div key={palette._id} className="h-[280px]">
                <PaletteCard
                  palette={palette}
                  cardId={`collection-${collection._id}-${palette._id}`}
                  openMenuCardId={openMenuCardId}
                  onTogglePaletteMenu={onTogglePaletteMenu}
                  onClosePaletteMenu={onClosePaletteMenu}
                  onRequestDeletePalette={onRequestDeletePalette}
                  isMenuDisabled={isMenuDisabled}
                  errorMessage={paletteErrors[palette._id]}
                  onPaletteInteraction={onPaletteInteraction}
                  onAddToCollectionSuccess={onAddToCollectionSuccess}
                  onOpenPalette={onOpenPalette}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
