"use client";

import React from 'react';
import CollectionCard, { SerializedCollection } from './CollectionCard';
import { SerializedPalette } from './PaletteCard';

interface CollectionsRowProps {
  collections: SerializedCollection[];
  palettes: SerializedPalette[];
}

export default function CollectionsRow({ collections, palettes }: CollectionsRowProps) {
  if (collections.length === 0) return null;

  const getPaletteCount = (collectionId: string) => {
    return palettes.filter((p) => p.collectionId === collectionId).length;
  };

  return (
    <section id="collections" className="px-4 md:px-8 pt-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display font-medium text-xl md:text-2xl text-black/90">
          Collections
        </h2>
        <button className="text-sm font-medium text-black/50 hover:text-black transition-colors cursor-pointer">
          + New Collection
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {collections.map((collection) => (
          <div key={collection._id}>
            <CollectionCard collection={collection} paletteCount={getPaletteCount(collection._id)} />
          </div>
        ))}
      </div>
    </section>
  );
}
