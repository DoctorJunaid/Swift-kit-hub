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
      tag: 'Standard Card',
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
    <section className="w-full min-h-[calc(100vh-64px)] bg-hero-dots border-b border-slate-200/80 relative flex flex-col justify-center items-center py-10 lg:py-14 px-4 sm:px-6 lg:px-8 overflow-hidden select-none">
      
      {/* Soft Vignette Mask for Clean Edge Fade */}
      <div className="absolute inset-0 bg-radial-at-c from-transparent via-transparent to-slate-100/50 pointer-events-none" />

      {/* ========================================================================= */}
      {/* 4 CORNER INTERACTIVE FLOATING CARDS                                       */}
      {/* ========================================================================= */}

      {/* 1. TOP-LEFT: Pinned Yellow Sticky Note + Floating 3D Checkmark Pill */}
      <div className="hidden lg:block absolute top-8 lg:top-10 xl:top-12 left-4 xl:left-8 2xl:left-14 z-10 animate-hero-float-1">
        <div className="relative">
          {/* Underneath Angled Paper Layer Matching Sticky Note Dimensions */}
          <div className="absolute inset-0 bg-white/80 rounded-2xl border border-slate-200/60 shadow-sm rotate-2 translate-x-1.5 translate-y-1.5 pointer-events-none" />
          
          {/* Yellow Sticky Note with Balanced Proportions & Zero Text Overflow */}
          <div className="relative w-64 bg-gradient-to-b from-[#fef08a] via-[#fef9c3] to-[#fef08a] border border-amber-300/80 rounded-2xl shadow-[0_16px_32px_-8px_rgba(217,119,6,0.22),0_4px_12px_rgba(0,0,0,0.04)] p-5 -rotate-1 hover:rotate-0 hover:scale-105 transition-all duration-300 cursor-pointer group">
            {/* 3D Red Pushpin with Ground Shadow */}
            <div className="relative w-5 h-6 mx-auto -mt-2 mb-2 flex flex-col items-center">
              <div className="w-4 h-4 rounded-full bg-rose-500 shadow-md border-2 border-rose-200 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-white/80" />
              </div>
              <div className="w-0.5 h-1.5 bg-slate-500 rounded-b shadow-xs" />
              <div className="w-2 h-0.5 bg-amber-900/20 rounded-full blur-[0.5px]" />
            </div>

            {/* Note Memo Content */}
            <p className="text-xs sm:text-[12.5px] font-medium text-amber-950/85 leading-relaxed tracking-tight font-sans">
              Pin your go-to calculators and tools across all 10 suites — from profit models to converters, zero server storage needed.
            </p>
            <div className="mt-3.5 pt-2.5 border-t border-amber-300/60 flex items-center justify-between text-[10px] font-bold text-amber-900/70 uppercase font-mono tracking-wider">
              <span>10 Suites</span>
              <span>100% Client-Side</span>
            </div>
          </div>

          {/* Floating 3D Checkmark Pill Badge */}
          <div
            onClick={() => setBadgeChecked(!badgeChecked)}
            title="Click to toggle status"
            className="absolute -bottom-3 -left-3 z-20 animate-hero-badge cursor-pointer"
          >
            <div className="w-12 h-12 bg-white rounded-2xl shadow-[0_12px_24px_-4px_rgba(15,23,42,0.18)] border border-slate-100 flex items-center justify-center p-2 hover:scale-110 active:scale-95 transition-transform">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-sm transition-colors ${badgeChecked ? 'bg-[#2563eb]' : 'bg-slate-400'}`}>
                <Check className="w-4.5 h-4.5 stroke-[3]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. TOP-RIGHT: 3D-Styled Fee Schedules Folder (Unhighlighted & Clean) */}
      <div className="hidden lg:block absolute top-8 lg:top-10 xl:top-12 right-4 xl:right-8 2xl:right-14 z-10 animate-hero-float-2">
        <div className="relative [transform:perspective(1200px)_rotateY(-6deg)_rotateX(4deg)_rotate(2deg)] hover:[transform:perspective(1200px)_rotateY(0deg)_rotateX(0deg)_rotate(0deg)] hover:scale-105 transition-all duration-300">
          
          {/* Underneath Layer 1 Matching Dimensions */}
          <div className="absolute inset-0 bg-slate-200/60 rounded-3xl -rotate-2 translate-x-2 translate-y-2 blur-[0.5px] pointer-events-none" />
          
          {/* Underneath Layer 2 Matching Dimensions */}
          <div className="absolute inset-0 bg-white/80 rounded-3xl rotate-1 translate-x-1 translate-y-1 shadow-md border border-slate-200/60 pointer-events-none" />

          {/* Main 3D Folder Card */}
          <div className="relative w-64">
            {/* Top-Right 3D Folder Tab */}
            <div className="flex justify-end pr-4">
              <span className="bg-gradient-to-b from-white to-slate-100 border-t border-x border-slate-200 text-[10px] font-bold text-slate-600 px-3 py-1 rounded-t-xl shadow-xs">
                Reminders
              </span>
            </div>

            {/* 3D Folder Body */}
            <div className="bg-gradient-to-b from-white via-white to-slate-50/90 rounded-3xl rounded-tr-none border border-white/80 ring-1 ring-slate-900/10 shadow-[0_20px_45px_-12px_rgba(15,23,42,0.22),0_4px_12px_rgba(0,0,0,0.04)] p-4 sm:p-4.5 cursor-pointer">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-slate-900 tracking-tight">Fee Schedules</span>
                <span className="text-[10px] font-medium text-slate-400 font-mono">Platform Rates</span>
              </div>

              {/* 3D Tactile Platform Switcher Pills */}
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100/90 rounded-xl mb-2.5 shadow-inner border border-slate-200/60">
                {(['tiktok', 'shopify', 'stripe'] as const).map((plat) => {
                  const labels = { tiktok: 'TikTok', shopify: 'Shopify', stripe: 'Stripe' };
                  const active = activePlatform === plat;
                  return (
                    <button
                      key={plat}
                      type="button"
                      onClick={() => setActivePlatform(plat)}
                      className={`py-1 text-center text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {labels[plat]}
                    </button>
                  );
                })}
              </div>

              {/* Schedule Details Card */}
              <div className="bg-slate-50/90 rounded-xl p-2.5 border border-slate-200/70 mb-2 shadow-xs">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-800">{currentPlatform.name}</span>
                  <span className="font-mono font-bold text-blue-600">{currentPlatform.rate}</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{currentPlatform.notes}</div>
              </div>

              {/* Clean Subtle Status Footer (Noisy Highlighted Badge Removed) */}
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium pt-1 px-0.5">
                <span>Documented platform take-rates</span>
                <span className="text-slate-900 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1B1B1B] animate-pulse" /> Live
                </span>
              </div>
            </div>
          </div>

          {/* Floating 3D Clock Badge */}
          <div className="absolute -top-4 -left-4 z-20 animate-hero-badge">
            <div className="w-12 h-12 bg-white rounded-2xl shadow-[0_16px_32px_-6px_rgba(15,23,42,0.22)] border border-slate-100 flex items-center justify-center p-1.5 hover:scale-110 transition-transform">
              <svg className="w-8 h-8" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="18" y="2" width="4" height="3" rx="1" fill="#475569" />
                <rect x="26" y="5" width="3" height="3" rx="1" transform="rotate(45 26 5)" fill="#94a3b8" />
                <circle cx="20" cy="22" r="15" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.5" />
                <circle cx="20" cy="10" r="1" fill="#94a3b8" />
                <circle cx="20" cy="34" r="1" fill="#94a3b8" />
                <circle cx="8" cy="22" r="1" fill="#94a3b8" />
                <circle cx="32" cy="22" r="1" fill="#94a3b8" />
                <line x1="20" y1="22" x2="20" y2="15" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
                <line x1="20" y1="22" x2="26" y2="22" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
                <line x1="20" y1="22" x2="16" y2="28" stroke="#ef4444" strokeWidth="1.2" strokeLinecap="round" />
                <circle cx="20" cy="22" r="1.5" fill="#ef4444" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM-LEFT: Live Ad Performance with Real Company Logos */}
      <div className="hidden lg:block absolute bottom-8 lg:bottom-10 xl:bottom-12 left-4 xl:left-8 2xl:left-14 z-10 animate-hero-float-3">
        <div className="w-68">
          {/* Top-Left Folder Tab */}
          <div className="flex justify-start pl-4">
            <span className="bg-slate-100 border-t border-x border-slate-200/80 text-[10px] font-bold text-slate-500 px-3 py-1 rounded-t-lg">
              Today's targets
            </span>
          </div>

          {/* Folder Body */}
          <div className="bg-white rounded-2xl rounded-tl-none border border-slate-200/90 shadow-xl p-4 sm:p-4.5 hover:scale-105 transition-all duration-300 cursor-pointer">
            
            {/* Task Row 1: Real TikTok Logo */}
            <div className="mb-3 pb-2.5 border-b border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4 shrink-0 text-slate-900" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3-.002.6.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.49 6.3 6.3 0 0 0 1.95-4.57V8.5a8.28 8.28 0 0 0 4.82 1.55v-3.36a4.85 4.85 0 0 1-1-.001Z" />
                  </svg>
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

            {/* Task Row 2: Real Meta Official Logo */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#0081FB">
                    <path d="M16.5 4C14.28 4 12.83 5.43 12 6.5C11.17 5.43 9.72 4 7.5 4C3.89 4 1 7.13 1 11.23C1 16.03 5.17 20 9.24 20C11.17 20 12.78 18.91 13.9 17.58L16.2 14.73C17.06 13.66 17.84 12.88 18.73 12.88C19.89 12.88 20.78 13.78 20.78 15C20.78 16.22 19.89 17.12 18.73 17.12C18.17 17.12 17.65 16.91 17.25 16.55L15.82 18.13C16.6 18.84 17.61 19.25 18.73 19.25C21.16 19.25 23 17.34 23 15C23 12.66 21.16 10.75 18.73 10.75C17.02 10.75 15.65 11.83 14.62 13.08L12.38 15.8C11.5 16.89 10.5 17.88 9.24 17.88C6.39 17.88 3.12 14.86 3.12 11.23C3.12 8.35 5.14 6.13 7.5 6.13C9.07 6.13 10.3 7.16 11.05 8.38L12.68 11.02L14.31 8.38C15.06 7.16 16.29 6.13 17.86 6.13C18.88 6.13 19.82 6.55 20.5 7.23L21.92 5.65C20.84 4.6 19.37 4 17.86 4H16.5Z" />
                  </svg>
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

      {/* 4. BOTTOM-RIGHT: Platform Integrations with Pure Transparent SVG Logos */}
      <div className="hidden lg:block absolute bottom-8 lg:bottom-10 xl:bottom-12 right-4 xl:right-8 2xl:right-14 z-10 animate-hero-float-4">
        <div className="w-68">
          {/* Top-Left Folder Tab */}
          <div className="flex justify-start pl-4">
            <span className="bg-slate-100 border-t border-x border-slate-200/80 text-[10px] font-bold text-slate-500 px-3 py-1 rounded-t-lg">
              10+ Platforms
            </span>
          </div>

          {/* Folder Body */}
          <div className="bg-white rounded-2xl rounded-tl-none border border-slate-200/90 shadow-xl p-4 sm:p-4.5 hover:scale-105 transition-all duration-300 cursor-pointer">
            <div className="text-xs font-bold text-slate-800 mb-3">
              Audited Gateways
            </div>

            {/* Pure Transparent SVG Logos (No solid background boxes) */}
            <div className="flex items-center justify-around py-1.5 px-2">
              
              {/* TikTok Pure Transparent SVG */}
              <div className="hover:scale-125 transition-transform duration-200 cursor-pointer" title="TikTok Shop">
                <svg className="w-8 h-8 drop-shadow-sm text-slate-900" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3-.002.6.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.49 6.3 6.3 0 0 0 1.95-4.57V8.5a8.28 8.28 0 0 0 4.82 1.55v-3.36a4.85 4.85 0 0 1-1-.001Z" />
                </svg>
              </div>

              {/* Shopify Pure Transparent SVG */}
              <div className="hover:scale-125 transition-transform duration-200 cursor-pointer" title="Shopify">
                <svg className="w-9 h-9 drop-shadow-sm" viewBox="0 0 109 124" fill="none">
                  <path d="M73.5 14.2C73.3 14.2 73.1 14.3 72.9 14.5L62.7 24.3L86.8 30L73.5 14.2Z" fill="#5E8E3E" />
                  <path d="M62.7 24.3L53.9 15.9C53.3 15.3 52.4 15.1 51.6 15.4C50.8 15.7 50.2 16.4 50.2 17.3L48.2 40.5L62.7 24.3Z" fill="#95BF47" />
                  <path d="M96.7 32.3C96.4 31.7 95.8 31.3 95.1 31.3L86.8 30L62.7 24.3L48.2 40.5L16.2 50.4C15.2 50.7 14.6 51.7 14.7 52.7L22.8 114.7C22.9 115.6 23.6 116.3 24.5 116.3C27.5 116.7 39.5 118.5 54.5 118.5C69.5 118.5 81.5 116.7 84.5 116.3C85.4 116.3 86.1 115.6 86.2 114.7L97.2 33.7C97.3 33.2 97.1 32.7 96.7 32.3ZM70.4 75.3C68.9 76.5 66.8 77.2 64.3 77.5C59.9 78 57.3 75.6 57.3 72.8C57.3 67.8 69.2 65.6 69.2 55.4C69.2 48.9 64.6 44.7 57.8 44.7C52.6 44.7 48.2 46.8 45.4 49.3L47.7 55.2C49.9 53.2 53.3 51.8 56.6 51.8C59.8 51.8 61.8 53.4 61.8 55.8C61.8 60.4 50.4 62.4 50.4 72.4C50.4 79.4 55.6 84.5 63.6 84.5C67.3 84.5 70.7 83.3 72.8 81.9L70.4 75.3Z" fill="#95BF47" />
                  <path d="M86.8 30L95.1 31.3C95.8 31.3 96.4 31.7 96.7 32.3C97.1 32.7 97.3 33.2 97.2 33.7L86.2 114.7C86.1 115.6 85.4 116.3 84.5 116.3C81.5 116.7 69.5 118.5 54.5 118.5V22.4L62.7 24.3L86.8 30Z" fill="#7FA834" />
                  <path d="M57.8 44.7C64.6 44.7 69.2 48.9 69.2 55.4C69.2 65.6 57.3 67.8 57.3 72.8C57.3 75.6 59.9 78 64.3 77.5C66.8 77.2 68.9 76.5 70.4 75.3L72.8 81.9C70.7 83.3 67.3 84.5 63.6 84.5C55.6 84.5 50.4 79.4 50.4 72.4C50.4 62.4 61.8 60.4 61.8 55.8C61.8 53.4 59.8 51.8 56.6 51.8C53.3 51.8 49.9 53.2 47.7 55.2L45.4 49.3C48.2 46.8 52.6 44.7 57.8 44.7Z" fill="#FFFFFF" />
                </svg>
              </div>

              {/* Stripe Pure Transparent SVG (Official Clean Vector) */}
              <div className="hover:scale-125 transition-transform duration-200 cursor-pointer" title="Stripe">
                <svg className="w-8 h-8 drop-shadow-sm text-[#635bff]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.66-1.322 2.512-3.268 2.512-5.555 0-4.382-2.583-6.146-6.578-7.482z"/>
                </svg>
              </div>

            </div>

            <div className="text-[10px] text-slate-400 font-medium text-center mt-2">
              Pre-configured 2026 fee schedules
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CENTER HERO STACK (Centered Vertically, 10 Suites Scope, Vibrant Yellow CTA) */}
      {/* ========================================================================= */}
      <div className="relative z-20 flex flex-col items-center text-center max-w-2xl mx-auto my-auto py-4">
        
        {/* Two-Tone Thin Long Editorial Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[62px] font-light text-slate-900 tracking-[-0.035em] leading-[1.08] font-sans">
          Calculate, convert, and
          <span className="font-normal block mt-0.5">audit</span>
          <span className="text-slate-400 font-extralight block mt-1 tracking-[-0.035em]">
            all in one place
          </span>
        </h1>

        {/* Clean Subtitle for 10 Suites */}
        <p className="text-slate-600 text-sm sm:text-base md:text-lg max-w-xl mx-auto mt-5 sm:mt-6 font-normal leading-relaxed">
          80+ fast, client-side tools across 10 specialized suites: financial models, format converters, developer utilities, PDF tools, and SEO audits — 100% private in your browser.
        </p>

        {/* Primary CTA Button: Vibrant Yellow Amber with Dark Text */}
        <div className="mt-7 sm:mt-8">
          <a
            href="#suites-catalog"
            onClick={handleScrollToCatalog}
            className="inline-flex items-center justify-center space-x-2.5 px-8 py-3.5 sm:px-9 sm:py-4 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-slate-950 font-bold text-sm sm:text-base rounded-xl sm:rounded-2xl shadow-lg shadow-amber-400/25 hover:shadow-amber-400/40 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer group"
          >
            <span>Show All Tools</span>
            <ArrowDown className="w-4 h-4 stroke-[2.5] group-hover:translate-y-0.5 transition-transform" />
          </a>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* MOBILE INTERACTIVE PREVIEW CARDS (Visible on lg:hidden)                   */}
      {/* ========================================================================= */}
      <div className="w-full max-w-md mx-auto mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden relative z-10 px-2">
        {/* Mobile Sticky Note */}
        <div className="bg-[#fef9c3] border border-amber-200/90 rounded-2xl shadow-md p-4 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-amber-900/70 uppercase font-mono">10 Suites Catalog</span>
            <span className="w-2 h-2 rounded-full bg-rose-500" />
          </div>
          <p className="text-xs font-medium text-amber-950/90 leading-relaxed">
            Audit break-even margins, convert assets, and run developer tools with zero data tracking.
          </p>
        </div>

        {/* Mobile ROAS Benchmark Card */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-md p-4 text-left">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center space-x-1.5">
              <svg className="w-3.5 h-3.5 text-slate-900" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3-.002.6.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.49 6.3 6.3 0 0 0 1.95-4.57V8.5a8.28 8.28 0 0 0 4.82 1.55v-3.36a4.85 4.85 0 0 1-1-.001Z" />
              </svg>
              <span className="text-xs font-bold text-slate-800">TikTok Shop In-Feed</span>
            </div>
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

