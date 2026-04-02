"use client";

import React from 'react';
import { motion } from 'motion/react';

interface CreatePaletteButtonProps {
  onClick: () => void;
}

export default function CreatePaletteButton({ onClick }: CreatePaletteButtonProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      className="bg-[#111111] text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-black/80 transition-colors"
    >
      + New Palette
    </motion.button>
  );
}
