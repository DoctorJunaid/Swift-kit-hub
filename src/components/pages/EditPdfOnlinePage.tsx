import React, { useState, useRef, useEffect, useCallback } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const EDIT_PDF_TAKEAWAYS = [
  'Direct In-Browser Vector & Text Editing: Modify text strings, typography styles, and element alignments directly in your browser without cloud uploads.',
  'Zero-Server Document Privacy: High-security air-gapped architecture ensures contracts, financial records, and NDAs never touch remote servers.',
  'Instant Real-Time Typography Controls: Customize font size, color, leading, and positioning with instant live canvas preview and vector-clean PDF export.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import {
  FileText,
  Upload,
  Check,
  ShieldCheck,
  Type,
  ZoomIn,
  ZoomOut,
  MousePointer,
  Eraser,
  X,
  FileCheck,
  Search,
  Edit3,
  Layers,
  Download,
  Pipette,
  RotateCcw,
  RotateCw,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Highlighter,
  Trash2,
  Plus,
} from 'lucide-react';

interface EditPdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

// Recognized & Editable Text Block on PDF Page with Dynamic Background & Ink Sampling
interface DetectedTextBlock {
  id: string;
  pageIndex: number;
  originalText: string;
  currentText: string;
  x: number; // percentage of viewport (0-100)
  y: number; // percentage of viewport (0-100)
  width: number; // percentage of viewport (0-100)
  height: number; // percentage of viewport (0-100)
  fontSize: number; // accurate PDF point size
  originalFontSize: number;
  xPt: number; // native PDF point x (from left)
  yPt: number; // native PDF point y (from bottom)
  widthPt: number; // native PDF point width
  heightPt: number; // native PDF point height
  isEdited: boolean;
  color: string; // text ink color
  originalColor: string; // original sampled text ink color
  bgColor: string; // sampled underlying background color (e.g. #1B51FF for blue header)
  fontFamily: string; // resolved font family (e.g. "Roboto", "Helvetica", "Times New Roman")
  originalFontFamily: string; // original detected font family
  fontCategory: 'sans' | 'serif' | 'mono';
  isBold: boolean;
  originalIsBold: boolean; // original detected bold weight
  isItalic: boolean;
  originalIsItalic: boolean; // original detected italic style
  isUnderline?: boolean;
  isStrikethrough?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  highlightColor?: string; // custom highlight if selected
  isDeleted?: boolean; // if erased/deleted by user
  isCustomInserted?: boolean; // if added via "+ Add Text Box"
}

// Added Annotations / Stamps / Signatures
interface PlacedAnnotation {
  id: string;
  pageIndex: number;
  type: 'text' | 'whiteout' | 'redact' | 'signature' | 'stamp';
  x: number; // percentage
  y: number; // percentage
  width: number; // percentage
  height: number; // percentage
  text?: string;
  fontSize?: number;
  fontFamily?: 'Helvetica' | 'Times' | 'Courier';
  color?: string;
  isBold?: boolean;
  dataUrl?: string;
  label?: string;
}

// Global cached PDF.js script loading promise to avoid duplicate injections or hangs
let cachedPdfJsPromise: Promise<any> | null = null;

const getPdfJs = async (): Promise<any> => {
  if (typeof window === 'undefined') return null;
  if ((window as any).pdfjsLib) return (window as any).pdfjsLib;
  if (cachedPdfJsPromise) return cachedPdfJsPromise;

  cachedPdfJsPromise = new Promise((resolve) => {
    const timeout = setTimeout(() => {
      console.warn('PDF.js loading timed out, using fallback');
      resolve(null);
    }, 8000);

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload = () => {
      clearTimeout(timeout);
      const lib = (window as any).pdfjsLib;
      if (lib) {
        lib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(lib);
      } else {
        resolve(null);
      }
    };
    script.onerror = () => {
      clearTimeout(timeout);
      console.warn('Failed to load PDF.js from CDN, using fallback');
      resolve(null);
    };
    document.head.appendChild(script);
  });

  return cachedPdfJsPromise;
};

// Safe string sanitizer to prevent WinAnsi PostScript encoding exceptions in pdf-lib
function sanitizeForPdf(text: string): string {
  if (!text) return '';
  return text
    .replace(/[✓✔]/g, '[x]')
    .replace(/[✗✘✕]/g, '[x]')
    .replace(/[•]/g, '-')
    .replace(/[—–]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[…]/g, '...')
    .replace(/[^\x00-\x7F]/g, '');
}

interface AssembledLine {
  text: string;
  fontSize: number;
  fontFamily: string;
  fontCategory: 'sans' | 'serif' | 'mono';
  isBold: boolean;
  isItalic: boolean;
  xPt: number;
  yPt: number;
  widthPt: number;
  heightPt: number;
}

// Injected Google Fonts tracker to prevent duplicate downloads
const loadedWebFonts = new Set<string>();

export function loadGoogleFont(family: string) {
  if (typeof document === 'undefined' || !family) return;
  const clean = family.trim();
  const standardSystemFonts = [
    'helvetica',
    'arial',
    'times new roman',
    'times',
    'courier',
    'courier new',
    'georgia',
    'verdana',
    'system-ui',
    'sans-serif',
    'serif',
    'monospace',
  ];
  if (standardSystemFonts.includes(clean.toLowerCase()) || loadedWebFonts.has(clean.toLowerCase())) {
    return;
  }
  loadedWebFonts.add(clean.toLowerCase());
  try {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(clean)}:ital,wght@0,400;0,600;0,700;1,400;1,700&display=swap`;
    document.head.appendChild(link);
  } catch (e) {
    console.warn('Could not load web font:', clean);
  }
}

// In-memory cache for downloaded TrueType font bytes for pdf-lib embedding
const fontBytesCache = new Map<string, ArrayBuffer>();

async function getFontBytes(family: string, isBold: boolean, isItalic: boolean): Promise<ArrayBuffer | null> {
  const cacheKey = `${family}-${isBold ? 'b' : 'n'}-${isItalic ? 'i' : 'n'}`.toLowerCase();
  if (fontBytesCache.has(cacheKey)) return fontBytesCache.get(cacheKey)!;

  const standardSystemFonts = [
    'helvetica',
    'arial',
    'times new roman',
    'times',
    'courier',
    'courier new',
    'georgia',
    'verdana',
  ];
  if (standardSystemFonts.includes(family.toLowerCase())) {
    return null;
  }

  try {
    const weight = isBold ? '700' : '400';
    const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:ital,wght@${isItalic ? '1' : '0'},${weight}&display=swap`;
    const res = await fetch(cssUrl);
    if (!res.ok) return null;
    const cssText = await res.text();
    const urlMatch = cssText.match(/url\((https:\/\/[^)]+)\)/);
    if (urlMatch && urlMatch[1]) {
      const fontUrl = urlMatch[1].replace(/['"]/g, '');
      const fontRes = await fetch(fontUrl);
      if (fontRes.ok) {
        const buffer = await fontRes.arrayBuffer();
        fontBytesCache.set(cacheKey, buffer);
        return buffer;
      }
    }
  } catch (err) {
    console.warn('Could not download font bytes for', family, err);
  }
  return null;
}

function parseFontInfo(rawName: string): {
  family: string;
  category: 'sans' | 'serif' | 'mono';
  isBold: boolean;
  isItalic: boolean;
} {
  const name = rawName.replace(/^[A-Z]{6}\+/i, '');
  const isBold = /bold|black|heavy|w[789]|700|800|900|semibold|demi/i.test(name);
  const isItalic = /italic|oblique/i.test(name);

  let category: 'sans' | 'serif' | 'mono' = 'sans';
  let family = 'Helvetica';

  if (/times|roman|minion|georgia|cambria|garamond|baskerville|palatino/i.test(name)) {
    category = 'serif';
    family = 'Times New Roman';
  } else if (/courier|mono|consolas|menlo|typewriter|source\s*code/i.test(name)) {
    category = 'mono';
    family = 'Courier New';
  } else if (/roboto/i.test(name)) {
    category = 'sans';
    family = 'Roboto';
  } else if (/open\s*sans/i.test(name)) {
    category = 'sans';
    family = 'Open Sans';
  } else if (/montserrat/i.test(name)) {
    category = 'sans';
    family = 'Montserrat';
  } else if (/lato/i.test(name)) {
    category = 'sans';
    family = 'Lato';
  } else if (/inter/i.test(name)) {
    category = 'sans';
    family = 'Inter';
  } else if (/poppins/i.test(name)) {
    category = 'sans';
    family = 'Poppins';
  } else if (/arial/i.test(name)) {
    category = 'sans';
    family = 'Arial';
  } else if (/calibri/i.test(name)) {
    category = 'sans';
    family = 'Calibri';
  } else {
    const cleaned = name
      .replace(/[-_]?(bold|black|heavy|semibold|demi|italic|oblique|regular|light|medium|thin|psmt|mt|ps)$/gi, '')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .trim();
    if (cleaned.length > 2) {
      family = cleaned;
    }
  }

  return { family, category, isBold, isItalic };
}

// Collapses artificially spaced single letters (e.g. "S P A C E S H I P . C O M" -> "SPACESHIP.COM")
function collapseSpacedLetters(text: string): string {
  const tokens = text.trim().split(/\s+/);
  if (tokens.length >= 3) {
    const singleCharCount = tokens.filter((t) => t.length === 1).length;
    if (singleCharCount / tokens.length > 0.6) {
      let collapsed = '';
      for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        if (
          token.length === 1 &&
          collapsed.length > 0 &&
          !collapsed.endsWith(' ') &&
          !/^[.,/#!$%^&*;:{}=\-_`~()]/.test(token)
        ) {
          collapsed += token;
        } else if (/^[.,/#!$%^&*;:{}=\-_`~()]/.test(token) && collapsed.length > 0) {
          collapsed += token;
        } else {
          collapsed += (collapsed.length > 0 ? ' ' : '') + token;
        }
      }
      return collapsed.replace(/\s+\./g, '.').trim();
    }
  }
  return text.trim();
}

// Spatial Clustering: Groups items by Y-baseline AND splits separate horizontal columns
function clusterLinesAndColumns(validItems: any[]): any[][] {
  validItems.sort((a, b) => {
    const yDiff = b.transform[5] - a.transform[5];
    if (Math.abs(yDiff) > 3.5) return yDiff;
    return a.transform[4] - b.transform[4];
  });

  const lines: any[][] = [];
  let currentCluster: any[] = [];
  let currentY: number | null = null;
  let lastXRight: number | null = null;

  for (const item of validItems) {
    const itemY = item.transform[5];
    const itemX = item.transform[4];
    const itemWidth = item.width || 0;
    const itemFontSize = Math.round(Math.hypot(item.transform[0], item.transform[1])) || 12;

    const isSameY = currentY === null || Math.abs(itemY - currentY) <= 3.5;

    // Split distinct columns on the same baseline (e.g. left date vs right invoice label)
    const columnGapThreshold = Math.max(24, itemFontSize * 2.2);
    const isColumnBreak = lastXRight !== null && itemX - lastXRight > columnGapThreshold;

    if (isSameY && !isColumnBreak) {
      currentCluster.push(item);
      currentY = itemY;
      lastXRight = Math.max(lastXRight || itemX, itemX + itemWidth);
    } else {
      if (currentCluster.length > 0) lines.push(currentCluster);
      currentCluster = [item];
      currentY = itemY;
      lastXRight = itemX + itemWidth;
    }
  }
  if (currentCluster.length > 0) lines.push(currentCluster);

  return lines;
}

// Adaptive Kerning Assembler: Extracts exact font family, weight, and kerning
function assembleLineAdaptive(lineItems: any[], resolvedFontMap: Record<string, any> = {}): AssembledLine {
  if (lineItems.length === 0) {
    return {
      text: '',
      fontSize: 12,
      fontFamily: 'Helvetica',
      fontCategory: 'sans',
      isBold: false,
      isItalic: false,
      xPt: 0,
      yPt: 0,
      widthPt: 0,
      heightPt: 14,
    };
  }

  lineItems.sort((a, b) => a.transform[4] - b.transform[4]);

  // Compute inter-glyph gaps across the line
  const gaps: number[] = [];
  for (let i = 1; i < lineItems.length; i++) {
    const prev = lineItems[i - 1];
    const curr = lineItems[i];
    const gap = curr.transform[4] - (prev.transform[4] + (prev.width || 0));
    if (gap > 0) gaps.push(gap);
  }
  gaps.sort((a, b) => a - b);
  const medianGap = gaps.length > 0 ? gaps[Math.floor(gaps.length / 2)] : 0;

  let text = '';
  const fontVotes: Record<string, number> = {};
  const sizeWeights: Record<number, number> = {};
  let boldVotes = 0;
  let italicVotes = 0;
  let serifVotes = 0;
  let monoVotes = 0;
  let sansVotes = 0;

  const firstItem = lineItems[0];
  const lastItem = lineItems[lineItems.length - 1];
  const xPt = firstItem.transform[4];
  const yPt = firstItem.transform[5];

  for (let i = 0; i < lineItems.length; i++) {
    const item = lineItems[i];
    const str = item.str || '';
    if (!str) continue;

    // Resolve font info from commonObjs / styles resolved map
    const parsed = resolvedFontMap[item.fontName] || parseFontInfo(item.fontName || '');

    fontVotes[parsed.family] = (fontVotes[parsed.family] || 0) + 1;
    if (parsed.isBold) boldVotes++;
    if (parsed.isItalic) italicVotes++;
    if (parsed.category === 'serif') serifVotes++;
    else if (parsed.category === 'mono') monoVotes++;
    else sansVotes++;

    // Accurate font size weighted by non-space character count
    const nonSpaceCount = str.replace(/\s+/g, '').length || 1;
    const rawSize = Math.hypot(item.transform[0], item.transform[1]) || item.height || 12;
    const cleanSize = Math.round(rawSize * 10) / 10;
    sizeWeights[cleanSize] = (sizeWeights[cleanSize] || 0) + nonSpaceCount;

    if (i === 0) {
      text += str;
    } else {
      const prevItem = lineItems[i - 1];
      const prevX = prevItem.transform[4];
      const prevWidth = prevItem.width || 0;
      const currentX = item.transform[4];
      const gap = currentX - (prevX + prevWidth);

      // Adaptive space threshold: avoids splitting wide-tracked words
      const currentDominant = cleanSize || 12;
      const spaceThreshold = Math.max(currentDominant * 0.28, medianGap * 1.8);

      const prevEndsWithSpace = /\s$/.test(text);
      const currStartsWithSpace = /^\s/.test(str);

      if (prevEndsWithSpace || currStartsWithSpace) {
        text += currStartsWithSpace && prevEndsWithSpace ? str.trimStart() : str;
      } else if (gap > spaceThreshold) {
        text += ' ' + str;
      } else {
        text += str;
      }
    }
  }

  // Calculate dominant font size by character-weighted consensus
  let dominantFontSize = 12;
  let maxWeight = 0;
  for (const [sizeStr, weight] of Object.entries(sizeWeights)) {
    if (weight > maxWeight) {
      maxWeight = weight;
      dominantFontSize = parseFloat(sizeStr);
    }
  }
  if (maxWeight === 0 && lineItems[0]) {
    dominantFontSize = Math.round((Math.hypot(lineItems[0].transform[0], lineItems[0].transform[1]) || lineItems[0].height || 12) * 10) / 10;
  }

  const cleanText = collapseSpacedLetters(text);

  const totalWidthPt = Math.max(
    lineItems.reduce((acc, it) => acc + (it.width || 0), 0),
    lastItem.transform[4] + (lastItem.width || 0) - xPt
  );
  const heightPt = Math.max(dominantFontSize * 1.3, firstItem.height || dominantFontSize);

  // Dominant font family from votes
  let dominantFamily = 'Helvetica';
  let maxVotes = 0;
  for (const [fam, votes] of Object.entries(fontVotes)) {
    if (votes > maxVotes) {
      maxVotes = votes;
      dominantFamily = fam;
    }
  }

  let dominantCategory: 'sans' | 'serif' | 'mono' = 'sans';
  if (serifVotes > sansVotes && serifVotes > monoVotes) {
    dominantCategory = 'serif';
  } else if (monoVotes > sansVotes && monoVotes > serifVotes) {
    dominantCategory = 'mono';
  }

  const isBold = boldVotes > lineItems.length * 0.35;
  const isItalic = italicVotes > lineItems.length * 0.35;

  // Asynchronously trigger Google Web Font download for this detected family
  loadGoogleFont(dominantFamily);

  return {
    text: cleanText,
    fontSize: dominantFontSize,
    fontFamily: dominantFamily,
    fontCategory: dominantCategory,
    isBold,
    isItalic,
    xPt,
    yPt,
    widthPt: totalWidthPt,
    heightPt,
  };
}

// Automated Robust Canvas Eyedropper: Samples perimeter pixels and computes the median color
function sampleCanvasBgColor(
  canvas: HTMLCanvasElement,
  pdfX: number,
  pdfY: number, // baseline
  pdfW: number,
  fontSize: number,
  pageW: number,
  pageH: number
): string {
  try {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return '#FFFFFF';

    const scale = canvas.width / pageW;
    const ascent = fontSize * 0.85;
    const descent = fontSize * 0.25;

    // Accurate bounding box on canvas
    const canvasX = Math.round(pdfX * scale);
    const canvasY = Math.round((pageH - (pdfY + ascent)) * scale);
    const canvasW = Math.round(pdfW * scale);
    const canvasH = Math.round((ascent + descent) * scale);

    // Perimeter sample points safely outside the text bounding box (left, right, corners)
    const samplePoints = [
      { x: Math.max(1, canvasX - 6), y: Math.max(1, canvasY - 4) }, // top-left
      { x: Math.min(canvas.width - 2, canvasX + canvasW + 6), y: Math.max(1, canvasY - 4) }, // top-right
      { x: Math.max(1, canvasX - 6), y: Math.min(canvas.height - 2, canvasY + canvasH + 4) }, // bottom-left
      { x: Math.min(canvas.width - 2, canvasX + canvasW + 6), y: Math.min(canvas.height - 2, canvasY + canvasH + 4) }, // bottom-right
      { x: Math.max(1, canvasX - 8), y: Math.min(canvas.height - 2, canvasY + canvasH * 0.5) }, // left side
      { x: Math.min(canvas.width - 2, canvasX + canvasW + 8), y: Math.min(canvas.height - 2, canvasY + canvasH * 0.5) }, // right side
    ];

    const colors: { r: number; g: number; b: number }[] = [];
    for (const pt of samplePoints) {
      const pixel = ctx.getImageData(Math.round(pt.x), Math.round(pt.y), 1, 1).data;
      if (pixel[3] > 10) {
        colors.push({ r: pixel[0], g: pixel[1], b: pixel[2] });
      }
    }

    if (colors.length === 0) return '#FFFFFF';

    // Compute MEDIAN for R, G, and B to eliminate outlier ink pixels completely!
    const sortedR = colors.map((c) => c.r).sort((a, b) => a - b);
    const sortedG = colors.map((c) => c.g).sort((a, b) => a - b);
    const sortedB = colors.map((c) => c.b).sort((a, b) => a - b);

    const medR = sortedR[Math.floor(sortedR.length / 2)];
    const medG = sortedG[Math.floor(sortedG.length / 2)];
    const medB = sortedB[Math.floor(sortedB.length / 2)];

    // If near pure white (> 242 on all channels), snap to pure #FFFFFF
    if (medR >= 242 && medG >= 242 && medB >= 242) {
      return '#FFFFFF';
    }

    return (
      '#' +
      [medR, medG, medB]
        .map((x) => x.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    );
  } catch (err) {
    return '#FFFFFF';
  }
}

// Automated Canvas Text Ink Eyedropper: Samples real text ink color inside the bounding box
function sampleCanvasTextColor(
  canvas: HTMLCanvasElement,
  pdfX: number,
  pdfY: number, // baseline
  pdfW: number,
  fontSize: number,
  pageW: number,
  pageH: number,
  bgHex: string
): string {
  try {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return '#1D1D1F';

    const scale = canvas.width / pageW;
    const ascent = fontSize * 0.85;
    const descent = fontSize * 0.25;

    const canvasX = Math.round(pdfX * scale);
    const canvasY = Math.round((pageH - (pdfY + ascent)) * scale);
    const canvasW = Math.round(pdfW * scale);
    const canvasH = Math.round((ascent + descent) * scale);

    if (canvasW <= 0 || canvasH <= 0) return '#1D1D1F';

    // Parse background color to RGB
    const cleanBg = bgHex.replace('#', '');
    const bgR = parseInt(cleanBg.substring(0, 2), 16) || 255;
    const bgG = parseInt(cleanBg.substring(2, 4), 16) || 255;
    const bgB = parseInt(cleanBg.substring(4, 6), 16) || 255;

    // Read inner region of the text line
    const innerX = Math.max(0, canvasX);
    const innerY = Math.max(0, canvasY);
    const innerW = Math.max(1, Math.min(canvas.width - innerX, canvasW));
    const innerH = Math.max(1, Math.min(canvas.height - innerY, canvasH));

    const imgData = ctx.getImageData(innerX, innerY, innerW, innerH).data;

    const candidatePixels: { r: number; g: number; b: number; dist: number }[] = [];
    const step = 2; // high density sampling
    for (let y = 0; y < innerH; y += step) {
      for (let x = 0; x < innerW; x += step) {
        const idx = (y * innerW + x) * 4;
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];
        const a = imgData[idx + 3];

        if (a < 128) continue;

        // Euclidean distance from background
        const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
        if (dist > 35) {
          candidatePixels.push({ r, g, b, dist });
        }
      }
    }

    if (candidatePixels.length === 0) {
      return getLuminance(bgHex) < 0.48 ? '#FFFFFF' : '#1D1D1F';
    }

    // Sort by contrast distance descending (deepest ink first)
    candidatePixels.sort((a, b) => b.dist - a.dist);

    // Average top 25% deepest ink pixels to eliminate anti-aliasing noise
    const topCount = Math.max(1, Math.floor(candidatePixels.length * 0.25));
    let sumR = 0, sumG = 0, sumB = 0;
    for (let i = 0; i < topCount; i++) {
      sumR += candidatePixels[i].r;
      sumG += candidatePixels[i].g;
      sumB += candidatePixels[i].b;
    }

    const avgR = Math.round(sumR / topCount);
    const avgG = Math.round(sumG / topCount);
    const avgB = Math.round(sumB / topCount);

    return (
      '#' +
      [avgR, avgG, avgB]
        .map((x) => x.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    );
  } catch (err) {
    return '#1D1D1F';
  }
}

// Compute luminance to determine contrast text color
function getLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) / 255 || 0;
  const g = parseInt(clean.substring(2, 4), 16) / 255 || 0;
  const b = parseInt(clean.substring(4, 6), 16) / 255 || 0;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const EditPdfOnlinePage: React.FC<EditPdfPageProps> = ({ route }) => {
  // Document State
  const [pdfBuffer, setPdfBuffer] = useState<ArrayBuffer | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [pageCount, setPageCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageDimensions, setPageDimensions] = useState<{ width: number; height: number }>({
    width: 595,
    height: 842,
  });
  const [pageThumbnails, setPageThumbnails] = useState<string[]>([]);
  const [pageDimensionsList, setPageDimensionsList] = useState<{ width: number; height: number }[]>([]);
  const [isLoadingPdf, setIsLoadingPdf] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  // Text Recognition & In-Place Editing State
  const [recognizedBlocks, setRecognizedBlocks] = useState<DetectedTextBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [activeEditingBlockId, setActiveEditingBlockId] = useState<string | null>(null);
  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null);
  const [sidebarSearch, setSidebarSearch] = useState<string>('');

  // Find & Replace State
  const [showFindReplace, setShowFindReplace] = useState<boolean>(false);
  const [findQuery, setFindQuery] = useState<string>('');
  const [replaceQuery, setReplaceQuery] = useState<string>('');
  const [replaceCount, setReplaceCount] = useState<number>(0);

  // Mode & Annotations
  const [editorMode, setEditorMode] = useState<'editText' | 'annotate'>('editText');
  const [zoom, setZoom] = useState<number>(1);
  const [annotations, setAnnotations] = useState<PlacedAnnotation[]>([]);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);

  // Signature Modal
  const [showSigModal, setShowSigModal] = useState<boolean>(false);
  const [sigMode, setSigMode] = useState<'draw' | 'type'>('draw');
  const [typedSigName, setTypedSigName] = useState<string>('');
  const [sigInkColor, setSigInkColor] = useState<string>('#1D1D1F');

  // Export State
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  // Container measurement for 1:1 responsive on-screen font scale
  const [containerScale, setContainerScale] = useState<number>(1);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const activeCanvasRef = useRef<HTMLCanvasElement>(null);
  const basePageCanvasesRef = useRef<HTMLCanvasElement[]>([]);
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef<boolean>(false);

  // Undo / Redo History Stack (Desktop-Grade History Tracking)
  const [history, setHistory] = useState<DetectedTextBlock[][]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [fontSizeDraft, setFontSizeDraft] = useState<string | null>(null);

  const pushHistory = useCallback(
    (blocks: DetectedTextBlock[]) => {
      setHistory((prev) => {
        const next = prev.slice(0, historyIndex + 1);
        next.push(JSON.parse(JSON.stringify(blocks)));
        if (next.length > 35) next.shift();
        return next;
      });
      setHistoryIndex((prev) => Math.min(prev + 1, 34));
    },
    [historyIndex]
  );

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const nextIndex = historyIndex - 1;
      setHistoryIndex(nextIndex);
      setRecognizedBlocks(JSON.parse(JSON.stringify(history[nextIndex])));
    }
  }, [history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setRecognizedBlocks(JSON.parse(JSON.stringify(history[nextIndex])));
    }
  }, [history, historyIndex]);

  // Global Keyboard Shortcuts (Undo, Redo, Delete, Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveEditingBlockId(null);
        setSelectedBlockId(null);
        setSelectedAnnotationId(null);
        return;
      }

      const isInput =
        e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;

      // Undo: Ctrl+Z or Cmd+Z (without Shift)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (!isInput) {
          e.preventDefault();
          handleUndo();
        }
      }

      // Redo: Ctrl+Y / Cmd+Y / Ctrl+Shift+Z / Cmd+Shift+Z
      if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        if (!isInput) {
          e.preventDefault();
          handleRedo();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // Sync on-screen scale with container width using high-precision ResizeObserver
  useEffect(() => {
    const el = pageContainerRef.current;
    if (!el) return;

    const updateScale = () => {
      const currentDim = pageDimensionsList[currentPage - 1] || pageDimensions;
      if (currentDim.width > 0) {
        setContainerScale(el.clientWidth / currentDim.width);
      }
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    window.addEventListener('resize', updateScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [pageDimensions, pageDimensionsList, currentPage, zoom, pageThumbnails]);

  // Live Vector Canvas Masker: Erases original text directly from the canvas for any edited/deleted block
  const redrawActiveCanvas = useCallback(() => {
    const targetCanvas = activeCanvasRef.current;
    const baseCanvas = basePageCanvasesRef.current[currentPage - 1];
    if (!targetCanvas || !baseCanvas) return;

    if (targetCanvas.width !== baseCanvas.width || targetCanvas.height !== baseCanvas.height) {
      targetCanvas.width = baseCanvas.width;
      targetCanvas.height = baseCanvas.height;
    }

    const ctx = targetCanvas.getContext('2d');
    if (!ctx) return;

    // 1. Draw pristine original high-DPI render
    ctx.drawImage(baseCanvas, 0, 0);

    // 2. Erase the original text for any block that is edited, actively being edited, or deleted
    const currentBlocks = recognizedBlocks.filter((b) => b.pageIndex === currentPage - 1);
    const currentPageDim = pageDimensionsList[currentPage - 1] || pageDimensions;
    const scale = targetCanvas.width / currentPageDim.width;

    for (const block of currentBlocks) {
      if (block.isEdited || block.id === activeEditingBlockId || block.isDeleted) {
        const ascent = block.fontSize * 0.85;
        const descent = block.fontSize * 0.25;
        const x = Math.max(0, (block.xPt - 2) * scale);
        const y = Math.max(0, (currentPageDim.height - (block.yPt + ascent)) * scale);

        const estimatedWidthPt = (block.currentText.length * block.fontSize * 0.58) + 6;
        const maskWidthPt = Math.max(block.widthPt + 4, estimatedWidthPt);
        const w = maskWidthPt * scale;
        const h = (ascent + descent) * scale;

        ctx.fillStyle = block.bgColor || '#FFFFFF';
        ctx.fillRect(x, y, w, h);
      }
    }
  }, [currentPage, recognizedBlocks, activeEditingBlockId, pageDimensions, pageDimensionsList]);

  // Redraw canvas whenever blocks, active page, or editing status changes
  useEffect(() => {
    redrawActiveCanvas();
  }, [redrawActiveCanvas]);

  // Combined Render & Eyedropper Parser
  const processPdfDocument = async (buffer: ArrayBuffer) => {
    try {
      const pdfjs = await getPdfJs();
      if (!pdfjs) return;

      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer.slice(0)),
        verbosity: 0,
      });
      const pdf = await loadingTask.promise;
      const thumbs: string[] = [];
      const dimsList: { width: number; height: number }[] = [];
      basePageCanvasesRef.current = [];
      const allBlocks: DetectedTextBlock[] = [];

      if (pdf.numPages > 0) {
        const firstPage = await pdf.getPage(1);
        const vp1 = firstPage.getViewport({ scale: 1.0 });
        setPageDimensions({ width: vp1.width, height: vp1.height });
      }

      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const unscaledViewport = page.getViewport({ scale: 1.0 });
        dimsList.push({ width: unscaledViewport.width, height: unscaledViewport.height });

        // Ultra crisp 2.0x DPI canvas render
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          basePageCanvasesRef.current.push(canvas);
          thumbs.push(canvas.toDataURL('image/png'));
        }

        // 1. MUST load operator list so page.commonObjs is populated with real font metadata
        try {
          await page.getOperatorList();
        } catch (e) {
          console.warn('Operator list retrieval skipped', e);
        }

        // Text parsing with eyedropper background sampling
        const textContent = await page.getTextContent();
        const items = textContent.items as any[];
        const styles = (textContent.styles as Record<string, any>) || {};

        if (items && items.length > 0) {
          // 2. Resolve real font names and bold weights from page.commonObjs
          const resolvedFontMap: Record<
            string,
            { family: string; category: 'sans' | 'serif' | 'mono'; isBold: boolean; isItalic: boolean }
          > = {};

          for (const item of items) {
            const fn = item.fontName;
            if (fn && !resolvedFontMap[fn]) {
              let realFontName = '';
              let objBold = false;
              let objItalic = false;

              if (page.commonObjs && typeof page.commonObjs.has === 'function' && page.commonObjs.has(fn)) {
                try {
                  const fontObj = page.commonObjs.get(fn);
                  realFontName = fontObj?.name || fontObj?.loadedName || fontObj?.fallbackName || '';
                  if (fontObj?.bold || fontObj?.black) objBold = true;
                  if (fontObj?.italic) objItalic = true;
                } catch (e) {
                  // Ignore
                }
              }

              if (!realFontName) {
                realFontName = styles[fn]?.fontFamily || fn || '';
              }

              const parsed = parseFontInfo(realFontName);
              if (objBold) parsed.isBold = true;
              if (objItalic) parsed.isItalic = true;

              resolvedFontMap[fn] = parsed;
            }
          }

          const validItems = items.filter((it) => it.str && it.str.trim().length > 0);
          const clusteredLines = clusterLinesAndColumns(validItems);

          clusteredLines.forEach((lineItems, lineIdx) => {
            const assembled = assembleLineAdaptive(lineItems, resolvedFontMap);
            if (!assembled.text) return;

            const ascent = assembled.fontSize * 0.85;
            const descent = assembled.fontSize * 0.25;
            const lineBoxHeight = ascent + descent;

            // Sample underlying background color using the high-DPI rendered canvas
            const sampledBg = sampleCanvasBgColor(
              canvas,
              assembled.xPt,
              assembled.yPt,
              assembled.widthPt,
              assembled.fontSize,
              unscaledViewport.width,
              unscaledViewport.height
            );

            // Sample true text ink color directly from the rendered canvas!
            const sampledTextColor = sampleCanvasTextColor(
              canvas,
              assembled.xPt,
              assembled.yPt,
              assembled.widthPt,
              assembled.fontSize,
              unscaledViewport.width,
              unscaledViewport.height,
              sampledBg
            );

            const xPercent = (assembled.xPt / unscaledViewport.width) * 100;
            const topPt = unscaledViewport.height - (assembled.yPt + ascent);
            const yPercent = (topPt / unscaledViewport.height) * 100;
            const widthPercent = (assembled.widthPt / unscaledViewport.width) * 100;
            const heightPercent = (lineBoxHeight / unscaledViewport.height) * 100;

            allBlocks.push({
              id: `block-${p - 1}-${lineIdx}-${Date.now()}`,
              pageIndex: p - 1,
              originalText: assembled.text,
              currentText: assembled.text,
              x: Math.max(0, Math.min(99, xPercent)),
              y: Math.max(0, Math.min(99, yPercent)),
              width: Math.max(2, Math.min(100 - xPercent, widthPercent)),
              height: Math.max(1.5, Math.min(100 - yPercent, heightPercent)),
              fontSize: assembled.fontSize,
              originalFontSize: assembled.fontSize,
              xPt: assembled.xPt,
              yPt: assembled.yPt,
              widthPt: assembled.widthPt,
              heightPt: lineBoxHeight,
              isEdited: false,
              color: sampledTextColor,
              originalColor: sampledTextColor,
              bgColor: sampledBg,
              fontFamily: assembled.fontFamily,
              originalFontFamily: assembled.fontFamily,
              fontCategory: assembled.fontCategory,
              isBold: assembled.isBold,
              originalIsBold: assembled.isBold,
              isItalic: assembled.isItalic,
              originalIsItalic: assembled.isItalic,
            });
          });
        }
      }

      setPageDimensionsList(dimsList);
      if (dimsList[0]) setPageDimensions(dimsList[0]);
      setPageThumbnails(thumbs);
      setRecognizedBlocks(allBlocks);
      setHistory([JSON.parse(JSON.stringify(allBlocks))]);
      setHistoryIndex(0);
    } catch (err) {
      console.error('Error processing PDF:', err);
      setError('Unable to parse document layers. Please ensure the PDF is not password protected.');
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file || file.type !== 'application/pdf') {
      setError('Please select a valid PDF file (.pdf).');
      return;
    }

    setIsLoadingPdf(true);
    setError(null);
    setFileName(file.name);
    setAnnotations([]);
    setSelectedAnnotationId(null);
    setSelectedBlockId(null);
    setDownloadUrl(null);
    setExportSuccess(false);

    try {
      const buffer = await file.arrayBuffer();
      setPdfBuffer(buffer);

      const pdfDoc = await PDFDocument.load(buffer.slice(0), { ignoreEncryption: false });
      const pages = pdfDoc.getPages();
      setPageCount(pages.length);
      setCurrentPage(1);

      if (pages.length > 0) {
        const { width, height } = pages[0].getSize();
        setPageDimensions({ width, height });
      }

      await processPdfDocument(buffer);
    } catch (err: any) {
      console.error('Failed to load PDF file:', err);
      setError('Unable to load PDF file.');
    } finally {
      setIsLoadingPdf(false);
    }
  };

  // Find & Replace
  const handleFindAndReplace = (replaceAll = false) => {
    if (!findQuery.trim()) return;
    let count = 0;
    const query = findQuery.toLowerCase();

    setRecognizedBlocks((prev) =>
      prev.map((block) => {
        if (!replaceAll && count > 0) return block;
        if (block.currentText.toLowerCase().includes(query)) {
          count++;
          const regex = new RegExp(findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
          const updated = block.currentText.replace(regex, replaceQuery);
          return { ...block, currentText: updated, isEdited: true };
        }
        return block;
      })
    );
    setReplaceCount(count);
  };

  // Immediate State Update: Marks block as edited so font and color changes apply live
  const updateTextBlock = (
    id: string,
    updates: Partial<DetectedTextBlock>,
    saveToHistory: boolean = false
  ) => {
    setRecognizedBlocks((prev) => {
      const updated = prev.map((b) => {
        if (b.id === id) {
          const isChanged =
            updates.currentText !== undefined
              ? updates.currentText !== b.originalText
              : true;
          return { ...b, ...updates, isEdited: isChanged };
        }
        return b;
      });
      if (saveToHistory) {
        pushHistory(updated);
      }
      return updated;
    });
  };

  // Erase / Delete Selected Text Block
  const deleteTextBlock = (id: string) => {
    setRecognizedBlocks((prev) => {
      const updated = prev.map((b) => {
        if (b.id === id) {
          return { ...b, isDeleted: true, isEdited: true };
        }
        return b;
      });
      pushHistory(updated);
      return updated;
    });
    if (selectedBlockId === id) setSelectedBlockId(null);
    if (activeEditingBlockId === id) setActiveEditingBlockId(null);
  };

  // Reset text block to pristine original PDF state
  const resetTextBlock = (id: string) => {
    setRecognizedBlocks((prev) => {
      const updated = prev.map((b) =>
        b.id === id
          ? {
              ...b,
              currentText: b.originalText,
              isEdited: false,
              isDeleted: false,
              color: b.originalColor || (getLuminance(b.bgColor) < 0.48 ? '#FFFFFF' : '#1D1D1F'),
              isBold: b.originalIsBold ?? false,
              isItalic: b.originalIsItalic ?? false,
              isUnderline: false,
              isStrikethrough: false,
              textAlign: 'left' as const,
              highlightColor: undefined,
              fontFamily: b.originalFontFamily || b.fontFamily,
              fontSize: b.originalFontSize || b.fontSize,
            }
          : b
      );
      pushHistory(updated);
      return updated;
    });
  };

  // Add New Custom Text Box Anywhere on Document
  const addNewTextBlock = () => {
    const currentDim = pageDimensionsList[currentPage - 1] || pageDimensions;
    const newId = `custom-text-${Date.now()}`;
    const fontSize = 14;
    const ascent = fontSize * 0.85;
    const descent = fontSize * 0.25;
    const lineBoxHeight = ascent + descent;

    const xPt = currentDim.width * 0.25;
    const yPt = currentDim.height * 0.55;
    const widthPt = currentDim.width * 0.5;

    const xPercent = (xPt / currentDim.width) * 100;
    const topPt = currentDim.height - (yPt + ascent);
    const yPercent = (topPt / currentDim.height) * 100;
    const widthPercent = (widthPt / currentDim.width) * 100;
    const heightPercent = (lineBoxHeight / currentDim.height) * 100;

    const newBlock: DetectedTextBlock = {
      id: newId,
      pageIndex: currentPage - 1,
      originalText: '',
      currentText: 'Double click to edit text',
      x: Math.max(0, Math.min(95, xPercent)),
      y: Math.max(0, Math.min(95, yPercent)),
      width: Math.max(10, Math.min(90, widthPercent)),
      height: Math.max(2, Math.min(20, heightPercent)),
      fontSize,
      originalFontSize: fontSize,
      xPt,
      yPt,
      widthPt,
      heightPt: lineBoxHeight,
      isEdited: true,
      color: '#1D1D1F',
      originalColor: '#1D1D1F',
      bgColor: '#FFFFFF',
      fontFamily: 'Helvetica',
      originalFontFamily: 'Helvetica',
      fontCategory: 'sans',
      isBold: false,
      originalIsBold: false,
      isItalic: false,
      originalIsItalic: false,
      isCustomInserted: true,
    };

    const nextBlocks = [...recognizedBlocks, newBlock];
    setRecognizedBlocks(nextBlocks);
    setSelectedBlockId(newId);
    setActiveEditingBlockId(newId);
    pushHistory(nextBlocks);
  };

  // Add Annotations
  const addAnnotation = (
    type: PlacedAnnotation['type'],
    extra: Partial<PlacedAnnotation> = {}
  ) => {
    const newAnn: PlacedAnnotation = {
      id: `${type}-${Date.now()}`,
      pageIndex: currentPage - 1,
      type,
      x: 35,
      y: 45,
      width: type === 'whiteout' || type === 'redact' ? 25 : type === 'stamp' ? 28 : 20,
      height: type === 'whiteout' || type === 'redact' ? 4 : type === 'stamp' ? 9 : 8,
      text: type === 'text' ? 'New Text Field' : undefined,
      fontSize: 14,
      fontFamily: 'Helvetica',
      color: '#1D1D1F',
      ...extra,
    };
    setAnnotations((prev) => [...prev, newAnn]);
    setSelectedAnnotationId(newAnn.id);
  };

  const addStamp = (label: string, color: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 140;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    ctx.fillStyle = color;
    ctx.font = 'bold 36px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2);

    addAnnotation('stamp', {
      dataUrl: canvas.toDataURL('image/png'),
      label,
      width: 26,
      height: 9,
    });
  };

  // Signature Pad Handlers
  const startSigDraw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    isDrawingRef.current = true;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    ctx.strokeStyle = sigInkColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
  };

  const moveSigDraw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawingRef.current) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopSigDraw = () => {
    isDrawingRef.current = false;
  };

  const applySignature = () => {
    let dataUrl: string | null = null;
    if (sigMode === 'draw') {
      const canvas = sigCanvasRef.current;
      if (canvas) dataUrl = canvas.toDataURL('image/png');
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = 500;
      canvas.height = 140;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = sigInkColor;
        ctx.font = 'italic 52px "Caveat", "Brush Script MT", cursive, Georgia';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(typedSigName || 'Signature', canvas.width / 2, canvas.height / 2);
        dataUrl = canvas.toDataURL('image/png');
      }
    }
    if (dataUrl) addAnnotation('signature', { dataUrl, width: 28, height: 10 });
    setShowSigModal(false);
  };

  // Robust Vector PDF Export Engine with Automatic Direct Browser Download
  const exportModifiedPdf = async () => {
    if (!pdfBuffer) return;
    setIsExporting(true);
    setError(null);

    try {
      const pdfDoc = await PDFDocument.load(pdfBuffer.slice(0), { ignoreEncryption: false });
      const pages = pdfDoc.getPages();

      pdfDoc.registerFontkit(fontkit);

      // Embed Standard 14 PDF vector fonts
      const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const helveticaOblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
      const helveticaBoldOblique = await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique);

      const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
      const timesRomanBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
      const timesRomanItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
      const timesRomanBoldItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanBoldItalic);

      const courier = await pdfDoc.embedFont(StandardFonts.Courier);
      const courierBold = await pdfDoc.embedFont(StandardFonts.CourierBold);
      const courierOblique = await pdfDoc.embedFont(StandardFonts.CourierOblique);
      const courierBoldOblique = await pdfDoc.embedFont(StandardFonts.CourierBoldOblique);

      // Cache custom embedded fonts in this document instance
      const embeddedCustomFonts = new Map<string, any>();

      // 1. Burn In-Place Edited Text Blocks using the sampled/custom Background Color
      for (const block of recognizedBlocks) {
        if ((block.isEdited || block.isDeleted) && block.pageIndex < pages.length) {
          const targetPage = pages[block.pageIndex];
          const fontSize = block.fontSize || 12;

          // Decompose background color to RGB
          const bgHex = (block.bgColor || '#FFFFFF').replace('#', '');
          const bgR = parseInt(bgHex.substring(0, 2), 16) / 255 || 1;
          const bgG = parseInt(bgHex.substring(2, 4), 16) / 255 || 1;
          const bgB = parseInt(bgHex.substring(4, 6), 16) / 255 || 1;

          // Resolve font: try downloading custom font if web font, else use standard 14 matrix
          let font: any = null;
          const fontCacheKey = `${block.fontFamily}-${block.isBold ? 'b' : 'n'}-${block.isItalic ? 'i' : 'n'}`;

          if (embeddedCustomFonts.has(fontCacheKey)) {
            font = embeddedCustomFonts.get(fontCacheKey);
          } else {
            const fontBytes = await getFontBytes(block.fontFamily, block.isBold, block.isItalic);
            if (fontBytes) {
              try {
                const custom = await pdfDoc.embedFont(fontBytes);
                embeddedCustomFonts.set(fontCacheKey, custom);
                font = custom;
              } catch (e) {
                console.warn('Failed embedding custom font bytes, falling back to standard', e);
              }
            }
          }

          // Fallback to Standard 14 matrix if custom font wasn't embedded
          if (!font) {
            if (block.fontCategory === 'serif') {
              if (block.isBold && block.isItalic) font = timesRomanBoldItalic;
              else if (block.isBold) font = timesRomanBold;
              else if (block.isItalic) font = timesRomanItalic;
              else font = timesRoman;
            } else if (block.fontCategory === 'mono') {
              if (block.isBold && block.isItalic) font = courierBoldOblique;
              else if (block.isBold) font = courierBold;
              else if (block.isItalic) font = courierOblique;
              else font = courier;
            } else {
              if (block.isBold && block.isItalic) font = helveticaBoldOblique;
              else if (block.isBold) font = helveticaBold;
              else if (block.isItalic) font = helveticaOblique;
              else font = helvetica;
            }
          }

          const safeText = sanitizeForPdf(block.currentText);
          const textWidth = font.widthOfTextAtSize(safeText || ' ', fontSize);
          const maskWidth = Math.max(block.widthPt + 4, textWidth + 6);
          const ascent = fontSize * 0.85;
          const descent = fontSize * 0.25;

          // Always draw background erasure mask unless it's a freshly inserted text box
          if (!block.isCustomInserted) {
            targetPage.drawRectangle({
              x: Math.max(0, block.xPt - 2),
              y: Math.max(0, block.yPt - descent),
              width: maskWidth,
              height: ascent + descent,
              color: rgb(bgR, bgG, bgB),
            });
          }

          // If block is deleted or has no text, skip drawing replacement text
          if (block.isDeleted || !safeText) {
            continue;
          }

          // Compute horizontal alignment offset
          let drawX = block.xPt;
          if (block.textAlign === 'center') {
            drawX = block.xPt + Math.max(0, (block.widthPt - textWidth) / 2);
          } else if (block.textAlign === 'right') {
            drawX = block.xPt + Math.max(0, block.widthPt - textWidth);
          }

          // Background / text highlighter
          if (block.highlightColor && block.highlightColor !== 'transparent') {
            const hlHex = block.highlightColor.replace('#', '');
            if (hlHex.length === 6) {
              const hlR = parseInt(hlHex.substring(0, 2), 16) / 255 || 1;
              const hlG = parseInt(hlHex.substring(2, 4), 16) / 255 || 1;
              const hlB = parseInt(hlHex.substring(4, 6), 16) / 255 || 0;
              targetPage.drawRectangle({
                x: drawX - 1,
                y: Math.max(0, block.yPt - descent),
                width: textWidth + 2,
                height: ascent + descent,
                color: rgb(hlR, hlG, hlB),
                opacity: 0.45,
              });
            }
          }

          const hex = (block.color || '#000000').replace('#', '');
          const r = parseInt(hex.substring(0, 2), 16) / 255 || 0;
          const g = parseInt(hex.substring(2, 4), 16) / 255 || 0;
          const b = parseInt(hex.substring(4, 6), 16) / 255 || 0;

          targetPage.drawText(safeText, {
            x: drawX,
            y: block.yPt,
            size: fontSize,
            font,
            color: rgb(r, g, b),
          });

          // Underline vector stroke
          if (block.isUnderline) {
            const lineThickness = Math.max(0.75, fontSize * 0.05);
            const lineY = block.yPt - Math.max(1, fontSize * 0.12);
            targetPage.drawLine({
              start: { x: drawX, y: lineY },
              end: { x: drawX + textWidth, y: lineY },
              thickness: lineThickness,
              color: rgb(r, g, b),
            });
          }

          // Strikethrough vector stroke
          if (block.isStrikethrough) {
            const lineThickness = Math.max(0.75, fontSize * 0.05);
            const lineY = block.yPt + ascent * 0.38;
            targetPage.drawLine({
              start: { x: drawX, y: lineY },
              end: { x: drawX + textWidth, y: lineY },
              thickness: lineThickness,
              color: rgb(r, g, b),
            });
          }
        }
      }

      // 2. Burn Added Annotations, Whiteouts & Stamps
      for (const ann of annotations) {
        if (ann.pageIndex < pages.length) {
          const targetPage = pages[ann.pageIndex];
          const { width, height } = targetPage.getSize();

          const annWidthPt = (ann.width / 100) * width;
          const annHeightPt = (ann.height / 100) * height;
          const annXPt = (ann.x / 100) * width;
          const annYPt = height - (ann.y / 100) * height - annHeightPt;

          if (ann.type === 'whiteout' || ann.type === 'redact') {
            const isWhiteout = ann.type === 'whiteout';
            targetPage.drawRectangle({
              x: annXPt,
              y: annYPt,
              width: annWidthPt,
              height: annHeightPt,
              color: isWhiteout ? rgb(1, 1, 1) : rgb(0, 0, 0),
            });
          } else if (ann.type === 'text' && ann.text) {
            const font = ann.isBold ? helveticaBold : helvetica;
            const hex = (ann.color || '#000000').replace('#', '');
            const r = parseInt(hex.substring(0, 2), 16) / 255 || 0;
            const g = parseInt(hex.substring(2, 4), 16) / 255 || 0;
            const b = parseInt(hex.substring(4, 6), 16) / 255 || 0;

            const safeText = sanitizeForPdf(ann.text);
            targetPage.drawText(safeText, {
              x: annXPt,
              y: annYPt + 2,
              size: ann.fontSize || 14,
              font,
              color: rgb(r, g, b),
            });
          } else if (ann.dataUrl) {
            const base64 = ann.dataUrl.split(',')[1];
            if (base64) {
              const binary = atob(base64);
              const bytes = new Uint8Array(binary.length);
              for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
              }
              const image = await pdfDoc.embedPng(bytes);
              targetPage.drawImage(image, {
                x: annXPt,
                y: annYPt,
                width: annWidthPt,
                height: annHeightPt,
              });
            }
          }
        }
      }

      const modifiedBytes = await pdfDoc.save();
      const blob = new Blob([modifiedBytes as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setExportSuccess(true);

      // AUTOMATIC DIRECT FILE DOWNLOAD TRIGGER: Downloads file straight to user's device
      const downloadLink = document.createElement('a');
      downloadLink.href = url;
      downloadLink.download = `edited-${fileName || 'document.pdf'}`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      setTimeout(() => {
        if (document.body.contains(downloadLink)) {
          document.body.removeChild(downloadLink);
        }
      }, 250);
    } catch (err: any) {
      console.error('Failed to export PDF:', err);
      setError('PDF export failed. Please check your text modifications.');
    } finally {
      setIsExporting(false);
    }
  };

  const currentPageBlocks = recognizedBlocks.filter((b) => b.pageIndex === currentPage - 1);
  const currentPageAnnotations = annotations.filter((a) => a.pageIndex === currentPage - 1);
  const selectedBlock = recognizedBlocks.find((b) => b.id === selectedBlockId);
  const editedBlocksCount = recognizedBlocks.filter((b) => b.isEdited).length;
  const filteredSidebarBlocks = currentPageBlocks.filter(
    (b) =>
      !sidebarSearch.trim() ||
      b.currentText.toLowerCase().includes(sidebarSearch.toLowerCase()) ||
      b.originalText.toLowerCase().includes(sidebarSearch.toLowerCase())
  );

  // ── LEFT INPUTS PANEL (STUDIO CONTROLS) ───────────────────────────────────
  const inputsPanel = (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans">
      {!pdfBuffer ? (
        /* PROFESSIONAL WELCOMING HERO DROPZONE */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFileUpload(file);
          }}
          className={`rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all ${
            isDragOver
              ? 'border-[#0071E3] bg-blue-50/50 ring-4 ring-blue-500/10'
              : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
          }`}
        >
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#0071E3] flex items-center justify-center mx-auto mb-4 shadow-2xs">
            <FileText className="w-8 h-8 stroke-[2.2]" />
          </div>

          <h3 className="apple-title-3 font-bold text-[#1D1D1F] mb-1.5">
            PDF Document Studio
          </h3>
          <p className="apple-subheadline text-[#6E6E73] max-w-sm mx-auto mb-6">
            Detect existing PDF text lines, edit content in place with auto-matched background
            fills, redact details, or sign contracts with zero cloud uploads.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoadingPdf}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white apple-headline font-semibold shadow-xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Upload size={16} />
            <span>{isLoadingPdf ? 'Loading Document...' : 'Choose PDF Document'}</span>
          </button>

          <div className="mt-8 pt-6 border-t border-slate-200/80 grid grid-cols-2 gap-3 text-left">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              <div>
                <strong className="block text-xs font-semibold text-[#1D1D1F]">
                  Air-Gapped Privacy
                </strong>
                <span className="text-[11px] text-[#86868B]">100% in-browser memory</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#0071E3] mt-0.5 shrink-0" />
              <div>
                <strong className="block text-xs font-semibold text-[#1D1D1F]">
                  Eyedropper Color Fill
                </strong>
                <span className="text-[11px] text-[#86868B]">Zero white-box cutouts</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ACTIVE DOCUMENT STUDIO CONTROLS */
        <div className="flex flex-col gap-3.5 flex-1">
          {/* Active File Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0071E3] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="truncate">
                <span className="apple-subheadline font-semibold text-[#1D1D1F] block truncate">
                  {fileName}
                </span>
                <span className="apple-caption-1 text-[#6E6E73]">
                  {recognizedBlocks.length} lines detected • {editedBlocksCount} edited
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#1D1D1F] text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer shrink-0"
              title="Replace document"
            >
              <Upload size={13} />
              <span className="hidden sm:inline">Change</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f);
              }}
              className="hidden"
            />
          </div>

          {/* Mode Switcher: Apple Segmented Control */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 font-sans text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setEditorMode('editText');
                setSelectedAnnotationId(null);
              }}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                editorMode === 'editText'
                  ? 'bg-white text-[#1D1D1F] shadow-xs'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              <Edit3 size={14} />
              <span>Edit Existing Text</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditorMode('annotate');
                setSelectedBlockId(null);
              }}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                editorMode === 'annotate'
                  ? 'bg-white text-[#1D1D1F] shadow-xs'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              <FileCheck size={14} />
              <span>Annotate &amp; Sign</span>
            </button>
          </div>

          {/* EDIT EXISTING TEXT CONTROLS */}
          {editorMode === 'editText' && (
            <div className="space-y-3">
              {/* Quick Guidance Card */}
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-[#0071E3]">
                  <Edit3 size={13} />
                  <span>Interactive In-Place Typing</span>
                </div>
                <p className="text-[#1D1D1F] text-[11px] leading-relaxed">
                  Click any text line on the PDF page to edit directly in place. All changes blend natively with 100% transparency.
                </p>
              </div>

              {/* Action: Insert New Text Box */}
              <button
                type="button"
                onClick={addNewTextBlock}
                className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-[#1D1D1F] border border-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus size={14} className="text-[#0071E3]" />
                <span>Insert New Text Box</span>
              </button>

              {/* Detected Lines on Current Page */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="apple-caption-1 font-semibold uppercase tracking-wider text-[#6E6E73] block">
                    Page {currentPage} Lines ({currentPageBlocks.length})
                  </span>
                  {editedBlocksCount > 0 && (
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      {editedBlocksCount} edited
                    </span>
                  )}
                </div>

                {/* Search Filter for Lines */}
                <div className="relative">
                  <Search size={12} className="absolute left-2.5 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={sidebarSearch}
                    onChange={(e) => setSidebarSearch(e.target.value)}
                    placeholder="Filter lines on this page..."
                    className="w-full h-8 pl-7 pr-7 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0071E3]"
                  />
                  {sidebarSearch && (
                    <button
                      type="button"
                      onClick={() => setSidebarSearch('')}
                      className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                <div className="max-h-64 overflow-y-auto space-y-1 pr-1 no-scrollbar">
                  {filteredSidebarBlocks.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-400">
                      No matching lines found.
                    </div>
                  ) : (
                    filteredSidebarBlocks.map((b) => (
                      <div
                        key={b.id}
                        onClick={() => {
                          if (b.isDeleted) return;
                          setSelectedBlockId(b.id);
                          setActiveEditingBlockId(b.id);
                        }}
                        onMouseEnter={() => setHoveredBlockId(b.id)}
                        onMouseLeave={() => setHoveredBlockId(null)}
                        className={`p-2 rounded-lg border text-xs cursor-pointer transition-all flex items-center justify-between gap-2 ${
                          b.isDeleted
                            ? 'bg-rose-50/50 border-rose-200 text-slate-400 opacity-75'
                            : selectedBlockId === b.id
                            ? 'bg-blue-50 border-[#0071E3] text-[#1D1D1F] font-semibold'
                            : b.isEdited
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-[#1D1D1F]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 truncate flex-1 min-w-0">
                          <span
                            style={{ color: b.isDeleted ? '#94A3B8' : b.color }}
                            className="font-mono text-[10px] font-bold shrink-0"
                          >
                            Aa
                          </span>
                          <div className="truncate">
                            <span
                              className={`truncate block font-medium ${
                                b.isDeleted ? 'line-through text-slate-400' : ''
                              }`}
                            >
                              {b.currentText || '(empty)'}
                            </span>
                            <span className="text-[10px] text-[#86868B] block truncate">
                              {b.fontFamily} • {b.fontSize} pt
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {b.isDeleted ? (
                            <>
                              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
                                Deleted
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateTextBlock(b.id, { isDeleted: false });
                                }}
                                className="p-1 rounded hover:bg-emerald-100 text-emerald-700 transition-colors"
                                title="Restore this line"
                              >
                                <RotateCcw size={11} />
                              </button>
                            </>
                          ) : b.isCustomInserted ? (
                            <>
                              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                                New
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteTextBlock(b.id);
                                }}
                                className="p-1 rounded hover:bg-rose-100 text-rose-600 transition-colors"
                                title="Remove text box"
                              >
                                <Trash2 size={11} />
                              </button>
                            </>
                          ) : b.isEdited ? (
                            <>
                              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                Edited
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  resetTextBlock(b.id);
                                }}
                                className="p-1 rounded hover:bg-slate-200 text-slate-600 transition-colors"
                                title="Reset to original text"
                              >
                                <RotateCcw size={11} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteTextBlock(b.id);
                                }}
                                className="p-1 rounded hover:bg-rose-100 text-rose-600 transition-colors"
                                title="Delete line"
                              >
                                <Trash2 size={11} />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteTextBlock(b.id);
                              }}
                              className="p-1 rounded hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition-colors"
                              title="Delete line"
                            >
                              <Trash2 size={11} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Pages Quick Selector */}
              {pageCount > 1 && (
                <div className="pt-2 border-t border-slate-200 space-y-1.5">
                  <span className="apple-caption-1 font-semibold uppercase tracking-wider text-[#6E6E73] block">
                    Jump to Page
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {Array.from({ length: pageCount }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setActiveEditingBlockId(null);
                          setSelectedBlockId(null);
                          setCurrentPage(idx + 1);
                        }}
                        className={`p-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                          currentPage === idx + 1
                            ? 'bg-[#0071E3] text-white border-[#0071E3] shadow-2xs'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-[#1D1D1F]'
                        }`}
                      >
                        P. {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ANNOTATE & SIGN CONTROLS */}
          {editorMode === 'annotate' && (
            <div className="space-y-3">
              <span className="apple-caption-1 font-semibold uppercase tracking-wider text-[#6E6E73] block">
                Add Overlays &amp; Signatures
              </span>

              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => addAnnotation('text')}
                  className="p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-medium bg-slate-50 hover:bg-slate-100 text-[#1D1D1F] border border-slate-200 transition-all cursor-pointer"
                >
                  <Type size={16} />
                  <span className="text-[10px]">+ Text Box</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSigModal(true)}
                  className="p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-medium bg-slate-50 hover:bg-slate-100 text-[#1D1D1F] border border-slate-200 transition-all cursor-pointer"
                >
                  <FileCheck size={16} />
                  <span className="text-[10px]">Signature</span>
                </button>

                <button
                  type="button"
                  onClick={() => addAnnotation('whiteout')}
                  className="p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-medium bg-slate-50 hover:bg-slate-100 text-[#1D1D1F] border border-slate-200 transition-all cursor-pointer"
                >
                  <Eraser size={16} />
                  <span className="text-[10px]">Whiteout</span>
                </button>

                <button
                  type="button"
                  onClick={() => addAnnotation('redact')}
                  className="p-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-medium bg-slate-50 hover:bg-slate-100 text-[#1D1D1F] border border-slate-200 transition-all cursor-pointer"
                >
                  <div className="w-3.5 h-3.5 bg-[#1D1D1F] rounded-xs" />
                  <span className="text-[10px]">Redact</span>
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="text-[11px] font-semibold text-[#6E6E73] block">
                  Business Stamps
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => addStamp('APPROVED', '#34C759')}
                    className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100 transition-colors"
                  >
                    + APPROVED
                  </button>
                  <button
                    type="button"
                    onClick={() => addStamp('CONFIDENTIAL', '#FF3B30')}
                    className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-rose-50 text-rose-700 border border-rose-300 hover:bg-rose-100 transition-colors"
                  >
                    + CONFIDENTIAL
                  </button>
                  <button
                    type="button"
                    onClick={() => addStamp('PAID', '#0071E3')}
                    className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 border border-blue-300 hover:bg-blue-100 transition-colors"
                  >
                    + PAID
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Security Footer */}
      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#86868B]">
        <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
          <ShieldCheck size={14} className="stroke-[2.5]" />
          <span>Air-Gapped Client-Side Processing</span>
        </span>
        <span>Zero Cloud Uploads</span>
      </div>
    </div>
  );

  // ── RIGHT RESULT PANEL (INTERACTIVE PDF DOCUMENT STUDIO) ───────────────────
  const resultPanel = (
    <div
      onClick={() => {
        // Clicking outer canvas wrapper deselects text block
        setSelectedBlockId(null);
        setSelectedAnnotationId(null);
      }}
      className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 sm:p-5 flex flex-col gap-4 text-left font-sans"
    >
      {pdfBuffer && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-xs"
        >
          {/* Left clusters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* 1. History Group: Undo & Redo */}
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                className="w-7 h-7 rounded flex items-center justify-center text-slate-700 hover:text-black hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                title="Undo (Ctrl+Z)"
              >
                <RotateCcw size={13} />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                className="w-7 h-7 rounded flex items-center justify-center text-slate-700 hover:text-black hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                title="Redo (Ctrl+Y)"
              >
                <RotateCw size={13} />
              </button>
            </div>

            <div className="h-5 w-px bg-slate-200 mx-0.5 hidden sm:block" />

            {/* 2. Font Family & Size Group */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-0.5">
              <select
                disabled={!selectedBlock}
                value={selectedBlock?.fontFamily || 'Helvetica'}
                onChange={(e) => {
                  if (!selectedBlock) return;
                  const newFam = e.target.value;
                  loadGoogleFont(newFam);
                  updateTextBlock(selectedBlock.id, { fontFamily: newFam });
                }}
                className="h-7 px-2 bg-white border border-slate-200 rounded-md text-xs font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0071E3] disabled:opacity-40 cursor-pointer max-w-[125px]"
                title="Font Family"
              >
                {selectedBlock && (
                  <optgroup label="Detected">
                    <option value={selectedBlock.fontFamily}>{selectedBlock.fontFamily}</option>
                  </optgroup>
                )}
                <optgroup label="Standard Fonts">
                  <option value="Helvetica">Helvetica / Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Courier New">Courier New</option>
                  <option value="Georgia">Georgia</option>
                </optgroup>
                <optgroup label="Google Web Fonts">
                  <option value="Roboto">Roboto</option>
                  <option value="Open Sans">Open Sans</option>
                  <option value="Inter">Inter</option>
                  <option value="Montserrat">Montserrat</option>
                  <option value="Lato">Lato</option>
                  <option value="Poppins">Poppins</option>
                  <option value="Merriweather">Merriweather</option>
                  <option value="Playfair Display">Playfair Display</option>
                </optgroup>
              </select>

              {/* Font Size Stepper */}
              <div className="flex items-center bg-white border border-slate-200 rounded-md h-7">
                <button
                  type="button"
                  disabled={!selectedBlock}
                  onClick={() => {
                    if (!selectedBlock) return;
                    updateTextBlock(selectedBlock.id, {
                      fontSize: Math.max(6, Math.round((selectedBlock.fontSize - 1) * 10) / 10),
                    });
                  }}
                  className="w-5 h-full flex items-center justify-center text-slate-500 hover:text-black hover:bg-slate-100 rounded-l-md disabled:opacity-40 cursor-pointer font-bold"
                  title="Decrease Font Size"
                >
                  -
                </button>
                <input
                  type="number"
                  min="4"
                  max="144"
                  disabled={!selectedBlock}
                  value={fontSizeDraft !== null ? fontSizeDraft : (selectedBlock ? Math.round(selectedBlock.fontSize) : 12)}
                  onFocus={() => {
                    if (selectedBlock) {
                      setFontSizeDraft(Math.round(selectedBlock.fontSize).toString());
                    }
                  }}
                  onChange={(e) => {
                    let v = e.target.value;
                    if (/^0[0-9]/.test(v)) v = v.replace(/^0+/, '') || '0';
                    setFontSizeDraft(v);
                    const val = parseFloat(v);
                    if (!isNaN(val) && val >= 4 && val <= 144 && selectedBlock) {
                      updateTextBlock(selectedBlock.id, { fontSize: val });
                    }
                  }}
                  onBlur={() => {
                    if (fontSizeDraft !== null && selectedBlock) {
                      const val = parseFloat(fontSizeDraft);
                      const finalSize = !isNaN(val) ? Math.min(144, Math.max(4, val)) : 12;
                      updateTextBlock(selectedBlock.id, { fontSize: finalSize });
                    }
                    setFontSizeDraft(null);
                  }}
                  className="w-10 text-center text-xs font-semibold text-[#1D1D1F] tabular-nums bg-transparent border-0 focus:outline-none p-0 disabled:opacity-40"
                  title="Font Size (pt)"
                />
                <button
                  type="button"
                  disabled={!selectedBlock}
                  onClick={() => {
                    if (!selectedBlock) return;
                    updateTextBlock(selectedBlock.id, {
                      fontSize: Math.min(144, Math.round((selectedBlock.fontSize + 1) * 10) / 10),
                    });
                  }}
                  className="w-5 h-full flex items-center justify-center text-slate-500 hover:text-black hover:bg-slate-100 rounded-r-md disabled:opacity-40 cursor-pointer font-bold"
                  title="Increase Font Size"
                >
                  +
                </button>
              </div>
            </div>

            <div className="h-5 w-px bg-slate-200 mx-0.5 hidden sm:block" />

            {/* 3. Character Formatting: Bold, Italic, Underline, Strikethrough */}
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5">
              <button
                type="button"
                disabled={!selectedBlock}
                onClick={() => {
                  if (!selectedBlock) return;
                  updateTextBlock(selectedBlock.id, { isBold: !selectedBlock.isBold });
                }}
                className={`w-7 h-7 rounded flex items-center justify-center text-xs transition-colors cursor-pointer disabled:opacity-40 ${
                  selectedBlock?.isBold
                    ? 'bg-[#1D1D1F] text-white'
                    : 'text-slate-700 hover:bg-white hover:text-black'
                }`}
                title="Bold (Ctrl+B)"
              >
                <Bold size={13} />
              </button>
              <button
                type="button"
                disabled={!selectedBlock}
                onClick={() => {
                  if (!selectedBlock) return;
                  updateTextBlock(selectedBlock.id, { isItalic: !selectedBlock.isItalic });
                }}
                className={`w-7 h-7 rounded flex items-center justify-center text-xs transition-colors cursor-pointer disabled:opacity-40 ${
                  selectedBlock?.isItalic
                    ? 'bg-[#1D1D1F] text-white'
                    : 'text-slate-700 hover:bg-white hover:text-black'
                }`}
                title="Italic (Ctrl+I)"
              >
                <Italic size={13} />
              </button>
              <button
                type="button"
                disabled={!selectedBlock}
                onClick={() => {
                  if (!selectedBlock) return;
                  updateTextBlock(selectedBlock.id, { isUnderline: !selectedBlock.isUnderline });
                }}
                className={`w-7 h-7 rounded flex items-center justify-center text-xs transition-colors cursor-pointer disabled:opacity-40 ${
                  selectedBlock?.isUnderline
                    ? 'bg-[#1D1D1F] text-white'
                    : 'text-slate-700 hover:bg-white hover:text-black'
                }`}
                title="Underline (Ctrl+U)"
              >
                <Underline size={13} />
              </button>
              <button
                type="button"
                disabled={!selectedBlock}
                onClick={() => {
                  if (!selectedBlock) return;
                  updateTextBlock(selectedBlock.id, { isStrikethrough: !selectedBlock.isStrikethrough });
                }}
                className={`w-7 h-7 rounded flex items-center justify-center text-xs transition-colors cursor-pointer disabled:opacity-40 ${
                  selectedBlock?.isStrikethrough
                    ? 'bg-[#1D1D1F] text-white'
                    : 'text-slate-700 hover:bg-white hover:text-black'
                }`}
                title="Strikethrough"
              >
                <Strikethrough size={13} />
              </button>
            </div>

            <div className="h-5 w-px bg-slate-200 mx-0.5 hidden sm:block" />

            {/* 4. Color & Highlighter Marker */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2 h-8">
              {/* Text Ink Color */}
              <label className="flex items-center gap-1 cursor-pointer" title="Font Text Color">
                <span className="text-[11px] font-bold text-slate-700">A</span>
                <span
                  style={{ backgroundColor: selectedBlock?.color || '#1D1D1F' }}
                  className="w-3.5 h-3.5 rounded-full border border-slate-300 block"
                />
                <input
                  type="color"
                  disabled={!selectedBlock}
                  value={
                    selectedBlock?.color?.startsWith('#') && selectedBlock.color.length === 7
                      ? selectedBlock.color
                      : '#1D1D1F'
                  }
                  onChange={(e) => {
                    if (!selectedBlock) return;
                    updateTextBlock(selectedBlock.id, { color: e.target.value });
                  }}
                  className="sr-only"
                />
              </label>

              <div className="h-4 w-px bg-slate-200" />

              {/* Text Highlighter Marker */}
              <div className="flex items-center gap-0.5" title="Text Highlighter Color">
                <Highlighter size={12} className="text-slate-500 mr-0.5" />
                {[
                  { name: 'None', color: 'transparent' },
                  { name: 'Yellow', color: '#FEF08A' },
                  { name: 'Green', color: '#BBF7D0' },
                  { name: 'Cyan', color: '#BAE6FD' },
                  { name: 'Pink', color: '#FBCFE8' },
                  { name: 'Orange', color: '#FED7AA' },
                ].map((hl) => {
                  const isCurrent =
                    (!selectedBlock?.highlightColor && hl.color === 'transparent') ||
                    selectedBlock?.highlightColor === hl.color;
                  return (
                    <button
                      key={hl.name}
                      type="button"
                      disabled={!selectedBlock}
                      onClick={() => {
                        if (!selectedBlock) return;
                        updateTextBlock(selectedBlock.id, { highlightColor: hl.color });
                      }}
                      title={`Highlight: ${hl.name}`}
                      style={{ backgroundColor: hl.color === 'transparent' ? '#F1F5F9' : hl.color }}
                      className={`w-4 h-4 rounded-full border transition-all cursor-pointer disabled:opacity-30 ${
                        isCurrent
                          ? 'ring-1.5 ring-[#0071E3] scale-110 border-slate-500'
                          : 'border-slate-300 hover:scale-105'
                      }`}
                    >
                      {hl.color === 'transparent' && (
                        <span className="block text-[8px] text-slate-400 font-bold leading-none">/</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-5 w-px bg-slate-200 mx-0.5 hidden sm:block" />

            {/* 5. Text Alignment Group */}
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5">
              <button
                type="button"
                disabled={!selectedBlock}
                onClick={() => {
                  if (!selectedBlock) return;
                  updateTextBlock(selectedBlock.id, { textAlign: 'left' });
                }}
                className={`w-7 h-7 rounded flex items-center justify-center text-xs transition-colors cursor-pointer disabled:opacity-40 ${
                  !selectedBlock?.textAlign || selectedBlock?.textAlign === 'left'
                    ? 'bg-[#1D1D1F] text-white'
                    : 'text-slate-700 hover:bg-white hover:text-black'
                }`}
                title="Align Left"
              >
                <AlignLeft size={13} />
              </button>
              <button
                type="button"
                disabled={!selectedBlock}
                onClick={() => {
                  if (!selectedBlock) return;
                  updateTextBlock(selectedBlock.id, { textAlign: 'center' });
                }}
                className={`w-7 h-7 rounded flex items-center justify-center text-xs transition-colors cursor-pointer disabled:opacity-40 ${
                  selectedBlock?.textAlign === 'center'
                    ? 'bg-[#1D1D1F] text-white'
                    : 'text-slate-700 hover:bg-white hover:text-black'
                }`}
                title="Align Center"
              >
                <AlignCenter size={13} />
              </button>
              <button
                type="button"
                disabled={!selectedBlock}
                onClick={() => {
                  if (!selectedBlock) return;
                  updateTextBlock(selectedBlock.id, { textAlign: 'right' });
                }}
                className={`w-7 h-7 rounded flex items-center justify-center text-xs transition-colors cursor-pointer disabled:opacity-40 ${
                  selectedBlock?.textAlign === 'right'
                    ? 'bg-[#1D1D1F] text-white'
                    : 'text-slate-700 hover:bg-white hover:text-black'
                }`}
                title="Align Right"
              >
                <AlignRight size={13} />
              </button>
            </div>

            <div className="h-5 w-px bg-slate-200 mx-0.5 hidden sm:block" />

            {/* 6. Document Block Management: + Add Text Box, Delete & Revert */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={addNewTextBlock}
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#1D1D1F] font-semibold border border-slate-200 transition-colors cursor-pointer"
                title="Insert New Text Box on this page"
              >
                <Plus size={13} className="text-[#0071E3]" />
                <span>Add Text</span>
              </button>

              {selectedBlock && (
                <button
                  type="button"
                  onClick={() => deleteTextBlock(selectedBlock.id)}
                  className="inline-flex items-center gap-1 px-2 h-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold border border-rose-200 transition-colors cursor-pointer"
                  title="Delete this text line"
                >
                  <Trash2 size={13} />
                  <span>Delete</span>
                </button>
              )}

              {selectedBlock?.isEdited && !selectedBlock.isCustomInserted && (
                <button
                  type="button"
                  onClick={() => resetTextBlock(selectedBlock.id)}
                  className="inline-flex items-center gap-1 px-2 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium border border-slate-200 transition-colors cursor-pointer"
                  title="Revert back to original PDF text"
                >
                  <RotateCcw size={12} />
                  <span>Revert</span>
                </button>
              )}
            </div>
          </div>

          {/* Right clusters: Navigation, Zoom, Find, Download */}
          <div className="flex flex-wrap items-center gap-1.5 ml-auto">
            {/* Page Navigation */}
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => {
                  setActiveEditingBlockId(null);
                  setSelectedBlockId(null);
                  setCurrentPage((p) => Math.max(1, p - 1));
                }}
                className="px-2 py-1 rounded text-xs font-semibold text-[#1D1D1F] hover:bg-white disabled:opacity-30 transition-all cursor-pointer"
              >
                Prev
              </button>
              <span className="text-xs font-semibold text-[#1D1D1F] px-2 tabular-nums">
                {currentPage} / {pageCount || 1}
              </span>
              <button
                type="button"
                disabled={currentPage >= pageCount}
                onClick={() => {
                  setActiveEditingBlockId(null);
                  setSelectedBlockId(null);
                  setCurrentPage((p) => Math.min(pageCount, p + 1));
                }}
                className="px-2 py-1 rounded text-xs font-semibold text-[#1D1D1F] hover:bg-white disabled:opacity-30 transition-all cursor-pointer"
              >
                Next
              </button>
            </div>

            {/* Zoom Stepper */}
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.1) * 10) / 10))}
                className="p-1 rounded text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-white cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut size={13} />
              </button>
              <span className="text-[11px] font-semibold text-[#1D1D1F] px-1.5 tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.0, Math.round((z + 0.1) * 10) / 10))}
                className="p-1 rounded text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-white cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn size={13} />
              </button>
            </div>

            {/* Find & Replace Toggle */}
            <button
              type="button"
              onClick={() => setShowFindReplace(!showFindReplace)}
              className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                showFindReplace
                  ? 'bg-[#0071E3] text-white border-[#0071E3]'
                  : 'bg-white hover:bg-slate-100 text-[#1D1D1F] border-slate-200'
              }`}
              title="Find and replace text in document"
            >
              <Search size={13} />
              <span className="hidden md:inline">Find</span>
            </button>

            {/* Direct Download Button */}
            <button
              type="button"
              onClick={exportModifiedPdf}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold shadow-xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <Download size={13} />
              <span>{isExporting ? 'Exporting...' : 'Download PDF'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Find & Replace Bar (when opened) */}
      {pdfBuffer && showFindReplace && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={findQuery}
              onChange={(e) => setFindQuery(e.target.value)}
              placeholder="Find text in document..."
              className="flex-1 h-8 px-2.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0071E3]"
            />
            <input
              type="text"
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
              placeholder="Replace with..."
              className="flex-1 h-8 px-2.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0071E3]"
            />
            <button
              type="button"
              onClick={() => handleFindAndReplace(false)}
              className="px-3 h-8 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 font-semibold text-[#1D1D1F]"
            >
              Next
            </button>
            <button
              type="button"
              onClick={() => handleFindAndReplace(true)}
              className="px-3 h-8 rounded-lg bg-[#0071E3] hover:bg-[#0077ED] font-semibold text-white"
            >
              Replace All
            </button>
          </div>
          {replaceCount > 0 && (
            <span className="text-[11px] font-medium text-emerald-700 block">
              Successfully replaced {replaceCount} occurrence{replaceCount > 1 ? 's' : ''}!
            </span>
          )}
        </div>
      )}

      {/* Main Document Canvas Viewport */}
      {pdfBuffer ? (
        <div
          onClick={() => {
            // Deselect on blank background click
            setActiveEditingBlockId(null);
            setSelectedBlockId(null);
            setSelectedAnnotationId(null);
          }}
          className="flex-1 min-h-[480px] sm:min-h-[640px] bg-slate-100/70 rounded-xl p-3 sm:p-5 overflow-auto flex items-center justify-center border border-slate-200 cursor-default"
        >
          <div
            ref={pageContainerRef}
            onClick={(e) => {
              // Deselect if clicking on white page background directly
              if (e.target === e.currentTarget) {
                setActiveEditingBlockId(null);
                setSelectedBlockId(null);
                setSelectedAnnotationId(null);
              }
            }}
            style={{
              width: `${(pageDimensionsList[currentPage - 1]?.width || pageDimensions.width) * zoom}px`,
              maxWidth: '100%',
              aspectRatio: `${pageDimensionsList[currentPage - 1]?.width || pageDimensions.width} / ${pageDimensionsList[currentPage - 1]?.height || pageDimensions.height}`,
            }}
            className="relative bg-white shadow-md border border-slate-300 rounded-sm select-none"
          >
            {/* Live High-DPI Vector Canvas with In-Place Erasure */}
            <canvas
              ref={activeCanvasRef}
              className="w-full h-full object-contain pointer-events-none select-none block"
            />

            {/* IN-PLACE RECOGNIZED TEXT LAYER */}
            {currentPageBlocks.map((block) => {
              if (block.isDeleted) return null;

              const isSelected = selectedBlockId === block.id;
              const isEditing = activeEditingBlockId === block.id;
              const isHovered = hoveredBlockId === block.id;
              const onScreenFontSize = block.fontSize * containerScale;
              const textDecorationStyle =
                [block.isUnderline && 'underline', block.isStrikethrough && 'line-through']
                  .filter(Boolean)
                  .join(' ') || 'none';

              return (
                <div
                  key={block.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedBlockId(block.id);
                    setActiveEditingBlockId(block.id);
                    setSelectedAnnotationId(null);
                  }}
                  onMouseEnter={() => setHoveredBlockId(block.id)}
                  onMouseLeave={() => setHoveredBlockId(null)}
                  style={{
                    left: `${block.x}%`,
                    top: `${block.y}%`,
                    width: `${block.width}%`,
                    height: `${block.height}%`,
                  }}
                  className={`absolute cursor-text transition-all select-none ${
                    isSelected && !isEditing
                      ? 'outline outline-1 outline-[#0071E3] z-30'
                      : isHovered && !isEditing
                      ? 'outline outline-1 outline-dashed outline-[#0071E3]/50 z-20'
                      : 'outline-none z-10'
                  }`}
                  title={
                    block.isEdited
                      ? `Edited: "${block.currentText}" (Font: ${block.fontFamily} ${block.fontSize}pt)`
                      : `Click to edit: "${block.originalText}"`
                  }
                >
                  {isEditing ? (
                    <input
                      autoFocus
                      type="text"
                      value={block.currentText}
                      onChange={(e) => {
                        updateTextBlock(block.id, { currentText: e.target.value });
                      }}
                      onBlur={() => {
                        setActiveEditingBlockId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          setActiveEditingBlockId(null);
                        } else if (e.key === 'Escape') {
                          setActiveEditingBlockId(null);
                          setSelectedBlockId(null);
                        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
                          e.preventDefault();
                          updateTextBlock(block.id, { isBold: !block.isBold });
                        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
                          e.preventDefault();
                          updateTextBlock(block.id, { isItalic: !block.isItalic });
                        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
                          e.preventDefault();
                          updateTextBlock(block.id, { isUnderline: !block.isUnderline });
                        }
                      }}
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        width: 'max-content',
                        minWidth: '100%',
                        height: '100%',
                        fontSize: `${onScreenFontSize}px`,
                        fontFamily: `"${block.fontFamily}", system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif`,
                        fontWeight: block.isBold ? 700 : 400,
                        fontStyle: block.isItalic ? 'italic' : 'normal',
                        textAlign: block.textAlign || 'left',
                        textDecoration: textDecorationStyle,
                        color: block.color,
                        backgroundColor: block.highlightColor || 'transparent',
                        border: 'none',
                        outline: '1.5px solid #0071E3',
                        borderRadius: '2px',
                        padding: '0 2px',
                        margin: 0,
                        lineHeight: 1,
                        zIndex: 50,
                        boxSizing: 'border-box',
                      }}
                    />
                  ) : block.isEdited ? (
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        fontSize: `${onScreenFontSize}px`,
                        fontFamily: `"${block.fontFamily}", system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif`,
                        fontWeight: block.isBold ? 700 : 400,
                        fontStyle: block.isItalic ? 'italic' : 'normal',
                        textAlign: block.textAlign || 'left',
                        textDecoration: textDecorationStyle,
                        color: block.color,
                        backgroundColor: block.highlightColor || 'transparent',
                        lineHeight: 1,
                        minWidth: '100%',
                        width: 'max-content',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent:
                          block.textAlign === 'center'
                            ? 'center'
                            : block.textAlign === 'right'
                            ? 'flex-end'
                            : 'flex-start',
                        userSelect: 'none',
                        padding: '0 2px',
                      }}
                    >
                      {block.currentText}
                    </div>
                  ) : null}
                </div>
              );
            })}

            {/* Placed Annotations Layer */}
            {currentPageAnnotations.map((ann) => {
              const isSelected = selectedAnnotationId === ann.id;

              return (
                <div
                  key={ann.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedAnnotationId(selectedAnnotationId === ann.id ? null : ann.id);
                    setSelectedBlockId(null);
                  }}
                  style={{
                    left: `${ann.x}%`,
                    top: `${ann.y}%`,
                    width: `${ann.width}%`,
                    height: `${ann.height}%`,
                  }}
                  className={`absolute select-none cursor-move group transition-shadow z-30 ${
                    isSelected ? 'ring-2 ring-[#0071E3] shadow-md' : 'hover:ring-1 hover:ring-blue-300'
                  }`}
                >
                  {ann.type === 'whiteout' && (
                    <div className="w-full h-full bg-white border border-slate-200" />
                  )}

                  {ann.type === 'redact' && (
                    <div className="w-full h-full bg-[#1D1D1F] flex items-center justify-center">
                      <span className="text-[8px] font-mono font-bold text-white tracking-widest opacity-80">
                        REDACTED
                      </span>
                    </div>
                  )}

                  {ann.type === 'text' && (
                    <div
                      style={{
                        fontSize: `${(ann.fontSize || 14) * containerScale}px`,
                        fontFamily: ann.fontFamily,
                        color: ann.color,
                        fontWeight: ann.isBold ? 700 : 500,
                      }}
                      className="w-full h-full p-1 bg-white/90 border border-dashed border-[#0071E3] leading-tight select-none overflow-hidden"
                    >
                      {ann.text}
                    </div>
                  )}

                  {ann.dataUrl && (
                    <img
                      src={ann.dataUrl}
                      alt={ann.label || 'Annotation'}
                      className="w-full h-full object-contain pointer-events-none"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Empty Preview Placeholder */
        <div className="min-h-[480px] sm:min-h-[640px] rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-400 mb-4">
            <Layers className="w-7 h-7 stroke-[1.8]" />
          </div>
          <h4 className="apple-headline font-semibold text-[#1D1D1F] mb-1">
            No Document Loaded
          </h4>
          <p className="apple-subheadline text-[#6E6E73] max-w-sm mb-6">
            Upload a PDF file using the studio panel on the left to activate in-place text editing
            and tools.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D1D1F] hover:bg-black text-white text-xs font-semibold shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Upload size={14} />
            <span>Select PDF</span>
          </button>
        </div>
      )}

      {/* Export Success Banner */}
      {exportSuccess && downloadUrl && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-emerald-800 font-semibold">
            <Check size={16} className="text-emerald-600 stroke-[3]" />
            <span>PDF successfully compiled and downloaded to your device!</span>
          </div>
          <a
            href={downloadUrl}
            download={`edited-${fileName || 'document.pdf'}`}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors"
          >
            Download Again
          </a>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-[#FF3B30] text-xs font-semibold">
          {error}
        </div>
      )}
    </div>
  );

  // ── SEO GUIDE ACCORDION ───────────────────────────────────────────────────
  const guideSection = (
    <GuideAccordion
      title="Complete Guide to In-Place Online PDF Text Editing & Recognition"
      takeaways={EDIT_PDF_TAKEAWAYS}
    >
      <div className="space-y-4 text-xs sm:text-sm text-[#1D1D1F] leading-relaxed text-left">
        <p>
          SwiftKitHub&apos;s <strong>Universal PDF Document Studio</strong> delivers lossless,
          in-place text editing entirely within your client browser. Traditional web PDF tools
          rasterize pages into lossy images, stripping vector typography and blurring high-resolution
          exports. Our engine leverages WebAssembly and modern canvas transforms to detect native
          text baselines, allowing direct modification without compromising font clarity.
        </p>

        <h4 className="apple-headline font-semibold text-[#1D1D1F]">
          How In-Place Text Recognition Works
        </h4>
        <p>
          When you upload a document, our client parser inspects the PDF content streams, identifying
          character matrices, optical font weights, and coordinate baselines. By calculating
          proportional kerning thresholds, characters are stitched into natural words and phrases.
          Clicking any recognized text line allows you to update dates, numbers, or names directly.
        </p>

        <h4 className="apple-headline font-semibold text-[#1D1D1F]">
          Air-Gapped Client-Side Security Architecture
        </h4>
        <p>
          Unlike cloud-based PDF services that transfer sensitive invoices and contracts to remote
          servers, SwiftKitHub processes every byte locally inside your device&apos;s memory. Zero
          network telemetry or document data is transmitted, ensuring compliance with strict privacy
          regulations including HIPAA, GDPR, and enterprise confidentiality policies.
        </p>
      </div>
    </GuideAccordion>
  );

  return (
    <>
      <ToolPageTemplate
        route={route}
        mode="unit-order"
        onModeChange={() => {}}
        onReset={() => {
          setPdfBuffer(null);
          setFileName('');
          setPageThumbnails([]);
          setRecognizedBlocks([]);
          setAnnotations([]);
          setSelectedBlockId(null);
          setDownloadUrl(null);
          setExportSuccess(false);
        }}
        onShare={() => {
          if (typeof window !== 'undefined') {
            navigator.clipboard?.writeText(window.location.href);
          }
        }}
        showModeToggle={false}
        stickyHud={undefined}
        presetRow={undefined}
        inputsPanel={inputsPanel}
        resultPanel={resultPanel}
        recommendedRail={<RecommendedToolsRail />}
        guideSection={guideSection}
        relatedSection={<BentoSeoSection route={route} currencySymbol="" />}
      />

      {/* Signature Modal: Apple Squircle Dialog */}
      {showSigModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="apple-headline font-bold text-[#1D1D1F]">
                Create Digital Signature
              </span>
              <button
                type="button"
                onClick={() => setShowSigModal(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-[#86868B] hover:text-[#1D1D1F]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSigMode('draw')}
                className={`py-2 rounded-lg transition-all ${
                  sigMode === 'draw' ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#6E6E73]'
                }`}
              >
                Draw Signature
              </button>
              <button
                type="button"
                onClick={() => setSigMode('type')}
                className={`py-2 rounded-lg transition-all ${
                  sigMode === 'type' ? 'bg-white text-[#1D1D1F] shadow-xs' : 'text-[#6E6E73]'
                }`}
              >
                Type Signature
              </button>
            </div>

            {sigMode === 'draw' ? (
              <div className="space-y-2">
                <canvas
                  ref={sigCanvasRef}
                  width={400}
                  height={150}
                  onMouseDown={startSigDraw}
                  onMouseMove={moveSigDraw}
                  onMouseUp={stopSigDraw}
                  onTouchStart={startSigDraw}
                  onTouchMove={moveSigDraw}
                  onTouchEnd={stopSigDraw}
                  className="w-full h-36 border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50/50 cursor-crosshair touch-none"
                />
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#86868B]">Draw with mouse or trackpad</span>
                  <button
                    type="button"
                    onClick={() => {
                      const canvas = sigCanvasRef.current;
                      if (canvas) {
                        const ctx = canvas.getContext('2d');
                        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
                      }
                    }}
                    className="text-[#0071E3] hover:underline font-semibold"
                  >
                    Clear
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  value={typedSigName}
                  onChange={(e) => setTypedSigName(e.target.value)}
                  placeholder="Type full legal name..."
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 font-sans text-sm font-semibold text-[#1D1D1F] focus:outline-none focus:border-[#0071E3]"
                />
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <span style={{ color: sigInkColor }} className="text-3xl italic font-serif">
                    {typedSigName || 'Signature Preview'}
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowSigModal(false)}
                className="px-4 py-2 rounded-full text-xs font-semibold text-[#6E6E73] hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applySignature}
                className="px-5 py-2 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold text-xs shadow-xs transition-all active:scale-95"
              >
                Apply Signature
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EditPdfOnlinePage;
