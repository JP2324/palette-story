"use client";

import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';

export default function DashboardHeader() {
  const [greeting, setGreeting] = useState("Good morning");
  const { user } = useUser();
  const firstName = user?.firstName?.trim() || "there";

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

  return (
    <header className="sticky top-0 z-30 bg-[#F9F9F7]/80 backdrop-blur-md border-b border-black/5 pt-6 pb-4 md:pt-8 md:pb-6 px-4 md:px-8 flex justify-between items-center">
      <div>
        <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight text-black/90">
          {greeting}, {firstName}
        </h1>
        <p className="text-sm text-black/50 mt-1">What color are you feeling today?</p>
      </div>
      <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 md:w-12 md:h-12 bg-[#111111] rounded-full text-white font-medium text-lg shadow-sm">
        J
      </div>
    </header>
  );
}
