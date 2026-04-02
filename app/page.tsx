"use client";

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Menu, X, ArrowRight, Sparkles, Camera, Music, Wind, Clock, Play, Download, Share2 } from 'lucide-react';
import { Show, UserButton, useUser } from '@clerk/nextjs';
import Link from 'next/link';

export default function Page() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useUser();

  return (
    <div className="min-h-screen font-sans text-[#111111] selection:bg-[#E6B95C] selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#F9F9F7]/80 backdrop-blur-md border-b border-black/5">
        <div className="flex items-center justify-between px-6 py-4 md:px-12">
          <div className="flex items-center gap-2 font-display font-bold text-xl tracking-tight">
            Palette Story
            <span className="w-2 h-2 rounded-full bg-[#E6B95C]"></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-black/60">
            <a href="#how-it-works" className="hover:text-black transition-colors">How It Works</a>
            <a href="#community" className="hover:text-black transition-colors">Community</a>
            <a href="#examples" className="hover:text-black transition-colors">Examples</a>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <Show when="signed-out">
              <Link href="/sign-in">
                <button className="bg-transparent border border-[#111111] text-[#111111] px-6 py-2.5 rounded-full text-sm font-medium hover:bg-black/5 transition-colors">
                  Log In
                </button>
              </Link>
              <Link href="/sign-up">
                <button className="bg-[#111111] text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-black/80 transition-colors">
                  Start for free
                </button>
              </Link>
            </Show>
            <Show when="signed-in">
              <span className="text-sm font-medium text-black/60">{user?.firstName}</span>
              <Link href="/dashboard">
                <button className="bg-transparent border border-[#111111] text-[#111111] px-6 py-2.5 rounded-full text-sm font-medium hover:bg-black/5 transition-colors">
                  Dashboard
                </button>
              </Link>
              <UserButton />
            </Show>
          </div>
          <button
            className="md:hidden p-2 -mr-2 text-black/80"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden px-6 pb-6 bg-[#F9F9F7] shadow-lg border-b border-black/5 absolute top-full left-0 right-0">
            <div className="flex flex-col gap-6 pt-2">
              <div className="flex flex-col gap-4 text-sm font-medium text-black/60">
                <a href="#how-it-works" className="hover:text-black transition-colors" onClick={() => setIsMobileMenuOpen(false)}>How It Works</a>
                <a href="#community" className="hover:text-black transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Community</a>
                <a href="#examples" className="hover:text-black transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Examples</a>
              </div>
              <div className="flex flex-col gap-3">
                <Show when="signed-out">
                  <Link href="/sign-in">
                    <button className="w-full bg-transparent border border-[#111111] text-[#111111] px-6 py-2.5 rounded-full text-sm font-medium hover:bg-black/5 transition-colors">
                      Log In
                    </button>
                  </Link>
                  <Link href="/sign-up">
                    <button className="w-full bg-[#111111] text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-black/80 transition-colors">
                      Start for free
                    </button>
                  </Link>
                </Show>
                <Show when="signed-in">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3 w-full py-2">
                      <span className="text-sm font-medium text-black/60">{user?.firstName}</span>
                      <UserButton />
                    </div>
                    <Link href="/dashboard">
                      <button
                        className="w-full bg-[#111111] text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-black/80 transition-colors"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Go to dashboard
                      </button>
                    </Link>
                  </div>
                </Show>
              </div>
            </div>
          </div>
        )}
      </nav>

      <main className="pt-32 pb-24 px-4 md:px-8 lg:px-12 max-w-[1600px] mx-auto">
        {/* Hero Section */}
        <section className="mb-24 lg:mb-32">
          <div className="max-w-6xl">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-5xl md:text-7xl lg:text-[7rem] leading-[0.95] tracking-tight font-bold mb-8"
            >
              Turn your colors
              <span className="inline-swatch w-16 h-10 md:w-24 md:h-16 mx-2 md:mx-4 rounded-full overflow-hidden inline-flex">
                <div className="bg-[#E6B95C]"></div>
                <div className="bg-[#E2B6B3]"></div>
                <div className="bg-[#A5B4C7]"></div>
              </span>
              into a story
              <span className="inline-swatch w-12 h-10 md:w-16 md:h-16 mx-2 md:mx-4 rounded-full overflow-hidden inline-flex bg-[#B0C4B1]">
                <Sparkles className="m-auto w-6 h-6 text-white" />
              </span>
              no one else could write.
            </motion.h1>

            <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between mt-12">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="max-w-md"
              >
                <p className="text-lg md:text-xl text-black/60 font-medium leading-relaxed mb-8">
                  Pick your colors. Capture what inspired them. Receive a narrative in three voices. Export a card worth sharing.
                </p>
                <button className="group flex items-center gap-3 bg-[#111111] text-white px-8 py-4 rounded-full text-lg font-medium hover:bg-black/80 transition-all">
                  Start your palette
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </motion.div>

              {/* Floating Hero Card Preview */}
              <motion.div
                initial={{ opacity: 0, rotate: 5, y: 40 }}
                animate={{ opacity: 1, rotate: -2, y: 0 }}
                transition={{ delay: 0.5, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className="hidden lg:block w-80 bg-white p-6 rounded-3xl shadow-2xl border border-black/5 transform rotate-[-2deg] hover:rotate-0 transition-transform duration-500"
              >
                <div className="flex gap-1 mb-6 h-12 rounded-xl overflow-hidden">
                  <div className="flex-1 bg-[#E6B95C]"></div>
                  <div className="flex-1 bg-[#E2B6B3]"></div>
                  <div className="flex-1 bg-[#A5B4C7]"></div>
                  <div className="flex-1 bg-[#B0C4B1]"></div>
                </div>
                <h3 className="font-display font-bold text-2xl mb-2">Late August.</h3>
                <p className="text-sm text-black/60 leading-relaxed font-serif italic">
                  "It's the last warm Sunday before everything changes. The light hits the kitchen floor at an angle it won't hit again until next year."
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* The Core Idea — Bento Grid Block */}
        <section className="mb-32">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 auto-rows-[minmax(180px,auto)]">

            {/* Row 1 */}
            {/* The Flip Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="bento-card col-span-1 md:col-span-7 md:row-span-2 bg-ochre rounded-[2rem] p-8 md:p-12 flex flex-col justify-center"
            >
              <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-black/90">
                Every tool goes mood → colors.<br />
                We go <span className="underline decoration-black/20 underline-offset-4">colors</span> → story.
              </h2>
            </motion.div>

            {/* Three-Voice Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="bento-card col-span-1 md:col-span-5 md:row-span-2 bg-[#F9F9F7] border border-black/5 rounded-[2rem] p-8 md:p-10 flex flex-col"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-display font-bold text-xl">Three Voices</h3>
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#E6B95C]"></div>
                  <div className="w-3 h-3 rounded-full bg-[#E2B6B3]"></div>
                  <div className="w-3 h-3 rounded-full bg-[#A5B4C7]"></div>
                </div>
              </div>
              <div className="space-y-6 flex-1 flex flex-col justify-center">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-black/40 mb-2 block">Cinematic</span>
                  <p className="text-base font-serif italic text-black/80">"The light hits the kitchen floor at an angle it won't hit again until next year."</p>
                </div>
                <div className="w-full h-px bg-black/5"></div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-black/40 mb-2 block">Sparse</span>
                  <p className="text-base font-serif italic text-black/80">"The Sunday after. Everything slightly off its shelf."</p>
                </div>
                <div className="w-full h-px bg-black/5"></div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-black/40 mb-2 block">Poetic</span>
                  <p className="text-base font-serif italic text-black/80">"The color of waiting. Of not quite yet. Of the word almost."</p>
                </div>
              </div>
            </motion.div>

            {/* Row 2 */}
            {/* Palette Naming Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="bento-card col-span-1 md:col-span-4 md:row-span-1 bg-dusty-rose rounded-[2rem] p-8 md:p-10 flex flex-col justify-center"
            >
              <p className="font-display text-2xl md:text-3xl font-bold text-black/90 leading-tight">
                Late August.<br />
                3AM Kitchen.<br />
                The Week Everything Changed.
              </p>
            </motion.div>

            {/* Card Export Preview */}
            <motion.div
              whileHover={{ y: -4 }}
              className="bento-card col-span-1 md:col-span-4 md:row-span-1 bg-slate-blue rounded-[2rem] p-8 flex flex-col relative overflow-hidden"
            >
              <span className="text-xs font-bold uppercase tracking-widest text-black/60 mb-6 relative z-10">Export Formats</span>
              <div className="flex-1 flex items-center justify-center gap-4 relative z-10">
                <div className="w-24 h-32 bg-white rounded-lg shadow-sm p-2 flex flex-col">
                  <div className="flex gap-0.5 h-6 rounded overflow-hidden mb-2">
                    <div className="flex-1 bg-[#E6B95C]"></div><div className="flex-1 bg-[#E2B6B3]"></div>
                  </div>
                  <div className="h-1.5 w-12 bg-black/10 rounded mb-1"></div>
                  <div className="h-1 w-full bg-black/5 rounded mb-0.5"></div>
                  <div className="h-1 w-4/5 bg-black/5 rounded"></div>
                </div>
                <div className="w-24 h-32 bg-white rounded-lg shadow-sm p-2 flex flex-col">
                  <div className="flex flex-col gap-0.5 w-6 h-full rounded overflow-hidden float-left mr-2">
                    <div className="flex-1 bg-[#A5B4C7]"></div><div className="flex-1 bg-[#B0C4B1]"></div>
                  </div>
                  <div className="h-1.5 w-10 bg-black/10 rounded mb-1.5 mt-0.5"></div>
                  <div className="h-1 w-full bg-black/5 rounded mb-0.5"></div>
                  <div className="h-1 w-full bg-black/5 rounded mb-0.5"></div>
                </div>
              </div>
            </motion.div>

            {/* Stat Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="bento-card col-span-1 md:col-span-4 md:row-span-1 bg-soft-purple rounded-[2rem] p-8 flex flex-col justify-center items-center text-center"
            >
              <h3 className="font-display text-3xl md:text-4xl font-bold leading-tight text-black/90">
                Same colors.<br />Infinite stories.
              </h3>
            </motion.div>

            {/* Row 3 */}
            {/* Sensory Origin Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="bento-card col-span-1 md:col-span-5 md:row-span-1 bg-muted-green rounded-[2rem] p-8 flex flex-col justify-center"
            >
              <div className="grid grid-cols-2 gap-y-8 gap-x-4 lg:flex lg:justify-between items-center w-full px-2 md:px-0 lg:px-6">
                <div className="flex flex-col items-center gap-3">
                  <Camera className="w-7 h-7 text-black/70" />
                  <span className="text-xs font-bold uppercase tracking-widest text-black/60">Photo</span>
                </div>
                <div className="flex flex-col items-center gap-3">
                  <Music className="w-7 h-7 text-black/70" />
                  <span className="text-xs font-bold uppercase tracking-widest text-black/60">Music</span>
                </div>
                <div className="flex flex-col items-center gap-3">
                  <Wind className="w-7 h-7 text-black/70" />
                  <span className="text-xs font-bold uppercase tracking-widest text-black/60">Fragrance</span>
                </div>
                <div className="flex flex-col items-center gap-3">
                  <Clock className="w-7 h-7 text-black/70" />
                  <span className="text-xs font-bold uppercase tracking-widest text-black/60">Moment</span>
                </div>
              </div>
            </motion.div>

            {/* Hook Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="bento-card col-span-1 md:col-span-7 md:row-span-1 bg-ink rounded-[2rem] p-8 md:p-12 flex flex-col justify-center"
            >
              <h3 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold leading-tight text-white/90">
                Your palette. Your narrative. Nobody else's.
              </h3>
            </motion.div>

          </div>
        </section>

        {/* How It Works — 4 Step Flow */}
        <section id="how-it-works" className="mb-32">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {[
              { num: '01', title: 'Build your palette', desc: 'Pick 3 to 6 colors. Sequence matters. The first color opens the story. The last one resolves it.' },
              { num: '02', title: 'Capture the origin', desc: "A photo. A song. A fragrance. A felt moment. It's provenance, not input. The AI never sees it. You do." },
              { num: '03', title: 'Receive three narratives', desc: 'Cinematic, Sparse, Poetic. Edit the one that\'s almost right. The final words are yours.' },
              { num: '04', title: 'Export your card', desc: 'Two layout formats. Designed for Instagram, Pinterest, mood boards, client briefs, novel outlines.' }
            ].map((step, i) => (
              <div key={i} className="flex flex-col">
                <span className="font-display text-5xl md:text-6xl font-bold text-black/10 mb-4">{step.num}</span>
                <h4 className="font-display font-bold text-xl mb-3">{step.title}</h4>
                <p className="text-black/60 font-medium leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Three-Voice Showcase — Full Width */}
        <section className="mb-32 bg-white rounded-[3rem] p-8 md:p-16 lg:p-24 shadow-sm border border-black/5">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-8">The Drive Home.</h2>
            <div className="flex h-24 md:h-32 rounded-2xl overflow-hidden shadow-inner">
              <div className="flex-1 bg-[#2A3439]"></div>
              <div className="flex-1 bg-[#4A5D4E]"></div>
              <div className="flex-1 bg-[#8A9BA8]"></div>
              <div className="flex-1 bg-[#D9B8B5]"></div>
              <div className="flex-1 bg-[#E8B059]"></div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <div className="bg-[#F9F9F7] p-8 rounded-3xl">
              <span className="inline-block px-3 py-1 bg-black text-white text-xs font-bold uppercase tracking-widest rounded-full mb-6">Cinematic</span>
              <p className="font-serif text-xl md:text-2xl leading-relaxed italic text-black/80">
                "It's the last warm Sunday before everything changes. The light hits the kitchen floor at an angle it won't hit again until next year."
              </p>
            </div>
            <div className="bg-[#F9F9F7] p-8 rounded-3xl">
              <span className="inline-block px-3 py-1 bg-black text-white text-xs font-bold uppercase tracking-widest rounded-full mb-6">Sparse</span>
              <p className="font-serif text-xl md:text-2xl leading-relaxed italic text-black/80">
                "The Sunday after. Everything slightly off its shelf."
              </p>
            </div>
            <div className="bg-[#F9F9F7] p-8 rounded-3xl">
              <span className="inline-block px-3 py-1 bg-black text-white text-xs font-bold uppercase tracking-widest rounded-full mb-6">Poetic</span>
              <p className="font-serif text-xl md:text-2xl leading-relaxed italic text-black/80">
                "The color of waiting. Of not quite yet. Of the word almost."
              </p>
            </div>
          </div>
        </section>

        {/* Sensory Origin Section */}
        <section className="mb-32">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-[1.5vw] xl:gap-6">

            <div className="bento-card bg-slate-blue rounded-[2rem] p-10 md:p-[10%] xl:p-10 flex flex-col h-[400px]">
              <div className="flex justify-between items-start">
                <h3 className="font-display font-bold text-2xl md:text-sm lg:text-xl xl:text-2xl leading-none">Photo</h3>
                <Camera className="w-6 h-6 md:w-4 md:h-4 lg:w-5 lg:h-5 xl:w-6 xl:h-6 opacity-50" />
              </div>
              <div className="bg-white/20 backdrop-blur-md p-4 md:p-[8%] xl:p-4 rounded-2xl flex gap-4 md:gap-2 lg:gap-3 xl:gap-4 items-center m-auto w-fit max-w-[100%]">
                <div className="w-16 h-16 md:w-8 md:h-8 lg:w-12 lg:h-12 xl:w-16 xl:h-16 bg-black/20 rounded-lg overflow-hidden flex-shrink-0">
                  <img src="https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&q=80&w=200" alt="Mountain landscape" className="w-full h-full object-cover mix-blend-overlay" referrerPolicy="no-referrer" />
                </div>
                <p className="text-sm md:text-[9px] lg:text-[11px] xl:text-sm font-medium text-black/80 leading-snug">Source: 35mm film scan, Alps, 2018.</p>
              </div>
              <p className="text-sm md:text-[8px] lg:text-[10px] xl:text-sm font-bold uppercase tracking-widest opacity-60 leading-tight lg:leading-tight xl:leading-normal">Different origin. Different card. Same emotional precision.</p>
            </div>

            <div className="bento-card bg-ochre rounded-[2rem] p-10 md:p-[10%] xl:p-10 flex flex-col h-[400px]">
              <div className="flex justify-between items-start">
                <h3 className="font-display font-bold text-2xl md:text-sm lg:text-xl xl:text-2xl leading-none">Music</h3>
                <Music className="w-6 h-6 md:w-4 md:h-4 lg:w-5 lg:h-5 xl:w-6 xl:h-6 opacity-50" />
              </div>
              <div className="bg-white/20 backdrop-blur-md p-4 md:p-[8%] xl:p-4 rounded-2xl flex gap-4 md:gap-2 lg:gap-3 xl:gap-4 items-center m-auto w-fit max-w-[100%]">
                <div className="w-16 h-16 md:w-8 md:h-8 lg:w-12 lg:h-12 xl:w-16 xl:h-16 bg-black/20 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                  <Play className="w-6 h-6 md:w-3 md:h-3 lg:w-4 lg:h-4 xl:w-6 xl:h-6 text-white ml-1" />
                </div>
                <div>
                  <p className="text-sm md:text-[9.5px] lg:text-xs xl:text-sm font-bold text-black/90 leading-tight">Track 04</p>
                  <p className="text-xs md:text-[8px] lg:text-[10px] xl:text-xs font-medium text-black/60 leading-tight">Ambient Works</p>
                </div>
              </div>
              <p className="text-sm md:text-[8px] lg:text-[10px] xl:text-sm font-bold uppercase tracking-widest opacity-60 leading-tight lg:leading-tight xl:leading-normal">Different origin. Different card. Same emotional precision.</p>
            </div>

            <div className="bento-card bg-dusty-rose rounded-[2rem] p-10 md:p-[10%] xl:p-10 flex flex-col h-[400px]">
              <div className="flex justify-between items-start mb-auto">
                <h3 className="font-display font-bold text-2xl md:text-sm lg:text-xl xl:text-2xl leading-none">Fragrance</h3>
                <Wind className="w-6 h-6 md:w-4 md:h-4 lg:w-5 lg:h-5 xl:w-6 xl:h-6 opacity-50" />
              </div>
              <div className="mb-6 md:mb-4 lg:mb-5 xl:mb-6">
                <p className="font-serif text-2xl md:text-xs lg:text-lg xl:text-2xl italic text-black/80 leading-relaxed md:leading-snug lg:leading-snug xl:leading-relaxed">
                  "petrichor. my grandmother's kitchen in monsoon season."
                </p>
              </div>
              <p className="text-sm md:text-[8px] lg:text-[10px] xl:text-sm font-bold uppercase tracking-widest opacity-60 mt-auto leading-tight lg:leading-tight xl:leading-normal">Different origin. Different card. Same emotional precision.</p>
            </div>

            <div className="bento-card bg-muted-green rounded-[2rem] p-10 md:p-[10%] xl:p-10 flex flex-col h-[400px]">
              <div className="flex justify-between items-start mb-auto">
                <h3 className="font-display font-bold text-2xl md:text-sm lg:text-xl xl:text-2xl leading-none">Moment</h3>
                <Clock className="w-6 h-6 md:w-4 md:h-4 lg:w-5 lg:h-5 xl:w-6 xl:h-6 opacity-50" />
              </div>
              <div className="mb-6 md:mb-4 lg:mb-5 xl:mb-6">
                <p className="font-serif text-2xl md:text-xs lg:text-lg xl:text-2xl italic text-black/80 leading-relaxed md:leading-snug lg:leading-snug xl:leading-relaxed">
                  "The two minutes before a flight boards and you've already said goodbye."
                </p>
              </div>
              <p className="text-sm md:text-[8px] lg:text-[10px] xl:text-sm font-bold uppercase tracking-widest opacity-60 mt-auto leading-tight lg:leading-tight xl:leading-normal">Different origin. Different card. Same emotional precision.</p>
            </div>

          </div>
        </section>

        {/* Community Teaser */}
        <section id="community" className="mb-32">
          <div className="bg-warm-sand rounded-[3rem] p-8 md:p-16 lg:p-24 flex flex-col lg:flex-row items-center gap-8 md:gap-16">
            <div className="flex-1">
              <h2 className="font-display text-4xl md:text-5xl font-bold leading-tight mb-6">
                Same palette.<br />Four people.<br />Four completely different stories.
              </h2>
              <p className="text-xl text-black/60 font-medium mb-8">
                The community board is where one color becomes a conversation.
              </p>
              <button className="flex items-center gap-2 font-bold hover:opacity-70 transition-opacity">
                Explore the board <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full lg:flex-1 shrink-0 relative h-[340px] md:h-[460px] lg:h-[400px] max-w-md mx-auto">
              {/* Stacked Cards Simulation */}
              <div className="absolute inset-0 flex items-center justify-center">
                {[0, 1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ rotate: (i - 1.5) * 8, y: i * 10 }}
                    whileHover={i === 3 ? { rotate: (i - 1.5) * 12, y: i * 10 - 20, zIndex: 10 } : undefined}
                    className="absolute w-48 h-60 md:w-56 md:h-72 lg:w-64 lg:h-80 bg-white rounded-2xl shadow-xl border border-black/5 p-4 md:p-5 lg:p-6 flex flex-col transition-all duration-300"
                    style={{ zIndex: i }}
                  >
                    <div className="flex gap-1 h-6 md:h-8 lg:h-10 rounded-lg overflow-hidden mb-3 lg:mb-4">
                      <div className="flex-1 bg-[#E6B95C]"></div>
                      <div className="flex-1 bg-[#E2B6B3]"></div>
                      <div className="flex-1 bg-[#A5B4C7]"></div>
                    </div>
                    <div className="flex items-center gap-2 lg:gap-3 mb-3 lg:mb-4">
                      <div className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 rounded-full bg-black/10 flex items-center justify-center text-[10px] lg:text-xs font-bold">U{i + 1}</div>
                      <div className="h-1.5 lg:h-2 w-12 md:w-16 lg:w-20 bg-black/10 rounded"></div>
                    </div>
                    <div className="space-y-1.5 lg:space-y-2 flex-1">
                      <div className="h-1.5 lg:h-2 w-full bg-black/5 rounded"></div>
                      <div className="h-1.5 lg:h-2 w-full bg-black/5 rounded"></div>
                      <div className="h-1.5 lg:h-2 w-4/5 bg-black/5 rounded"></div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Who It's For */}
        <section className="mb-32 overflow-visible md:overflow-hidden">
          <div className="flex flex-wrap justify-center gap-4 py-8 md:pt-0 md:pb-8">
            {['Brand Designers', 'Writers & Novelists', 'UI/UX Designers', 'Music Producers', 'Perfumers'].map((role, i) => (
              <div key={i} className="flex-shrink-0 bg-white border border-black/10 px-6 py-4 rounded-2xl font-bold text-black/80 whitespace-nowrap">
                {role}
              </div>
            ))}
            <div className="w-full block md:hidden"></div>
            <div className="flex-shrink-0 bg-ochre px-8 py-4 rounded-2xl font-display font-bold text-xl text-black whitespace-normal md:whitespace-nowrap text-center shadow-md transform -rotate-1 max-w-full">
              Anyone who has felt a color before they understood it.
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-ink text-[#F9F9F7] rounded-[3rem] p-12 md:p-24 text-center flex flex-col items-center justify-center min-h-[60vh]">
          <h2 className="font-display text-6xl md:text-8xl lg:text-[8rem] font-bold leading-[0.9] tracking-tight mb-12">
            Start with a color.<br />
            <span className="text-white/50">End with a story.</span>
          </h2>
          <button className="bg-white text-black px-10 py-5 rounded-full text-xl font-bold hover:scale-105 transition-transform duration-300 shadow-[0_0_40px_rgba(255,255,255,0.2)]">
            Create your first palette
          </button>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-black/10 px-6 py-12 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2 font-display font-bold text-lg">
          Palette Story
          <span className="w-1.5 h-1.5 rounded-full bg-[#E6B95C]"></span>
        </div>
        <p className="text-sm font-medium text-black/50 text-center md:text-left">
          Built for people who feel colors before they name them.
        </p>
        <div className="flex gap-6 text-sm font-bold text-black/60">
          <a href="#" className="hover:text-black transition-colors">Twitter</a>
          <a href="#" className="hover:text-black transition-colors">Instagram</a>
          <a href="#" className="hover:text-black transition-colors">Contact</a>
        </div>
      </footer>
    </div>
  );
}
