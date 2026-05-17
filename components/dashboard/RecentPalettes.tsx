"use client";

import React from 'react';
import PaletteCard from './PaletteCard';
import EmptyState from './EmptyState';
import type { SerializedPalette } from './types';

interface RecentPalettesProps {
  palettes: SerializedPalette[];
  onSeeAll: () => void;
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

export default function RecentPalettes({
  palettes,
  onSeeAll,
  openMenuCardId,
  onTogglePaletteMenu,
  onClosePaletteMenu,
  onRequestDeletePalette,
  isMenuDisabled,
  paletteErrors,
  onPaletteInteraction,
  onAddToCollectionSuccess,
  onOpenPalette,
}: RecentPalettesProps) {
  // Sort by createdAt descending and take top 3
  const recentPalettes = [...palettes]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  if (recentPalettes.length === 0) {
    return (
      <section>
        <div className="flex items-center justify-between mb-6 px-4 md:px-8">
          <h2 className="font-display font-medium text-xl md:text-2xl text-black/90">
            Recent Palettes
          </h2>
        </div>
        <EmptyState
          heading="No recent palettes"
          subtext="Your most recently created palettes will appear here."
          variant="section"
        />
      </section>
    );
  }

  return (
    <section>
      <div className="flex items-center justify-between mb-6 px-4 md:px-8">
        <h2 className="font-display font-medium text-xl md:text-2xl text-black/90">
          Recent Palettes
        </h2>
        <button
          type="button"
          onClick={onSeeAll}
          className="text-sm font-medium text-black/50 hover:text-black transition-colors cursor-pointer"
        >
          See all →
        </button>
      </div>

      {/* Horizontally scrollable strip */}
      <div className="flex overflow-x-auto hide-scrollbar gap-4 md:gap-6 px-4 md:px-8 pb-8 snap-x">
        {recentPalettes.map((palette) => (
          <div key={palette._id} className="w-[240px] md:w-[280px] shrink-0 snap-start h-[260px]">
            <PaletteCard
              palette={palette}
              cardId={`recent-${palette._id}`}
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
