"use client";

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LogOut } from 'lucide-react';
import { useClerk, useUser } from '@clerk/nextjs';

export default function DashboardHeader() {
  const [greeting, setGreeting] = useState("Good morning");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { signOut } = useClerk();
  const { user } = useUser();
  const firstName = user?.firstName?.trim() || "there";
  const fullName = user?.fullName?.trim();
  const email = user?.primaryEmailAddress?.emailAddress?.trim();
  const avatarInitial = (
    user?.firstName?.trim()?.charAt(0) ||
    fullName?.charAt(0) ||
    email?.charAt(0) ||
    "U"
  ).toUpperCase();

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      setGreeting("Good morning");
    } else if (hour >= 12 && hour < 18) {
      setGreeting("Good afternoon");
    } else {
      setGreeting("Good evening");
    }
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const handleMouseDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [isMenuOpen]);

  return (
    <header className="sticky top-0 z-30 bg-[#F9F9F7]/80 backdrop-blur-md border-b border-black/5 pt-6 pb-4 md:pt-8 md:pb-6 px-4 md:px-8 flex justify-between items-center">
      <div>
        <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight text-black/90">
          {greeting}, {firstName}
        </h1>
        <p className="text-sm text-black/50 mt-1">What color are you feeling today?</p>
      </div>

      <div ref={menuRef} className="relative flex-shrink-0">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          aria-label="Open account menu"
          onClick={() => setIsMenuOpen((currentValue) => !currentValue)}
          className="flex items-center justify-center w-10 h-10 md:w-12 md:h-12 bg-[#111111] rounded-full text-white font-medium text-lg shadow-sm transition-colors hover:bg-black/80"
        >
          {avatarInitial}
        </button>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="absolute right-0 top-full mt-3 w-[240px] md:w-[260px] rounded-2xl border border-white/10 bg-[#111111] p-2 shadow-sm"
            >
              {(fullName || email) && (
                <>
                  <div className="px-3 py-2.5">
                    {fullName && (
                      <p className="text-sm md:text-[15px] font-medium text-white/90">
                        {fullName}
                      </p>
                    )}
                    {email && (
                      <p className="mt-1 text-xs text-white/50 break-all">
                        {email}
                      </p>
                    )}
                  </div>
                  <div className="mx-2 h-px bg-white/10" />
                </>
              )}

              <button
                type="button"
                onClick={async () => {
                  setIsMenuOpen(false);
                  await signOut({ redirectUrl: '/' });
                }}
                className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
