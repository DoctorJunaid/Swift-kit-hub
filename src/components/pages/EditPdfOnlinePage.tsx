import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { GuideAccordion } from '../tool-template/GuideAccordion';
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
  let dominantFontSize = 12;
  const fontVotes: Record<string, number> = {};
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

    const itemFontSize = Math.round(Math.hypot(item.transform[0], item.transform[1])) || 12;
    if (itemFontSize > dominantFontSize) {
      dominantFontSize = itemFontSize;
    }

    if (i === 0) {
      text += str;
    } else {
      const prevItem = lineItems[i - 1];
      const prevX = prevItem.transform[4];
      const prevWidth = prevItem.width || 0;
      const currentX = item.transform[4];
      const gap = currentX - (prevX + prevWidth);

      // Adaptive space threshold: avoids splitting wide-tracked words
      const spaceThreshold = Math.max(dominantFontSize * 0.28, medianGap * 1.8);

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
  const [isLoadingPdf, setIsLoadingPdf] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  // Text Recognition State
  const [recognizedBlocks, setRecognizedBlocks] = useState<DetectedTextBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null);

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
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef<boolean>(false);

  // Keyboard Escape Handler: Allows immediate unhighlighting
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedBlockId(null);
        setSelectedAnnotationId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync on-screen scale with container width
  useEffect(() => {
    const updateScale = () => {
      if (pageContainerRef.current && pageDimensions.width > 0) {
        const clientW = pageContainerRef.current.clientWidth;
        setContainerScale(clientW / pageDimensions.width);
      }
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [pageDimensions.width, zoom, pageThumbnails]);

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
      const allBlocks: DetectedTextBlock[] = [];

      if (pdf.numPages > 0) {
        const firstPage = await pdf.getPage(1);
        const vp1 = firstPage.getViewport({ scale: 1.0 });
        setPageDimensions({ width: vp1.width, height: vp1.height });
      }

      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          thumbs.push(canvas.toDataURL('image/png'));
        }

        // 1. MUST load operator list so page.commonObjs is populated with real font metadata
        try {
          await page.getOperatorList();
        } catch (e) {
          console.warn('Operator list retrieval skipped', e);
        }

        // Text parsing with eyedropper background sampling
        const unscaledViewport = page.getViewport({ scale: 1.0 });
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

      setPageThumbnails(thumbs);
      setRecognizedBlocks(allBlocks);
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
  const updateTextBlock = (id: string, updates: Partial<DetectedTextBlock>) => {
    setRecognizedBlocks((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          return { ...b, ...updates, isEdited: true };
        }
        return b;
      })
    );
  };

  const resetTextBlock = (id: string) => {
    setRecognizedBlocks((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              currentText: b.originalText,
              isEdited: false,
              color: b.originalColor || (getLuminance(b.bgColor) < 0.48 ? '#FFFFFF' : '#1D1D1F'),
              isBold: b.originalIsBold ?? false,
              isItalic: b.originalIsItalic ?? false,
              fontFamily: b.originalFontFamily || b.fontFamily,
              fontSize: b.originalFontSize || b.fontSize,
            }
          : b
      )
    );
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
        if (block.isEdited && block.pageIndex < pages.length) {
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
          const textWidth = font.widthOfTextAtSize(safeText, fontSize);
          const maskWidth = Math.max(block.widthPt + 4, textWidth + 6);
          const ascent = fontSize * 0.85;
          const descent = fontSize * 0.25;

          targetPage.drawRectangle({
            x: Math.max(0, block.xPt - 2),
            y: Math.max(0, block.yPt - descent),
            width: maskWidth,
            height: ascent + descent,
            color: rgb(bgR, bgG, bgB),
          });

          const hex = (block.color || '#000000').replace('#', '');
          const r = parseInt(hex.substring(0, 2), 16) / 255 || 0;
          const g = parseInt(hex.substring(2, 4), 16) / 255 || 0;
          const b = parseInt(hex.substring(4, 6), 16) / 255 || 0;

          targetPage.drawText(safeText, {
            x: block.xPt,
            y: block.yPt,
            size: fontSize,
            font,
            color: rgb(r, g, b),
          });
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
            const font = ann.isBold
              ? helveticaBold
              : fontMap[ann.fontFamily || 'Helvetica'] || helvetica;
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
      const blob = new Blob([modifiedBytes], { type: 'application/pdf' });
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
              <div className="flex items-center justify-between">
                <span className="apple-caption-1 font-semibold uppercase tracking-wider text-[#6E6E73]">
                  In-Place Text Editor
                </span>
                <button
                  type="button"
                  onClick={() => setShowFindReplace(!showFindReplace)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0071E3] hover:underline"
                >
                  <Search size={13} />
                  <span>{showFindReplace ? 'Hide Search' : 'Find & Replace'}</span>
                </button>
              </div>

              {/* Expandable Find & Replace */}
              {showFindReplace && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={findQuery}
                      onChange={(e) => setFindQuery(e.target.value)}
                      placeholder="Find text in PDF..."
                      className="flex-1 h-8 px-2.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0071E3]"
                    />
                    <input
                      type="text"
                      value={replaceQuery}
                      onChange={(e) => setReplaceQuery(e.target.value)}
                      placeholder="Replace with..."
                      className="flex-1 h-8 px-2.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0071E3]"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] text-[#6E6E73]">
                      {replaceCount > 0 ? `Replaced ${replaceCount} matches` : 'Matches all pages'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleFindAndReplace(false)}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 font-medium text-[#1D1D1F]"
                      >
                        Next
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFindAndReplace(true)}
                        className="px-2.5 py-1 rounded-lg bg-[#0071E3] hover:bg-[#0077ED] font-semibold text-white"
                      >
                        Replace All
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Selected Block Inspector (Apple macOS Format Inspector Style) */}
              {selectedBlock ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="apple-caption-1 font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                      <Edit3 size={13} className="text-[#0071E3]" />
                      <span>Edit Selected Line</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {selectedBlock.isEdited && (
                        <button
                          type="button"
                          onClick={() => resetTextBlock(selectedBlock.id)}
                          className="text-[11px] font-medium text-[#FF3B30] hover:underline flex items-center gap-1 mr-1"
                        >
                          <RotateCcw size={11} />
                          <span>Reset</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedBlockId(null)}
                        className="p-1 rounded-md hover:bg-slate-200 text-[#6E6E73] hover:text-[#1D1D1F] transition-colors"
                        title="Deselect line (Esc)"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-[#6E6E73] block mb-1">
                      Text Content:
                    </label>
                    <textarea
                      rows={2}
                      value={selectedBlock.currentText}
                      onChange={(e) =>
                        updateTextBlock(selectedBlock.id, { currentText: e.target.value })
                      }
                      className="w-full p-2.5 rounded-xl bg-white border border-slate-300 text-xs font-medium text-[#1D1D1F] focus:outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-blue-500/15"
                    />
                  </div>

                  {/* Font Family / Typeface Segmented Control */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-[#6E6E73]">Typeface</span>
                      <span className="text-[10px] font-semibold text-[#0071E3] truncate max-w-[140px]" title={selectedBlock.fontFamily}>
                        {selectedBlock.fontFamily}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-200/80 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() =>
                          updateTextBlock(selectedBlock.id, {
                            fontFamily: 'Helvetica',
                            fontCategory: 'sans',
                          })
                        }
                        className={`py-1 rounded-md transition-all ${
                          selectedBlock.fontCategory === 'sans'
                            ? 'bg-white text-[#1D1D1F] font-semibold shadow-xs'
                            : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        Sans
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateTextBlock(selectedBlock.id, {
                            fontFamily: 'Times New Roman',
                            fontCategory: 'serif',
                          })
                        }
                        className={`py-1 rounded-md transition-all ${
                          selectedBlock.fontCategory === 'serif'
                            ? 'bg-white text-[#1D1D1F] font-semibold shadow-xs'
                            : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        Serif
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateTextBlock(selectedBlock.id, {
                            fontFamily: 'Courier New',
                            fontCategory: 'mono',
                          })
                        }
                        className={`py-1 rounded-md transition-all ${
                          selectedBlock.fontCategory === 'mono'
                            ? 'bg-white text-[#1D1D1F] font-semibold shadow-xs'
                            : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        Mono
                      </button>
                    </div>
                  </div>

                  {/* Font Size, Weight & Style */}
                  <div className="grid grid-cols-3 gap-2 items-center">
                    <div>
                      <span className="text-[10px] text-[#6E6E73] block mb-0.5">Size</span>
                      <select
                        value={selectedBlock.fontSize}
                        onChange={(e) =>
                          updateTextBlock(selectedBlock.id, { fontSize: Number(e.target.value) })
                        }
                        className="w-full text-xs p-1.5 rounded-lg bg-white border border-slate-300 text-[#1D1D1F]"
                      >
                        {[8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 22, 24, 28, 32, 36, 48].map(
                          (s) => (
                            <option key={s} value={s}>
                              {s} pt
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] text-[#6E6E73] block mb-0.5">Weight</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateTextBlock(selectedBlock.id, { isBold: !selectedBlock.isBold })
                        }
                        className={`w-full py-1.5 text-xs rounded-lg border transition-colors ${
                          selectedBlock.isBold
                            ? 'bg-[#1D1D1F] font-bold border-[#1D1D1F] text-white'
                            : 'bg-white font-medium border-slate-300 text-[#1D1D1F]'
                        }`}
                      >
                        Bold
                      </button>
                    </div>

                    <div>
                      <span className="text-[10px] text-[#6E6E73] block mb-0.5">Style</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateTextBlock(selectedBlock.id, { isItalic: !selectedBlock.isItalic })
                        }
                        className={`w-full py-1.5 text-xs rounded-lg border italic transition-colors ${
                          selectedBlock.isItalic
                            ? 'bg-[#1D1D1F] font-semibold border-[#1D1D1F] text-white'
                            : 'bg-white font-medium border-slate-300 text-[#1D1D1F]'
                        }`}
                      >
                        Italic
                      </button>
                    </div>
                  </div>

                  {/* 1-Tap Text Ink Color Swatches */}
                  <div>
                    <span className="text-[10px] text-[#6E6E73] block mb-1.5">Text Ink Color</span>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {['#1D1D1F', '#0071E3', '#FF3B30', '#34C759', '#FF9500', '#FFFFFF'].map(
                          (c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => updateTextBlock(selectedBlock.id, { color: c })}
                              style={{ backgroundColor: c }}
                              className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                                selectedBlock.color.toUpperCase() === c.toUpperCase()
                                  ? 'scale-110 ring-2 ring-[#0071E3] ring-offset-1 border-slate-400'
                                  : 'border-slate-300 hover:scale-105'
                              }`}
                              title={c}
                            />
                          )
                        )}
                      </div>
                      <input
                        type="color"
                        value={
                          selectedBlock.color.startsWith('#') && selectedBlock.color.length === 7
                            ? selectedBlock.color
                            : '#1D1D1F'
                        }
                        onChange={(e) =>
                          updateTextBlock(selectedBlock.id, { color: e.target.value })
                        }
                        className="w-7 h-7 rounded-md cursor-pointer border border-slate-300"
                        title="Custom Color"
                      />
                    </div>
                  </div>

                  {/* Background Fill Eyedropper Control */}
                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[11px] font-medium text-[#6E6E73] flex items-center gap-1">
                      <Pipette size={12} className="text-[#0071E3]" />
                      <span>Background Fill:</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <div
                        style={{ backgroundColor: selectedBlock.bgColor }}
                        className="w-6 h-6 rounded-md border border-slate-300 shadow-2xs"
                        title={`Sampled Background: ${selectedBlock.bgColor}`}
                      />
                      <input
                        type="color"
                        value={
                          selectedBlock.bgColor.startsWith('#') &&
                          selectedBlock.bgColor.length === 7
                            ? selectedBlock.bgColor
                            : '#FFFFFF'
                        }
                        onChange={(e) =>
                          updateTextBlock(selectedBlock.id, { bgColor: e.target.value })
                        }
                        className="w-7 h-7 rounded bg-transparent cursor-pointer"
                        title="Override Background Color"
                      />
                      <span className="font-mono text-[10px] text-[#6E6E73]">
                        {selectedBlock.bgColor}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-[#6E6E73]">
                  <MousePointer className="w-5 h-5 mx-auto mb-1 text-[#0071E3]" />
                  <strong className="text-[#1D1D1F] block font-semibold mb-0.5">
                    Click any text line on the PDF
                  </strong>
                  <span>
                    Select any word or date on the right page to modify it directly in place.
                  </span>
                </div>
              )}

              {/* Detected Lines List */}
              <div className="space-y-1.5">
                <span className="apple-caption-1 font-semibold uppercase tracking-wider text-[#6E6E73] block">
                  Recognized Blocks on Page {currentPage} ({currentPageBlocks.length})
                </span>
                <div className="max-h-52 overflow-y-auto space-y-1 pr-1 no-scrollbar">
                  {currentPageBlocks.map((b) => (
                    <div
                      key={b.id}
                      onClick={() =>
                        setSelectedBlockId(selectedBlockId === b.id ? null : b.id)
                      }
                      onMouseEnter={() => setHoveredBlockId(b.id)}
                      onMouseLeave={() => setHoveredBlockId(null)}
                      className={`p-2 rounded-lg border text-xs cursor-pointer transition-all flex items-center justify-between gap-2 ${
                        selectedBlockId === b.id
                          ? 'bg-blue-50 border-[#0071E3] text-[#1D1D1F] font-semibold'
                          : b.isEdited
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-[#1D1D1F]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 truncate flex-1 min-w-0">
                        <div
                          style={{ backgroundColor: b.bgColor }}
                          className="w-2.5 h-2.5 rounded-full border border-slate-300 shrink-0"
                          title={`Background: ${b.bgColor}`}
                        />
                        <span className="truncate">{b.currentText}</span>
                      </div>
                      {b.isEdited && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                          Edited
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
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
        /* Document Control Bar */
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#1D1D1F] hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <span className="apple-footnote font-semibold text-[#1D1D1F] px-2 tabular-nums">
              Page {currentPage} of {pageCount || 1}
            </span>
            <button
              type="button"
              disabled={currentPage >= pageCount}
              onClick={() => setCurrentPage((p) => Math.min(pageCount, p + 1))}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#1D1D1F] hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg bg-white border border-slate-300 p-0.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, z - 0.1))}
                className="p-1 rounded text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-slate-100 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut size={14} />
              </button>
              <span className="text-[11px] font-semibold text-[#1D1D1F] px-2 tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.75, z + 0.1))}
                className="p-1 rounded text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-slate-100 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn size={14} />
              </button>
            </div>

            <button
              type="button"
              onClick={exportModifiedPdf}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-semibold shadow-xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
            >
              <Download size={14} />
              <span>{isExporting ? 'Compiling & Downloading PDF...' : 'Download Edited PDF'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Document Canvas Viewport */}
      {pdfBuffer ? (
        <div
          onClick={() => {
            // Deselect on blank background click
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
                setSelectedBlockId(null);
                setSelectedAnnotationId(null);
              }
            }}
            style={{
              width: `${pageDimensions.width * zoom}px`,
              maxWidth: '100%',
              aspectRatio: `${pageDimensions.width} / ${pageDimensions.height}`,
            }}
            className="relative bg-white shadow-md border border-slate-300 rounded-sm select-none"
          >
            {/* Background Rendered PDF Page */}
            {pageThumbnails[currentPage - 1] ? (
              <img
                src={pageThumbnails[currentPage - 1]}
                alt={`PDF Page ${currentPage}`}
                className="w-full h-full object-contain pointer-events-none select-none"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                <FileText className="w-12 h-12 mb-2 text-slate-300" />
                <span className="text-xs font-medium">Page {currentPage}</span>
              </div>
            )}

            {/* IN-PLACE RECOGNIZED TEXT LAYER */}
            {currentPageBlocks.map((block) => {
              const isSelected = selectedBlockId === block.id;
              const isHovered = hoveredBlockId === block.id;

              // Compute dynamic scale-adjusted pixel size matching native PDF coordinates
              const scaledFontSize = Math.max(9, Math.round(block.fontSize * containerScale));

              return (
                <div
                  key={block.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    // Toggle selection: clicking selected block unhighlights it!
                    setSelectedBlockId(selectedBlockId === block.id ? null : block.id);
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
                  className={`absolute transition-all cursor-text z-20 ${
                    isSelected
                      ? 'ring-2 ring-[#0071E3] bg-[#0071E3]/10 z-30 rounded-xs'
                      : isHovered
                      ? 'ring-1 ring-[#0071E3]/40 bg-[#0071E3]/5 rounded-xs'
                      : 'border-none ring-0'
                  }`}
                  title={
                    block.isEdited
                      ? `Edited: "${block.currentText}" (Font: ${block.fontFamily}${block.isBold ? ' Bold' : ''}${block.isItalic ? ' Italic' : ''})`
                      : `Click to edit: "${block.originalText}"`
                  }
                >
                  {/* Render replacement text ONLY if modified, using the EXACT sampled background color and matching font! */}
                  {block.isEdited ? (
                    <div
                      style={{
                        fontSize: `${scaledFontSize}px`,
                        fontFamily: `"${block.fontFamily}", system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif`,
                        color: block.color,
                        backgroundColor: block.bgColor || '#FFFFFF',
                        fontWeight: block.isBold ? 700 : 400,
                        fontStyle: block.isItalic ? 'italic' : 'normal',
                        lineHeight: 1.15,
                        minWidth: '100%',
                        width: 'max-content',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                      className="whitespace-nowrap z-10"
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
    <GuideAccordion title="Complete Guide to In-Place Online PDF Text Editing & Recognition">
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
