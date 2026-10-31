// src/utils/safeZoneSpecs.ts
// Official 2026 UI Safe-Zone Specifications for TikTok, Instagram Reels, YouTube Shorts, and Snapchat

export interface SafeZoneSpec {
  id: string;
  name: string;
  platform: 'tiktok' | 'instagram' | 'youtube' | 'snapchat';
  description: string;
  baseWidth: number;
  baseHeight: number;
  // Margins in base resolution (1080x1920)
  topMargin: number; // Top status bar, live badge, search
  bottomMargin: number; // Caption, username, music ticker, CTA button
  leftMargin: number; // Margin from left edge
  rightMargin: number; // Action rail (like, comment, share, audio)
  actionRailWidth: number;
  captionHeight: number;
  hasAdCta?: boolean;
  ctaPosition?: { x: number; y: number; width: number; height: number };
  dangerZones: Array<{
    name: string;
    description: string;
    x: number;
    y: number;
    width: number;
    height: number;
    shape: 'rect' | 'circle';
  }>;
}

export const PLATFORM_SPECS: Record<string, SafeZoneSpec> = {
  'tiktok-organic': {
    id: 'tiktok-organic',
    name: 'TikTok In-Feed (Organic)',
    platform: 'tiktok',
    description: 'Standard TikTok FYP interface with user handle, 2-to-4 line caption, audio ticker, and right-hand action column.',
    baseWidth: 1080,
    baseHeight: 1920,
    topMargin: 160,
    bottomMargin: 380,
    leftMargin: 60,
    rightMargin: 240,
    actionRailWidth: 220,
    captionHeight: 340,
    dangerZones: [
      { name: 'Top Bar (Search, LIVE, Tabs)', description: 'Header navigation', x: 0, y: 0, width: 1080, height: 160, shape: 'rect' },
      { name: 'Right Action Rail (Like, Comment, Save, Share, Sound)', description: 'Interaction buttons', x: 860, y: 840, width: 220, height: 960, shape: 'rect' },
      { name: 'Bottom Caption & Sound Title', description: 'Creator handle, text caption, rotating audio ticker', x: 0, y: 1540, width: 860, height: 380, shape: 'rect' },
    ],
  },
  'tiktok-spark-ads': {
    id: 'tiktok-spark-ads',
    name: 'TikTok Spark Ads & Shop',
    platform: 'tiktok',
    description: 'TikTok Paid Ads with interactive "Shop Now" / "Install" CTA banner above caption, plus sponsored disclosure.',
    baseWidth: 1080,
    baseHeight: 1920,
    topMargin: 160,
    bottomMargin: 460,
    leftMargin: 60,
    rightMargin: 240,
    actionRailWidth: 220,
    captionHeight: 420,
    hasAdCta: true,
    ctaPosition: { x: 60, y: 1400, width: 780, height: 100 },
    dangerZones: [
      { name: 'Top Bar & Sponsored Pill', description: 'Header & Ad disclosure', x: 0, y: 0, width: 1080, height: 160, shape: 'rect' },
      { name: 'Right Action Rail', description: 'Like, Comment, Share, Sound', x: 860, y: 800, width: 220, height: 1000, shape: 'rect' },
      { name: 'Paid CTA Pill & Shopping Card', description: 'Interactive "Shop Now" button', x: 50, y: 1380, width: 800, height: 120, shape: 'rect' },
      { name: 'Bottom Caption & Sound', description: 'Sponsored advertiser handle & copy', x: 0, y: 1500, width: 860, height: 420, shape: 'rect' },
    ],
  },
  'instagram-reels': {
    id: 'instagram-reels',
    name: 'Instagram Reels',
    platform: 'instagram',
    description: 'Meta Instagram Reels UI with bottom profile handle, audio track, Follow pill, and right action icons.',
    baseWidth: 1080,
    baseHeight: 1920,
    topMargin: 140,
    bottomMargin: 320,
    leftMargin: 50,
    rightMargin: 200,
    actionRailWidth: 180,
    captionHeight: 280,
    dangerZones: [
      { name: 'Top Header (Camera, Search, Audio)', description: 'Reels title & camera icon', x: 0, y: 0, width: 1080, height: 140, shape: 'rect' },
      { name: 'Right Buttons (Heart, Comment, Send, More, Audio Swatch)', description: 'Engagement rail', x: 890, y: 1050, width: 180, height: 750, shape: 'rect' },
      { name: 'Bottom Profile & Caption', description: 'Account handle, Follow button, caption, and audio link', x: 0, y: 1600, width: 880, height: 320, shape: 'rect' },
    ],
  },
  'youtube-shorts': {
    id: 'youtube-shorts',
    name: 'YouTube Shorts',
    platform: 'youtube',
    description: 'YouTube Shorts layout with search bar, Like/Dislike, Comments, Share, Remix, Sound thumbnail, and red Subscribe button.',
    baseWidth: 1080,
    baseHeight: 1920,
    topMargin: 130,
    bottomMargin: 340,
    leftMargin: 60,
    rightMargin: 210,
    actionRailWidth: 190,
    captionHeight: 300,
    dangerZones: [
      { name: 'Top Bar (Search, Camera, More)', description: 'YouTube header controls', x: 0, y: 0, width: 1080, height: 130, shape: 'rect' },
      { name: 'Right Action Rail (Thumbs Up, Down, Comments, Share, Remix, Sound)', description: 'YouTube interaction buttons', x: 880, y: 920, width: 190, height: 880, shape: 'rect' },
      { name: 'Bottom Channel & Title (Subscribe Pill, Sound Ticker)', description: 'Channel badge, red Subscribe button, video title', x: 0, y: 1580, width: 870, height: 340, shape: 'rect' },
    ],
  },
  'snapchat-spotlight': {
    id: 'snapchat-spotlight',
    name: 'Snapchat Spotlight',
    platform: 'snapchat',
    description: 'Snapchat Spotlight interface with top navigation, bottom creator pill, and floating right-hand interaction icons.',
    baseWidth: 1080,
    baseHeight: 1920,
    topMargin: 150,
    bottomMargin: 300,
    leftMargin: 60,
    rightMargin: 190,
    actionRailWidth: 170,
    captionHeight: 260,
    dangerZones: [
      { name: 'Top Bar (Spotlight header, Search, Camera)', description: 'Top navigation icons', x: 0, y: 0, width: 1080, height: 150, shape: 'rect' },
      { name: 'Right Action Icons (Favorite, Comment, Share, Sound)', description: 'Interaction buttons', x: 900, y: 1100, width: 170, height: 700, shape: 'rect' },
      { name: 'Bottom Handle & Sound', description: 'Creator tag & sound banner', x: 0, y: 1620, width: 890, height: 300, shape: 'rect' },
    ],
  },
};

/**
 * Checks if a custom bounding box (normalized 0-100% or pixels) collides with UI danger zones
 */
export function checkCollision(
  rect: { x: number; y: number; width: number; height: number },
  spec: SafeZoneSpec
): { collides: boolean; collidingZones: string[] } {
  // Convert 1080x1920 base coordinates
  const collidingZones: string[] = [];

  for (const zone of spec.dangerZones) {
    const hasOverlap = !(
      rect.x + rect.width <= zone.x ||
      rect.x >= zone.x + zone.width ||
      rect.y + rect.height <= zone.y ||
      rect.y >= zone.y + zone.height
    );

    if (hasOverlap) {
      collidingZones.push(zone.name);
    }
  }

  return {
    collides: collidingZones.length > 0,
    collidingZones,
  };
}

/**
 * Capture a frame from an HTML5 Video element or Image element onto a Canvas with or without safe zone overlay
 */
export function renderFrameWithOverlay(
  mediaElement: HTMLVideoElement | HTMLImageElement,
  spec: SafeZoneSpec,
  options: {
    includeOverlay: boolean;
    overlayOpacity: number;
    showRuleOfThirds: boolean;
    showCenterGuide: boolean;
    showSafeBox: boolean;
  }
): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Draw media
  ctx.drawImage(mediaElement, 0, 0, 1080, 1920);

  if (options.includeOverlay) {
    // 1. Draw Rule of Thirds
    if (options.showRuleOfThirds) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      // Verticals
      ctx.beginPath();
      ctx.moveTo(360, 0);
      ctx.lineTo(360, 1920);
      ctx.moveTo(720, 0);
      ctx.lineTo(720, 1920);
      // Horizontals
      ctx.moveTo(0, 640);
      ctx.lineTo(1080, 640);
      ctx.moveTo(0, 1280);
      ctx.lineTo(1080, 1280);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 2. Draw Center Guide
    if (options.showCenterGuide) {
      ctx.strokeStyle = 'rgba(255, 194, 26, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(540, 910);
      ctx.lineTo(540, 1010);
      ctx.moveTo(490, 960);
      ctx.lineTo(590, 960);
      ctx.stroke();
    }

    // 3. Danger Zones
    ctx.fillStyle = `rgba(239, 68, 68, ${options.overlayOpacity * 0.4})`;
    ctx.strokeStyle = `rgba(239, 68, 68, ${options.overlayOpacity * 0.8})`;
    ctx.lineWidth = 3;

    for (const zone of spec.dangerZones) {
      ctx.fillRect(zone.x, zone.y, zone.width, zone.height);
      ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);
    }

    // 4. Safe Zone Green Boundary Box
    if (options.showSafeBox) {
      const safeX = spec.leftMargin;
      const safeY = spec.topMargin;
      const safeW = spec.baseWidth - spec.leftMargin - spec.rightMargin;
      const safeH = spec.baseHeight - spec.topMargin - spec.bottomMargin;

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.95)';
      ctx.lineWidth = 4;
      ctx.strokeRect(safeX, safeY, safeW, safeH);

      // Label
      ctx.fillStyle = 'rgba(16, 185, 129, 0.95)';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('100% SAFE ZONE FOR TEXT & CTAs', safeX + 20, safeY + 45);
    }
  }

  return canvas.toDataURL('image/png');
}
