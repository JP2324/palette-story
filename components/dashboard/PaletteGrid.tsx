"use client";

import React from 'react';
import PaletteCard from './PaletteCard';
import CreatePaletteButton from './CreatePaletteButton';
import { ActiveView } from './Sidebar';
import EmptyState from './EmptyState';
import type { SerializedPalette } from './types';

interface PaletteGridProps {
  palettes: SerializedPalette[];
  setActiveView: (view: ActiveView) => void;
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

export default function PaletteGrid({
  palettes,
  setActiveView,
  openMenuCardId,
  onTogglePaletteMenu,
  onClosePaletteMenu,
  onRequestDeletePalette,
  isMenuDisabled,
  paletteErrors,
  onPaletteInteraction,
  onAddToCollectionSuccess,
  onOpenPalette,
}: PaletteGridProps) {
  if (palettes.length === 0) {
    return (
      <section id="library" className="px-4 md:px-8 pt-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-medium text-xl md:text-2xl text-black/90">
            Your Library
          </h2>
          <CreatePaletteButton onClick={() => setActiveView("create")} />
        </div>

        <EmptyState
          heading="Your library is empty"
          subtext="Every palette you create lives here."
          variant="section"
        />
      </section>
    );
  }

  return (
    <section id="library" className="px-4 md:px-8 pt-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display font-medium text-xl md:text-2xl text-black/90">
          Your Library
        </h2>
        <CreatePaletteButton onClick={() => setActiveView("create")} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 h-auto">
        {palettes.map((palette) => (
          <div key={palette._id} className="h-[280px]">
            <PaletteCard
              palette={palette}
              cardId={`grid-${palette._id}`}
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
  );
}
