"use client";

import React from 'react';
import { motion } from 'motion/react';

interface ExploreCardProps {
  palette: any;
}

function CommunityPaletteCard({ palette }: ExploreCardProps) {
  const getOriginColor = (origin: string) => {
    switch (origin) {
      case 'Photo': return { bg: '#A5B4C7', text: '#2C3A4D' }; // slate blue
      case 'Music': return { bg: '#E6B95C', text: '#5C4716' }; // ochre/amber
      case 'Fragrance': return { bg: '#E2B6B3', text: '#5C3835' }; // dusty rose/pink
      case 'Moment': return { bg: '#B0C4B1', text: '#3E503F' }; // muted green/sage
      default: return { bg: '#EAE5D9', text: '#4A463B' }; // warm sand fallback
    }
  };

  const originStyles = getOriginColor(palette.origin);

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="bg-white border border-black/5 rounded-2xl overflow-hidden flex flex-col h-full"
    >
      {/* Color Strip */}
      <div className="flex w-full h-20">
        {palette.colors.map((color: string, index: number) => (
          <div key={index} style={{ backgroundColor: color, flex: 1 }} />
        ))}
      </div>

      {/* Info Area */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-3 gap-2">
          <h3 className="font-display font-medium text-lg text-black/90 leading-tight">
            {palette.name}
          </h3>
          <span 
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap"
            style={{ backgroundColor: originStyles.bg, color: originStyles.text }}
          >
            {palette.origin}
          </span>
        </div>
        
        <p className="font-serif italic text-sm text-black/60 line-clamp-2 mb-4">
          "{palette.narrativeExcerpt}"
        </p>

        <div className="flex items-center justify-between mt-auto mb-4">
          <span className="text-xs font-medium text-black/50">by {palette.author}</span>
          <span className="text-xs font-medium text-[#E6B95C]">↺ {palette.remixCount}</span>
        </div>

        <button className="w-full bg-transparent border border-black/10 text-black/80 text-xs font-bold uppercase tracking-widest py-2.5 rounded-full hover:bg-black/5 transition-colors">
          Write Your Story
        </button>
      </div>
    </motion.div>
  );
}

export default function ExploreView() {
  const communityPalettes = [
    {
      id: "c1",
      name: "Monsoon Season",
      colors: ["#4A6670", "#7E9B8A", "#C4B89A", "#8B9E6E"],
      origin: "Fragrance",
      narrativeExcerpt: "The smell of wet earth before the rain arrives.",
      author: "Priya M.",
      remixCount: 8
    },
    {
      id: "c2",
      name: "After the Concert",
      colors: ["#1A1A2E", "#2C2C4A", "#8B6B8B", "#C4A0C4"],
      origin: "Music",
      narrativeExcerpt: "Ears still ringing. The night feels softer somehow.",
      author: "Lena K.",
      remixCount: 23
    },
    {
      id: "c3",
      name: "First Coffee",
      colors: ["#8B6B4A", "#C4A882", "#F5E6D0", "#2C1A0E"],
      origin: "Moment",
      narrativeExcerpt: "Before the day asks anything of you.",
      author: "Marco T.",
      remixCount: 31
    },
    {
      id: "c4",
      name: "Bookshop Rain",
      colors: ["#4A3728", "#8B7355", "#C4B49A", "#6B8F71"],
      origin: "Fragrance",
      narrativeExcerpt: "Old paper and the sound of someone else's umbrella.",
      author: "Sana R.",
      remixCount: 17
    },
    {
      id: "c5",
      name: "Last Train",
      colors: ["#1A2C3D", "#2C4A5A", "#4A6B7A", "#8BB4C4"],
      origin: "Moment",
      narrativeExcerpt: "You made it. Barely. The doors close behind you.",
      author: "James W.",
      remixCount: 9
    },
    {
      id: "c6",
      name: "Grandmothers Kitchen",
      colors: ["#C4826A", "#D4A882", "#8B6B4A", "#F5D0A8"],
      origin: "Fragrance",
      narrativeExcerpt: "Some smells are not smells. They are time travel.",
      author: "Aiko N.",
      remixCount: 42
    }
  ];

  return (
    <div className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-12 max-w-[1600px] mx-auto w-full px-4 md:px-8">
      {/* Header */}
      <section>
        <h2 className="font-display font-bold text-4xl md:text-5xl text-black/90 mb-2">Explore</h2>
        <p className="text-black/50 text-sm md:text-base font-medium">One palette. Infinite stories. See what others are feeling.</p>
      </section>

      {/* Spotlight */}
      <section>
        <motion.div 
          whileHover={{ scale: 1.005 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="bg-[#EAE5D9] rounded-[2rem] p-6 md:p-10 lg:p-12 flex flex-col md:flex-row gap-8 justify-between items-center md:items-start border border-black/5"
        >
          <div className="flex-1 text-center md:text-left">
            <span className="inline-block text-[#E6B95C] text-[10px] font-bold uppercase tracking-widest mb-4">
              Today's Palette
            </span>
            <h3 className="font-display font-bold text-3xl md:text-4xl lg:text-5xl text-black/90 mb-4 leading-tight">
              The Long Way Home
            </h3>
            <p className="font-serif italic text-lg md:text-xl text-black/70 mb-6 font-medium">
              "The road you take when you're not ready to arrive."
            </p>
            <div className="flex items-center justify-center md:justify-start gap-4 text-sm font-medium">
              <span className="text-black/60">Moment</span>
              <span className="text-black/20">•</span>
              <span className="text-black/60">14 remixes</span>
            </div>
          </div>

          <div className="w-full max-w-[280px] md:w-[200px] shrink-0 h-[100px] rounded-2xl md:rounded-3xl overflow-hidden flex shadow-sm border border-black/5">
     	      <div className="flex-1 bg-[#6B7F5A]"></div>
            <div className="flex-1 bg-[#C4B89A]"></div>
            <div className="flex-1 bg-[#8B6B8B]"></div>
            <div className="flex-1 bg-[#4A6670]"></div>
            <div className="flex-1 bg-[#D4826A]"></div>
          </div>
        </motion.div>
      </section>

      {/* Community Grid */}
      <section>
        <div className="mb-6">
          <h2 className="font-display font-medium text-xl md:text-2xl text-black/90">
            Recent from the Community
          </h2>
          <p className="text-sm font-medium text-black/50 mt-1">
            What others are creating right now.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 h-auto">
          {communityPalettes.map((palette) => (
            <div key={palette.id} className="h-full">
              <CommunityPaletteCard palette={palette} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
