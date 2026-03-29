"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';

interface EmptyStateProps {
  heading: string;
  subtext: string;
  variant?: "section" | "hero";
}

export default function EmptyState({ heading, subtext, variant = "section" }: EmptyStateProps) {
  if (variant === "hero") {
    return (
      <div className="h-full min-h-[70vh] flex flex-col items-center justify-center text-center px-4 md:px-8 w-full">
        <div className="relative w-48 h-32 mb-10 mx-auto flex items-center justify-center">
          <motion.svg 
            viewBox="0 0 160 120" 
            className="w-full h-full overflow-visible"
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.1 } }
            }}
          >
            {[
              { fill: '#C8A951', rot: -10, x: 20, y: 10 },
              { fill: '#7E9B8A', rot: 0, x: 50, y: 15 },
              { fill: '#D4826A', rot: 15, x: 80, y: 5 },
            ].map((swatch, i) => (
              <motion.g
                key={i}
                variants={{
                  hidden: { opacity: 0, y: 8 },
                  visible: { opacity: 1, y: 0 }
                }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <rect 
                  x={swatch.x} 
                  y={swatch.y} 
                  width="48" 
                  height="80" 
                  rx="8" 
                  fill={swatch.fill} 
                  transform={`rotate(${swatch.rot} ${swatch.x + 24} ${swatch.y + 40})`} 
                  style={{ mixBlendMode: 'multiply' }}
                  className="shadow-sm border border-black/5"
                />
              </motion.g>
            ))}
          </motion.svg>
        </div>

        <h2 className="font-display font-bold text-4xl md:text-5xl lg:text-6xl text-black/90 mb-4 leading-tight">
          Your first palette is waiting.
        </h2>
        
        <p className="text-black/50 text-base md:text-lg font-medium mb-10 max-w-lg mx-auto">
          Pick your colors. Capture what inspired them. The story writes itself.
        </p>
        
        <Link href="/palette/new" passHref>
          <motion.button
            whileHover={{ scale: 1.02 }}
            className="bg-[#111111] text-white px-8 py-4 rounded-full text-base font-bold hover:bg-black/80 transition-colors shadow-lg"
          >
            + Make Your First Palette
          </motion.button>
        </Link>
      </div>
    );
  }

  return (
    <div className="px-4 md:px-8 py-16 flex flex-col items-center justify-center text-center">
      <div className="w-24 h-24 mb-6 text-[#EAE5D9]">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="w-full h-full">
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <line x1="9" y1="3" x2="9" y2="21" />
          <line x1="3" y1="9" x2="21" y2="9" />
        </svg>
      </div>
      
      <h3 className="font-display font-medium text-xl md:text-2xl text-black/90 mb-2">
        {heading}
      </h3>
      
      <p className="text-black/50 text-sm md:text-base mb-8 max-w-sm">
        {subtext}
      </p>
      
      <Link href="/palette/new" passHref>
        <motion.button
          whileHover={{ scale: 1.02 }}
          className="bg-[#111111] text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-black/80 transition-colors"
        >
          Make your first palette
        </motion.button>
      </Link>
    </div>
  );
}
