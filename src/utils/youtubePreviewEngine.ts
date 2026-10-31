// src/utils/youtubePreviewEngine.ts
// Live YouTube Feed & Mobile Dark-Mode Thumbnail Simulator Engine

export interface ThumbnailVariant {
  id: string;
  label: string;
  imageUrl: string;
  badgeWarning?: string;
}

export interface YouTubePreviewState {
  title: string;
  channelName: string;
  isVerified: boolean;
  avatarUrl: string;
  duration: string;
  views: string;
  publishedTime: string;
  theme: 'dark' | 'light';
  viewMode: 'desktop-home' | 'desktop-sidebar' | 'mobile-feed' | 'search-result';
  variants: ThumbnailVariant[];
  activeVariantIndex: number;
}

export const DEFAULT_YOUTUBE_STATE: YouTubePreviewState = {
  title: 'I Built a $50,000 SaaS in 48 Hours with AI (Full Breakdown)',
  channelName: 'TechCraft Studio',
  isVerified: true,
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80',
  duration: '14:28',
  views: '284K views',
  publishedTime: '3 days ago',
  theme: 'dark',
  viewMode: 'desktop-home',
  variants: [
    {
      id: 'var-a',
      label: 'Variant A (High Contrast Face)',
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1280&h=720&q=80',
    },
    {
      id: 'var-b',
      label: 'Variant B (Minimalist Code & Chart)',
      imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1280&h=720&q=80',
    },
  ],
  activeVariantIndex: 0,
};

export const SIMULATED_COMPETITOR_VIDEOS = [
  {
    title: 'Why Everyone Is Switching from React to Svelte 5 in 2026',
    channel: 'DevInsights',
    verified: true,
    views: '512K views',
    time: '5 days ago',
    duration: '18:04',
    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=640&h=360&q=80',
  },
  {
    title: 'The Real Cost of Running a 7-Figure E-Commerce Store',
    channel: 'CommerceScale',
    verified: false,
    views: '89K views',
    time: '1 week ago',
    duration: '22:15',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=640&h=360&q=80',
  },
  {
    title: '10 Web Design Secrets Only Senior Designers Know',
    channel: 'UI Masterclass',
    verified: true,
    views: '1.2M views',
    time: '2 weeks ago',
    duration: '11:40',
    thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=640&h=360&q=80',
  },
];

/**
 * Calculates character length, word count, and mobile/desktop truncation thresholds
 */
export function analyzeTitleTruncation(title: string): {
  charCount: number;
  mobileTruncates: boolean;
  desktopHomeTruncates: boolean;
  desktopSidebarTruncates: boolean;
  truncatedMobilePreview: string;
  truncatedDesktopPreview: string;
} {
  const charCount = title.length;
  // YouTube truncation is approximately:
  // Mobile app: ~55 chars (2 lines max depending on screen width)
  // Desktop Home: ~75 chars (2 lines)
  // Desktop Sidebar: ~60 chars (2 lines)
  const mobileTruncates = charCount > 55;
  const desktopHomeTruncates = charCount > 75;
  const desktopSidebarTruncates = charCount > 60;

  const truncatedMobilePreview = mobileTruncates
    ? title.slice(0, 52) + '...'
    : title;

  const truncatedDesktopPreview = desktopHomeTruncates
    ? title.slice(0, 72) + '...'
    : title;

  return {
    charCount,
    mobileTruncates,
    desktopHomeTruncates,
    desktopSidebarTruncates,
    truncatedMobilePreview,
    truncatedDesktopPreview,
  };
}

/**
 * Generates an A/B Comparison Board image on HTML5 Canvas and exports as PNG
 */
export async function exportAbComparisonCanvas(
  state: YouTubePreviewState
): Promise<string> {
  const canvas = document.createElement('canvas');
  const count = state.variants.length;
  const cardW = 600;
  const cardH = 500;
  canvas.width = cardW * count + 80;
  canvas.height = cardH + 120;

  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const isDark = state.theme === 'dark';
  ctx.fillStyle = isDark ? '#0F0F0F' : '#F9F9F9';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header
  ctx.fillStyle = isDark ? '#FFFFFF' : '#0F0F0F';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('YouTube Thumbnail A/B Split Test Comparison', 40, 55);

  ctx.fillStyle = isDark ? '#AAAAAA' : '#606060';
  ctx.font = '14px sans-serif';
  ctx.fillText(`Tested on SwiftKitHub YouTube Simulator • ${new Date().toLocaleDateString()}`, 40, 85);

  // Render each variant
  for (let i = 0; i < count; i++) {
    const v = state.variants[i];
    const startX = 40 + i * (cardW + 20);
    const startY = 120;

    // Load image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = v.imageUrl;

    await new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve; // Continue on error
    });

    // Draw Thumbnail
    const thumbH = (cardW * 9) / 16;
    ctx.drawImage(img, startX, startY, cardW, thumbH);

    // Duration pill
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(startX + cardW - 75, startY + thumbH - 32, 65, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(state.duration, startX + cardW - 68, startY + thumbH - 16);

    // Variant label badge
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(startX, startY, 140, 30);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(v.label, startX + 12, startY + 20);

    // Title
    ctx.fillStyle = isDark ? '#F1F1F1' : '#0F0F0F';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(state.title.slice(0, 60), startX, startY + thumbH + 40);
    if (state.title.length > 60) {
      ctx.fillText(state.title.slice(60, 115) + (state.title.length > 115 ? '...' : ''), startX, startY + thumbH + 62);
    }

    // Metadata
    ctx.fillStyle = isDark ? '#AAAAAA' : '#606060';
    ctx.font = '13px sans-serif';
    ctx.fillText(`${state.channelName} • ${state.views} • ${state.publishedTime}`, startX, startY + thumbH + 90);
  }

  return canvas.toDataURL('image/png');
}
