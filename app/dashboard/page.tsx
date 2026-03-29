"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Sidebar, { ActiveView } from '@/components/dashboard/Sidebar';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import RecentPalettes from '@/components/dashboard/RecentPalettes';
import PaletteGrid from '@/components/dashboard/PaletteGrid';
import CollectionsRow from '@/components/dashboard/CollectionsRow';
import ExploreView from '@/components/dashboard/ExploreView';
import EmptyState from '@/components/dashboard/EmptyState';
import { mockPalettes } from '@/lib/mock/palettes';

export default function DashboardPage() {
  const [activeView, setActiveView] = useState<ActiveView>("dashboard");
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // Fulfill exact window scrolling requirement plus the container scrolling for the CSS layout
    window.scrollTo({ top: 0, behavior: "smooth" });
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeView]);

  const renderContent = () => {
    // Global Empty State intercept
    if (mockPalettes.length === 0) {
      return (
        <div className="flex-1 h-full w-full flex items-center justify-center">
          <EmptyState heading="" subtext="" variant="hero" />
        </div>
      );
    }

    switch (activeView) {
      case "dashboard":
        return (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-12 md:gap-16 max-w-[1600px] mx-auto w-full"
          >
            <RecentPalettes />
            <PaletteGrid />
            <CollectionsRow />
          </motion.div>
        );

      case "library":
        return (
          <motion.div
            key="library"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-6 max-w-[1600px] mx-auto w-full"
          >
            <div className="px-4 md:px-8 mb-2">
              <h2 className="font-display font-bold text-4xl md:text-5xl text-black/90">Your Library</h2>
            </div>
            <PaletteGrid />
          </motion.div>
        );

      case "collections":
        return (
          <motion.div
            key="collections"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-6 max-w-[1600px] mx-auto w-full"
          >
            <div className="px-4 md:px-8 mb-2">
              <h2 className="font-display font-bold text-4xl md:text-5xl text-black/90">Collections</h2>
            </div>
            <CollectionsRow />
          </motion.div>
        );

      case "explore":
        return (
          <motion.div
            key="explore"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full"
          >
            <ExploreView />
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <div className="flex-1 flex flex-col md:ml-[220px] overflow-hidden w-full relative">
        <DashboardHeader />
        <main ref={mainRef} className="flex-1 overflow-y-auto w-full overflow-x-hidden">
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </main>
      </div>
    </>
  );
}
