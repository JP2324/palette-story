"use client";

import React, { useState } from 'react';
import CollectionCard from './CollectionCard';
import NewCollectionDialog from './NewCollectionDialog';
import type { SerializedCollection, SerializedPalette } from './types';

interface CollectionsRowProps {
  collections: SerializedCollection[];
  palettes: SerializedPalette[];
  onCollectionClick: (collection: SerializedCollection) => void;
  onRefetch?: () => void;
  openMenuCollectionId: string | null;
  onToggleCollectionMenu: (collectionId: string) => void;
  onCloseCollectionMenu: (collectionId: string) => void;
  onRequestDeleteCollection: (collectionId: string) => void;
  onRequestEmptyCollection: (collectionId: string) => void;
  isCollectionMenuDisabled: boolean;
}

export default function CollectionsRow({
  collections,
  palettes,
  onCollectionClick,
  onRefetch,
  openMenuCollectionId,
  onToggleCollectionMenu,
  onCloseCollectionMenu,
  onRequestDeleteCollection,
  onRequestEmptyCollection,
  isCollectionMenuDisabled,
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
          <div className="px-4 md:px-8 py-16 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 mb-6 text-[#EAE5D9]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="w-full h-full">
                <rect x="3" y="3" width="18" height="18" rx="4" />
                <line x1="9" y1="3" x2="9" y2="21" />
                <line x1="3" y1="9" x2="21" y2="9" />
              </svg>
            </div>

            <h3 className="font-display font-medium text-xl md:text-2xl text-black/90 mb-2">
              No collections yet
            </h3>

            <p className="text-black/50 text-sm md:text-base mb-8 max-w-sm">
              Group your palettes into named collections.
            </p>

            <button
              type="button"
              onClick={() => setIsDialogOpen(true)}
              className="bg-[#111111] text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-black/80 transition-colors"
            >
              Create your first collection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {collections.map((collection) => (
              <div key={collection._id}>
                <CollectionCard
                  collection={collection}
                  onClick={() => onCollectionClick(collection)}
                  isMenuOpen={openMenuCollectionId === collection._id}
                  onToggleMenu={onToggleCollectionMenu}
                  onCloseMenu={onCloseCollectionMenu}
                  onRequestDelete={onRequestDeleteCollection}
                  onRequestEmpty={onRequestEmptyCollection}
                  isMenuDisabled={isCollectionMenuDisabled}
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
