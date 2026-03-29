"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { House, BookOpen, FolderOpen, Compass, Plus, Settings } from 'lucide-react';

export type ActiveView = "dashboard" | "library" | "collections" | "explore";

interface SidebarProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
}

export default function Sidebar({ activeView, setActiveView }: SidebarProps) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-[220px] fixed top-0 bottom-0 left-0 bg-[#F4F4F2] border-r border-[#EAE5D9] pt-6 pb-6 px-4 z-40">
        <Link href="/" className="flex items-center gap-2 font-display font-bold text-lg tracking-tight mb-10 px-2">
          Palette Story
          <span className="w-1.5 h-1.5 rounded-full bg-[#E6B95C]"></span>
        </Link>

        {/* MENU Section */}
        <div className="flex flex-col gap-1 mb-6">
          <span className="text-[10px] uppercase font-bold tracking-widest text-black/40 px-2 mb-2">Menu</span>

          <motion.button 
            onClick={() => setActiveView("dashboard")}
            whileHover={activeView !== "dashboard" ? { x: 3 } : {}}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left ${activeView === "dashboard" ? 'bg-black/10 text-black' : 'text-black/60 hover:text-black hover:bg-black/5'}`}
          >
            <House className="w-5 h-5 shrink-0" />
            Dashboard
          </motion.button>

          <motion.button 
            onClick={() => setActiveView("library")}
            whileHover={activeView !== "library" ? { x: 3 } : {}}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left ${activeView === "library" ? 'bg-black/10 text-black' : 'text-black/60 hover:text-black hover:bg-black/5'}`}
          >
            <BookOpen className="w-5 h-5 shrink-0" />
            Library
          </motion.button>

          <motion.button 
            onClick={() => setActiveView("collections")}
            whileHover={activeView !== "collections" ? { x: 3 } : {}}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left ${activeView === "collections" ? 'bg-black/10 text-black' : 'text-black/60 hover:text-black hover:bg-black/5'}`}
          >
            <FolderOpen className="w-5 h-5 shrink-0" />
            Collections
          </motion.button>
        </div>

        {/* DISCOVER Section */}
        <div className="flex flex-col gap-1 flex-1">
          <span className="text-[10px] uppercase font-bold tracking-widest text-black/40 px-2 mb-2">Discover</span>

          <motion.button 
            onClick={() => setActiveView("explore")}
            whileHover={activeView !== "explore" ? { x: 3 } : {}}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left ${activeView === "explore" ? 'bg-black/10 text-black' : 'text-black/60 hover:text-black hover:bg-black/5'}`}
          >
            <div className="relative shrink-0 flex items-center justify-center">
              <Compass className="w-5 h-5" />
              <div className="absolute -top-0.5 -right-0.5 w-[7px] h-[7px] bg-[#E6B95C] rounded-full border border-[#F4F4F2]"></div>
            </div>
            Explore
          </motion.button>

          <div className="mt-4 pt-4 border-t border-black/5">
            <Link href="/palette/new" passHref>
              <motion.button 
                whileHover={{ scale: 1.02 }}
                className="w-full flex items-center justify-center gap-2 bg-[#111111] text-white px-4 py-2.5 rounded-full text-sm font-medium hover:bg-black/80 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Make a Palette
              </motion.button>
            </Link>
          </div>
        </div>

        <div className="mt-auto pt-4">
          <motion.div whileHover={{ x: 3 }}>
            <Link href="/settings" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full text-left text-black/60 hover:text-black">
              <Settings className="w-5 h-5 shrink-0" />
              Settings
            </Link>
          </motion.div>
        </div>
      </aside>

      {/* Mobile Tab Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#F9F9F7]/90 backdrop-blur-md border-t border-[#EAE5D9] flex items-center justify-around py-2 pb-6 px-4 z-50">
        <button 
          onClick={() => setActiveView("dashboard")}
          className={`p-3 rounded-xl flex items-center justify-center ${activeView === "dashboard" ? 'bg-black/10 text-black' : 'text-black/50'}`}
        >
          <House className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setActiveView("library")}
          className={`p-3 rounded-xl flex items-center justify-center ${activeView === "library" ? 'bg-black/10 text-black' : 'text-black/50'}`}
        >
          <BookOpen className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setActiveView("collections")}
          className={`p-3 rounded-xl flex items-center justify-center ${activeView === "collections" ? 'bg-black/10 text-black' : 'text-black/50'}`}
        >
          <FolderOpen className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setActiveView("explore")}
          className={`p-3 rounded-xl flex items-center justify-center relative ${activeView === "explore" ? 'bg-black/10 text-black' : 'text-black/50'}`}
        >
          <Compass className="w-6 h-6" />
          <div className="absolute top-[8px] right-[8px] w-[7px] h-[7px] bg-[#E6B95C] rounded-full border border-white/50"></div>
        </button>
      </div>
    </>
  );
}
