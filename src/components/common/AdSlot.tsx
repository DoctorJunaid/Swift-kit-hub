import React from 'react';
import platformFeesConfig from '../../config/platformFees2026.json';

interface AdSlotProps {
  position: 'top-leaderboard' | 'mid-results' | 'sidebar-sticky';
  className?: string;
}

export const AdSlot: React.FC<AdSlotProps> = ({ position, className = '' }) => {
  const isAdsEnabled = platformFeesConfig.enableAds === true;

  if (!isAdsEnabled) {
    // Zero-layout-shift when ads are disabled: cleanly collapsed with 0 height
    return null;
  }

  // Pre-configured CLS-safe containers with guaranteed min-heights
  if (position === 'top-leaderboard') {
    return (
      <div className={`w-full flex justify-center my-4 ${className}`}>
        <div className="w-full max-w-[728px] h-[90px] min-h-[90px] sm:h-[90px] max-sm:h-[100px] max-sm:min-h-[100px] max-sm:max-w-[320px] bg-subtle border border-dashed border-border rounded-input flex items-center justify-center text-slate-400 text-xs">
          <span>AdSense Leaderboard (Reserved 728x90 / 320x100)</span>
        </div>
      </div>
    );
  }

  if (position === 'mid-results') {
    return (
      <div className={`w-full flex justify-center my-6 ${className}`}>
        <div className="w-full h-[120px] min-h-[120px] max-sm:h-[250px] max-sm:min-h-[250px] max-sm:max-w-[300px] bg-subtle border border-dashed border-border rounded-input flex items-center justify-center text-slate-400 text-xs">
          <span>AdSense In-Feed Native Unit (Reserved 120px / 250px)</span>
        </div>
      </div>
    );
  }

  if (position === 'sidebar-sticky') {
    return (
      <div className={`sticky top-24 w-[300px] h-[600px] min-h-[600px] bg-subtle border border-dashed border-border rounded-input flex items-center justify-center text-slate-400 text-xs ${className}`}>
        <span>AdSense Sticky Sidebar (Reserved 300x600)</span>
      </div>
    );
  }

  return null;
};
