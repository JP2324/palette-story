"use client";

import React, { useState } from 'react';
import CollectionCard from './CollectionCard';
import NewCollectionDialog from './NewCollectionDialog';
import EmptyState from './EmptyState';
import type { SerializedCollection, SerializedPalette } from './types';

interface CollectionsRowProps {
  collections: SerializedCollection[];
  palettes: SerializedPalette[];
  onCollectionClick: (collection: SerializedCollection) => void;
  onRefetch?: () => void;
}

export default function CollectionsRow({
  collections,
  palettes,
  onCollectionClick,
  onRefetch,
}: CollectionsRowProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleDialogSuccess = () => {
    setIsDialogOpen(false);
    onRefetch?.();
  };

  return (
    <>
      <section id="collections" className="px-4 md:px-8 pt-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-medium text-xl md:text-2xl text-black/90">
            Collections
          </h2>
          <button
            onClick={() => setIsDialogOpen(true)}
            className="text-sm font-medium text-black/50 hover:text-black transition-colors cursor-pointer"
          >
            + New Collection
          </button>
        </div>

        {collections.length === 0 ? (
          <EmptyState
            heading="No collections yet"
            subtext="Group your palettes into named collections."
            variant="section"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {collections.map((collection) => (
              <div key={collection._id}>
                <CollectionCard
                  collection={collection}
                  onClick={() => onCollectionClick(collection)}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {isDialogOpen && (
        <NewCollectionDialog
          palettes={palettes}
          onClose={() => setIsDialogOpen(false)}
          onSuccess={handleDialogSuccess}
        />
      )}
    </>
  );
}
