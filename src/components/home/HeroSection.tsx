import React, { useState } from 'react';
import { ArrowDown, Check } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const [activePlatform, setActivePlatform] = useState<'tiktok' | 'shopify' | 'stripe'>('tiktok');
  const [badgeChecked, setBadgeChecked] = useState(true);

  const platformData = {
    tiktok: {
      name: 'TikTok Shop',
      rate: '6.0% + $0.30',
      tag: 'Referral Fee',
      notes: 'Standard 2026 rate'
    },
    shopify: {
      name: 'Shopify Payments',
      rate: '2.9% + $0.30',
      tag: 'Online Card',
      notes: 'Basic Shopify plan'
    },
    stripe: {
      name: 'Stripe Gateway',
      rate: '2.9% + $0.30',
      tag: 'Interchange',
      notes: 'Standard US card'
    }
  };

  const currentPlatform = platformData[activePlatform];

  const handleScrollToCatalog = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const catalogElement = document.getElementById('suites-catalog');
    if (catalogElement) {
      catalogElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="w-full min-h-[82vh] lg:min-h-[88vh] bg-hero-dots border-b border-slate-200/80 relative flex flex-col justify-center items-center py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden select-none">
      
      {/* Soft Vignette Mask for Clean Edge Fade */}
      <div className="absolute inset-0 bg-radial-at-c from-transparent via-transparent to-slate-100/50 pointer-events-none" />

      {/* ========================================================================= */}
      {/* 4 CORNER INTERACTIVE FLOATING CARDS (ChronoTask Style)                   */}
      {/* ========================================================================= */}

      {/* 1. TOP-LEFT: Pinned Yellow Sticky Note + Floating 3D Checkmark Pill */}
      <div className="hidden lg:block absolute top-8 left-4 xl:left-12 2xl:left-24 z-10 animate-hero-float-1">
        <div className="relative">
          {/* Underneath Angled Paper Layer for Visual Depth */}
          <div className="absolute inset-0 w-64 h-56 bg-white/70 rounded-2xl border border-slate-200/50 shadow-sm -rotate-6 translate-x-2 translate-y-3 pointer-events-none" />
          
          {/* Yellow Sticky Note */}
          <div className="relative w-64 bg-[#fef9c3] border border-amber-200/90 rounded-2xl shadow-xl p-5 -rotate-2 hover:rotate-0 hover:scale-105 transition-all duration-300 cursor-pointer group">
            {/* 3D Red Pushpin */}
            <div className="relative w-4 h-5 mx-auto -mt-2 mb-3.5 flex flex-col items-center">
              <div className="w-4 h-4 rounded-full bg-rose-500 shadow-md border-2 border-rose-300 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-white/70" />
              </div>
              <div className="w-0.5 h-1.5 bg-slate-400 rounded-b-full shadow-sm" />
            </div>

            {/* Note Memo Content */}
            <p className="text-xs sm:text-[13px] font-medium text-amber-950/85 leading-relaxed tracking-tight font-sans">
              Take notes to calculate crucial margins, break-even ROAS, and platform take-rates with ease.
            </p>
            <div className="mt-3.5 pt-2.5 border-t border-amber-300/50 flex items-center justify-between text-[10px] font-bold text-amber-900/60 uppercase font-mono tracking-wider">
              <span>Rule 01</span>
              <span>Margin First</span>
            </div>
          </div>

          {/* Floating 3D Checkmark Pill Badge */}
          <div
            onClick={() => setBadgeChecked(!badgeChecked)}
            title="Click to toggle status"
            className="absolute -bottom-5 -left-4 z-20 animate-hero-badge cursor-pointer"
          >
            <div className="w-15 h-15 bg-white rounded-2xl shadow-[0_12px_24px_-4px_rgba(15,23,42,0.18)] border border-slate-100 flex items-center justify-center p-2 hover:scale-110 active:scale-95 transition-transform">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm transition-colors ${badgeChecked ? 'bg-[#2563eb]' : 'bg-slate-400'}`}>
                <Check className="w-5 h-5 stroke-[3]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. TOP-RIGHT: Fee Schedules Folder + Floating 3D Clock Badge */}
      <div className="hidden lg:block absolute top-8 right-4 xl:right-12 2xl:right-24 z-10 animate-hero-float-2">
        <div className="relative">
          {/* Underneath Angled Card Layer */}
          <div className="absolute inset-0 w-72 h-56 bg-white/70 rounded-2xl border border-slate-200/50 shadow-sm rotate-3 translate-x-2 translate-y-3 pointer-events-none" />

          {/* Folder Card */}
          <div className="relative w-72">
            {/* Top-Right Folder Tab */}
            <div className="flex justify-end pr-4">
              <span className="bg-slate-100 border-t border-x border-slate-200/80 text-[10px] font-bold text-slate-500 px-3 py-1 rounded-t-lg">
                Reminders
              </span>
            </div>

            {/* Folder Body */}
            <div className="bg-white rounded-2xl rounded-tr-none border border-slate-200/90 shadow-xl p-4 sm:p-5 hover:scale-105 transition-all duration-300 cursor-pointer">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900">Fee Schedules</span>
                <span className="text-[10px] font-medium text-slate-400">2026 Audit</span>
              </div>

              {/* Platform Switcher Pills */}
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100/80 rounded-lg mb-3">
                {(['tiktok', 'shopify', 'stripe'] as const).map((plat) => {
                  const labels = { tiktok: 'TikTok', shopify: 'Shopify', stripe: 'Stripe' };
                  const active = activePlatform === plat;
                  return (
                    <button
                      key={plat}
                      type="button"
                      onClick={() => setActivePlatform(plat)}
                      className={`py-1 text-center text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {labels[plat]}
                    </button>
                  );
                })}
              </div>

              {/* Schedule Details */}
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100 mb-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700">{currentPlatform.name}</span>
                  <span className="font-mono font-bold text-blue-600">{currentPlatform.rate}</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{currentPlatform.notes}</div>
              </div>

              {/* Time Indicator Pill */}
              <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-600 bg-blue-50/70 border border-blue-200/60 rounded-lg px-2.5 py-1">
                <span className="text-blue-500">⏱</span>
                <span>Audit Verified 13:00 - 13:45</span>
              </div>
            </div>
          </div>

          {/* Floating 3D Clock Badge */}
          <div className="absolute -top-4 -left-5 z-20 animate-hero-badge">
            <div className="w-15 h-15 bg-white rounded-2xl shadow-[0_12px_24px_-4px_rgba(15,23,42,0.18)] border border-slate-100 flex items-center justify-center p-2 hover:scale-110 transition-transform">
              {/* 3D Clock SVG */}
              <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Watch Crown Button */}
                <rect x="18" y="2" width="4" height="3" rx="1" fill="#475569" />
                <rect x="26" y="5" width="3" height="3" rx="1" transform="rotate(45 26 5)" fill="#94a3b8" />
                {/* Watch Outer Ring with Bevel */}
                <circle cx="20" cy="22" r="15" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.5" />
                {/* Tick Marks */}
                <circle cx="20" cy="10" r="1" fill="#94a3b8" />
                <circle cx="20" cy="34" r="1" fill="#94a3b8" />
                <circle cx="8" cy="22" r="1" fill="#94a3b8" />
                <circle cx="32" cy="22" r="1" fill="#94a3b8" />
                {/* Hour Hand */}
                <line x1="20" y1="22" x2="20" y2="15" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
                {/* Minute Hand */}
                <line x1="20" y1="22" x2="26" y2="22" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
                {/* Red Second Hand */}
                <line x1="20" y1="22" x2="16" y2="28" stroke="#ef4444" strokeWidth="1.2" strokeLinecap="round" />
                <circle cx="20" cy="22" r="1.5" fill="#ef4444" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM-LEFT: Live Ad Performance / Campaign Progress Card */}
      <div className="hidden lg:block absolute bottom-8 left-4 xl:left-12 2xl:left-24 z-10 animate-hero-float-3">
        <div className="w-72">
          {/* Top-Left Folder Tab */}
          <div className="flex justify-start pl-4">
            <span className="bg-slate-100 border-t border-x border-slate-200/80 text-[10px] font-bold text-slate-500 px-3 py-1 rounded-t-lg">
              Today's targets
            </span>
          </div>

          {/* Folder Body */}
          <div className="bg-white rounded-2xl rounded-tl-none border border-slate-200/90 shadow-xl p-4 sm:p-5 hover:scale-105 transition-all duration-300 cursor-pointer">
            {/* Task Row 1: TikTok In-Feed */}
            <div className="mb-3.5 pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center space-x-2">
                  <span className="w-4 h-4 rounded-md bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">
                    TT
                  </span>
                  <span className="text-xs font-bold text-slate-800">TikTok Shop In-Feed</span>
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-500">3.8x</span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                <span>Break-even 1.8x</span>
                <span className="text-slate-600 font-semibold">60% Margin</span>
              </div>
              {/* Progress Bar (60%) */}
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-sky-500 rounded-full w-[60%]" />
              </div>
            </div>

            {/* Task Row 2: Meta Advantage+ */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center space-x-2">
                  <span className="w-4 h-4 rounded-md bg-emerald-500 text-white text-[9px] font-black flex items-center justify-center">
                    M
                  </span>
                  <span className="text-xs font-bold text-slate-800">Meta Advantage+</span>
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-500">4.2x</span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                <span>Break-even 2.1x</span>
                <span className="text-emerald-600 font-semibold">112% Goal</span>
              </div>
              {/* Progress Bar (112% scaled) */}
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full w-[95%]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM-RIGHT: Platform Integrations / Supported Platforms Card */}
      <div className="hidden lg:block absolute bottom-8 right-4 xl:right-12 2xl:right-24 z-10 animate-hero-float-4">
        <div className="w-72">
          {/* Top-Left Folder Tab */}
          <div className="flex justify-start pl-4">
            <span className="bg-slate-100 border-t border-x border-slate-200/80 text-[10px] font-bold text-slate-500 px-3 py-1 rounded-t-lg">
              10+ Platforms
            </span>
          </div>

          {/* Folder Body */}
          <div className="bg-white rounded-2xl rounded-tl-none border border-slate-200/90 shadow-xl p-4 sm:p-5 hover:scale-105 transition-all duration-300 cursor-pointer">
            <div className="text-xs font-bold text-slate-800 mb-3.5">
              Audited Gateways
            </div>

            {/* 3D Platform Squircle Badges in a Row */}
            <div className="flex items-center justify-between gap-2.5">
              
              {/* TikTok Shop 3D Squircle */}
              <div className="flex-1 aspect-square bg-slate-900 rounded-2xl shadow-md border border-slate-800 flex items-center justify-center hover:scale-110 transition-transform p-2 group/icon">
                <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.49 6.3 6.3 0 0 0 1.95-4.57V8.5a8.28 8.28 0 0 0 4.82 1.55v-3.36a4.85 4.85 0 0 1-1-.001Z" />
                </svg>
              </div>

              {/* Shopify 3D Squircle */}
              <div className="flex-1 aspect-square bg-gradient-to-br from-[#95bf47] to-[#7fa834] rounded-2xl shadow-md border border-lime-400/40 flex items-center justify-center hover:scale-110 transition-transform p-2 group/icon">
                <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.8 6.2c-.1-.4-.4-.6-.8-.6h-3.1C15.6 3.4 13.9 2 12 2s-3.6 1.4-3.9 3.6H5c-.4 0-.7.2-.8.6l-2 14c-.1.4.1.9.5 1.1 1.7 1 3.5 1.7 5.3 2.1 1.6.4 3.3.6 5 .6 1.7 0 3.4-.2 5-.6 1.8-.4 3.6-1.1 5.3-2.1.4-.2.6-.7.5-1.1l-2-14zM12 3.8c1 0 1.9.8 2.1 1.8H9.9c.2-1 1.1-1.8 2.1-1.8zm-1.8 12.3c-.6-.2-1-.6-1-1.2 0-.8.7-1.3 1.7-1.4.8-.1 1.7.1 2.4.5l.5-1.5c-.8-.4-1.8-.6-2.9-.5-2.1.2-3.4 1.4-3.4 3.1 0 1.5 1 2.4 2.5 2.8.9.2 1.2.5 1.2.9 0 .8-.8 1.3-1.8 1.4-.9.1-1.9-.2-2.8-.7l-.5 1.6c.9.5 2.1.8 3.3.7 2.2-.2 3.6-1.4 3.6-3.2 0-1.6-1.1-2.4-2.8-2.9z" />
                </svg>
              </div>

              {/* Stripe 3D Squircle */}
              <div className="flex-1 aspect-square bg-gradient-to-br from-[#635bff] to-[#4f46e5] rounded-2xl shadow-md border border-indigo-400/40 flex items-center justify-center hover:scale-110 transition-transform p-2 group/icon">
                <span className="text-white font-black text-2xl tracking-tighter select-none">
                  S
                </span>
              </div>

            </div>

            <div className="text-[10px] text-slate-400 font-medium text-center mt-3">
              Pre-configured 2026 fee schedules
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CENTER HERO STACK (Main Typography + App Icon + CTA)                     */}
      {/* ========================================================================= */}
      <div className="relative z-20 flex flex-col items-center text-center max-w-3xl mx-auto my-auto">
        
        {/* Floating 3D Tactile App Icon (ChronoTask Style) */}
        <div className="mb-7 sm:mb-8 group cursor-pointer">
          <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-[22px] bg-white border border-slate-200/80 shadow-[0_20px_35px_-8px_rgba(15,23,42,0.18),0_4px_12px_-2px_rgba(15,23,42,0.08)] p-4 flex items-center justify-center group-hover:scale-105 group-hover:-translate-y-1 transition-all duration-300">
            {/* 4 Tactile Dots in 2x2 Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Top-Left Vibrant Cyan/Blue Dot with 3D Specular Highlight */}
              <div className="w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full bg-gradient-to-br from-[#00a6fb] to-[#0284c7] shadow-sm relative overflow-hidden">
                <div className="absolute top-0.5 left-1 w-1.5 h-1.5 bg-white/60 rounded-full" />
              </div>
              {/* Top-Right Slate Dot */}
              <div className="w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full bg-slate-900 shadow-xs" />
              {/* Bottom-Left Slate Dot */}
              <div className="w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full bg-slate-900 shadow-xs" />
              {/* Bottom-Right Slate Dot */}
              <div className="w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full bg-slate-900 shadow-xs" />
            </div>
          </div>
        </div>

        {/* Two-Tone Editorial Headline (ChronoTask Style) */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[68px] font-black text-slate-950 tracking-tight leading-[1.08] font-sans">
          Calculate, audit, and scale
          <span className="text-slate-400 font-bold block mt-1 tracking-tight">
            all in one place
          </span>
        </h1>

        {/* Clean Subtitle */}
        <p className="text-slate-600 text-sm sm:text-base md:text-lg max-w-xl mx-auto mt-5 sm:mt-6 font-normal leading-relaxed">
          Deterministic break-even ROAS, marketplace fee schedules, and unit economics for modern digital merchants.
        </p>

        {/* Primary CTA Button: "Show All Tools ↓" */}
        <div className="mt-8 sm:mt-9">
          <a
            href="#suites-catalog"
            onClick={handleScrollToCatalog}
            className="inline-flex items-center justify-center space-x-2.5 px-8 py-3.5 sm:px-9 sm:py-4 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold text-sm sm:text-base rounded-xl sm:rounded-2xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer group"
          >
            <span>Show All Tools</span>
            <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
          </a>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* MOBILE INTERACTIVE PREVIEW CARDS (Visible on lg:hidden)                   */}
      {/* ========================================================================= */}
      <div className="w-full max-w-md mx-auto mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden relative z-10 px-2">
        {/* Mobile Sticky Note */}
        <div className="bg-[#fef9c3] border border-amber-200/90 rounded-2xl shadow-md p-4 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-amber-900/70 uppercase font-mono">Unit Economics</span>
            <span className="w-2 h-2 rounded-full bg-rose-500" />
          </div>
          <p className="text-xs font-medium text-amber-950/90 leading-relaxed">
            Audit break-even ROAS & gateway take-rates before scaling budget.
          </p>
        </div>

        {/* Mobile ROAS Benchmark Card */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-md p-4 text-left">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-slate-800">TikTok Shop In-Feed</span>
            <span className="text-xs font-bold text-blue-600 font-mono">3.8x ROAS</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="h-full bg-sky-500 rounded-full w-[78%]" />
          </div>
          <div className="text-[10px] text-slate-400 mt-1.5">Break-even target: 1.8x</div>
        </div>
      </div>

    </section>
  );
};
