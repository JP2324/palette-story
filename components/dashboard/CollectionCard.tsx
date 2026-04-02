"use client";

import React from 'react';
import { motion } from 'motion/react';
import type { SerializedCollection } from './types';

interface CollectionCardProps {
  collection: SerializedCollection;
  onClick: () => void;
}

export default function CollectionCard({ collection, onClick }: CollectionCardProps) {
  const paletteCount = collection.paletteIds.length;
  const subtitle = paletteCount === 0
    ? "No palettes yet"
    : `${paletteCount} palette${paletteCount === 1 ? "" : "s"}`;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="bg-white border border-black/5 rounded-2xl p-5 flex flex-col justify-center cursor-pointer h-full text-left w-full"
    >
      <h3 className="font-display font-medium text-lg text-black/90 mb-1 leading-tight">
        {collection.name}
      </h3>
      <p className="text-xs font-medium text-black/50 mb-4">
        {subtitle}
      </p>
      <div className="flex gap-1">
        {collection.previewColors.slice(0, 3).map((color, idx) => (
          <div
            key={idx}
            className="w-5 h-5 rounded-full border border-black/10"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </motion.button>
  );
}
