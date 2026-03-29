"use client";

import React from 'react';
import { motion } from 'motion/react';

export type SerializedCollection = {
  _id: string;
  name: string;
  previewColors: string[];
  createdAt: string;
  updatedAt: string;
}

interface CollectionCardProps {
  collection: SerializedCollection;
  paletteCount: number;
}

export default function CollectionCard({ collection, paletteCount }: CollectionCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="bg-white border border-black/5 rounded-2xl p-5 flex flex-col justify-center cursor-pointer h-full"
    >
      <h3 className="font-display font-bold text-lg text-black/90 mb-1 leading-tight">
        {collection.name}
      </h3>
      <p className="text-xs font-medium text-black/50 mb-4">
        {paletteCount} palettes
      </p>
      <div className="flex gap-1">
        {collection.previewColors.slice(0, 3).map((color, idx) => (
          <div 
            key={idx} 
            className="w-5 h-5 rounded-full border border-black/10" 
            style={{ backgroundColor: color }}
          />
        ))}
        {collection.previewColors.length > 3 && (
          <div className="w-5 h-5 rounded-full bg-black/5 border border-black/10 flex items-center justify-center text-[8px] font-bold text-black/50">
            +
          </div>
        )}
      </div>
    </motion.div>
  );
}
