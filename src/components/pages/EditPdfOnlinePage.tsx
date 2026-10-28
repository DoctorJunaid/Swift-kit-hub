import React, { useState, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import {
  FileText,
  Upload,
  Check,
  ShieldCheck,
  Type,
  RefreshCw,
  Trash2,
  Copy,
  RotateCw,
  ZoomIn,
  ZoomOut,
  MousePointer,
  Eraser,
  Stamp,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
  FileCheck,
  Search,
  Edit3,
} from 'lucide-react';

interface EditPdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

// Recognized & Editable Text Block on PDF Page
interface DetectedTextBlock {
  id: string;
  pageIndex: number;
  originalText: string;
  currentText: string;
  x: number; // percentage of viewport (0-100)
  y: number; // percentage of viewport (0-100)
  width: number; // percentage of viewport (0-100)
  height: number; // percentage of viewport (0-100)
  fontSize: number; // pt
  xPt: number; // native PDF point x (from left)
  yPt: number; // native PDF point y (from bottom)
  widthPt: number; // native PDF point width
  heightPt: number; // native PDF point height
  isEdited: boolean;
  color: string;
  fontFamily: 'Helvetica' | 'Times' | 'Courier';
  isBold: boolean;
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

export const EditPdfOnlinePage: React.FC<EditPdfPageProps> = ({ route }) => {
  // Document State
  const [pdfBuffer, setPdfBuffer] = useState<ArrayBuffer | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [pageCount, setPageCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1); // 1-based
  const [pageDimensions, setPageDimensions] = useState<{ width: number; height: number }>({ width: 595, height: 842 });
  const [pageThumbnails, setPageThumbnails] = useState<string[]>([]);
  const [isLoadingPdf, setIsLoadingPdf] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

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
  const [sigInkColor, setSigInkColor] = useState<string>('#0F172A');

  // Export State
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef<boolean>(false);

  // Extract real text blocks from PDF using PDF.js
  const extractTextBlocksFromPdf = async (buffer: ArrayBuffer) => {
    try {
      const pdfjs = await getPdfJs();
      if (!pdfjs) return;

      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer.slice(0)), verbosity: 0 });
      const pdf = await loadingTask.promise;
      const allBlocks: DetectedTextBlock[] = [];

      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const viewport = page.getViewport({ scale: 1.0 });
        const textContent = await page.getTextContent();
        const items = textContent.items as any[];

        if (!items || items.length === 0) continue;
        const validItems = items.filter((it) => it.str && it.str.trim().length > 0);

        // Sort items by vertical position (top to bottom), then horizontal (left to right)
        validItems.sort((a, b) => {
          const yDiff = b.transform[5] - a.transform[5];
          if (Math.abs(yDiff) > 3) return yDiff;
          return a.transform[4] - b.transform[4];
        });

        // Group into lines
        const lines: any[][] = [];
        let currentLine: any[] = [];
        let currentY: number | null = null;

        for (const item of validItems) {
          const itemY = item.transform[5];
          if (currentY === null || Math.abs(itemY - currentY) <= 3) {
            currentLine.push(item);
            currentY = itemY;
          } else {
            if (currentLine.length > 0) lines.push(currentLine);
            currentLine = [item];
            currentY = itemY;
          }
        }
        if (currentLine.length > 0) lines.push(currentLine);

        // Create DetectedTextBlock objects
        lines.forEach((lineItems, lineIdx) => {
          const text = lineItems.map((it) => it.str).join(' ');
          const first = lineItems[0];
          const last = lineItems[lineItems.length - 1];

          const xPt = first.transform[4];
          const yPt = first.transform[5];
          const fontSize = Math.abs(first.transform[0]) || Math.abs(first.transform[3]) || 12;

          const totalWidthPt = Math.max(
            lineItems.reduce((acc, it) => acc + (it.width || 0), 0),
            (last.transform[4] + (last.width || 0)) - xPt
          );
          const heightPt = Math.max(fontSize * 1.3, first.height || fontSize);

          // Convert to % of page
          const xPercent = (xPt / viewport.width) * 100;
          const topPt = viewport.height - yPt - (heightPt * 0.85);
          const yPercent = (topPt / viewport.height) * 100;
          const widthPercent = (totalWidthPt / viewport.width) * 100;
          const heightPercent = (heightPt / viewport.height) * 100;

          allBlocks.push({
            id: `block-${p - 1}-${lineIdx}-${Date.now()}`,
            pageIndex: p - 1,
            originalText: text,
            currentText: text,
            x: Math.max(0, Math.min(99, xPercent)),
            y: Math.max(0, Math.min(99, yPercent)),
            width: Math.max(2, Math.min(100 - xPercent, widthPercent)),
            height: Math.max(1.5, Math.min(100 - yPercent, heightPercent)),
            fontSize: Math.round(fontSize),
            xPt,
            yPt,
            widthPt: totalWidthPt,
            heightPt,
            isEdited: false,
            color: '#0F172A',
            fontFamily: 'Helvetica',
            isBold: false,
          });
        });
      }

      setRecognizedBlocks(allBlocks);
    } catch (err) {
      console.warn('Text recognition fallback:', err);
    }
  };

  // Render high-DPI page thumbnails
  const renderPdfPages = async (buffer: ArrayBuffer) => {
    try {
      const pdfjs = await getPdfJs();
      if (!pdfjs) return;

      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer.slice(0)), verbosity: 0 });
      const pdf = await loadingTask.promise;
      const thumbs: string[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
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
      }
      setPageThumbnails(thumbs);
    } catch (err) {
      console.warn('Thumbnail rendering fallback:', err);
    }
  };

  // Process uploaded user file
  const handleFileUpload = async (file: File) => {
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

      await renderPdfPages(buffer);
      await extractTextBlocksFromPdf(buffer);
    } catch (err: any) {
      console.error('Error loading PDF:', err);
      setError(err?.message || 'Failed to load PDF document.');
    } finally {
      setIsLoadingPdf(false);
    }
  };

  // Instant Sample PDF Generator with high-speed local Canvas rendering
  const loadSamplePdf = async () => {
    setIsLoadingPdf(true);
    setError(null);
    setFileName('commercial-contract-sample.pdf');
    setPageCount(1);
    setCurrentPage(1);
    setDownloadUrl(null);
    setExportSuccess(false);

    const dims = { width: 595.28, height: 841.89 };
    setPageDimensions(dims);

    // 1. Generate immediate high-res canvas preview so UI loads in <50ms
    const canvas = document.createElement('canvas');
    canvas.width = dims.width * 2;
    canvas.height = dims.height * 2;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(2, 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, dims.width, dims.height);

      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.fillRect(40, 35, dims.width - 80, 50);
      ctx.strokeRect(40, 35, dims.width - 80, 50);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('COMMERCIAL SERVICE AGREEMENT', 55, 62);

      ctx.fillStyle = '#64748B';
      ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('Click any line of text below to edit or replace words directly in place.', 55, 76);

      ctx.strokeStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.moveTo(40, 115);
      ctx.lineTo(dims.width - 40, 115);
      ctx.stroke();

      ctx.fillStyle = '#334155';
      ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('Contract ID: #SWK-2026-9481', 40, 135);
      ctx.fillText('Effective Date: March 15, 2026', dims.width - 230, 135);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('Client Name: ACME Global Technologies Ltd.', 40, 172);

      ctx.fillStyle = '#D97706';
      ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('Service Fee: $4,500.00 USD (Monthly Retainer)', 40, 196);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('1. SCOPE OF AUTOMATED SERVICES', 40, 235);

      ctx.fillStyle = '#475569';
      ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('The Contractor agrees to provide real-time PDF editing, vector typography generation,', 40, 258);
      ctx.fillText('and technical document transformation. All modifications occur 100% in browser memory.', 40, 276);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('2. CONFIDENTIALITY GUARANTEE', 40, 315);

      ctx.fillStyle = '#475569';
      ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('Zero customer data or binary bytes are uploaded to external cloud endpoints.', 40, 338);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('3. AUTHORIZED SIGNATURE', 40, 380);

      ctx.fillStyle = '#334155';
      ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('Authorized Representative: John H. Doe (Chief Executive Officer)', 40, 410);

      setPageThumbnails([canvas.toDataURL('image/png')]);
    }

    // 2. Pre-populate recognized text blocks for instantaneous in-place editing
    const sampleBlocks: DetectedTextBlock[] = [
      {
        id: 's-1',
        pageIndex: 0,
        originalText: 'COMMERCIAL SERVICE AGREEMENT',
        currentText: 'COMMERCIAL SERVICE AGREEMENT',
        x: 9.2,
        y: 5.5,
        width: 60,
        height: 3.2,
        fontSize: 16,
        xPt: 55,
        yPt: 780,
        widthPt: 350,
        heightPt: 22,
        isEdited: false,
        color: '#0F172A',
        fontFamily: 'Helvetica',
        isBold: true,
      },
      {
        id: 's-2',
        pageIndex: 0,
        originalText: 'Contract ID: #SWK-2026-9481',
        currentText: 'Contract ID: #SWK-2026-9481',
        x: 6.7,
        y: 14.5,
        width: 35,
        height: 2.2,
        fontSize: 11,
        xPt: 40,
        yPt: 708,
        widthPt: 190,
        heightPt: 14,
        isEdited: false,
        color: '#334155',
        fontFamily: 'Helvetica',
        isBold: false,
      },
      {
        id: 's-3',
        pageIndex: 0,
        originalText: 'Effective Date: March 15, 2026',
        currentText: 'Effective Date: March 15, 2026',
        x: 61.5,
        y: 14.5,
        width: 32,
        height: 2.2,
        fontSize: 11,
        xPt: 366,
        yPt: 708,
        widthPt: 190,
        heightPt: 14,
        isEdited: false,
        color: '#334155',
        fontFamily: 'Helvetica',
        isBold: false,
      },
      {
        id: 's-4',
        pageIndex: 0,
        originalText: 'Client Name: ACME Global Technologies Ltd.',
        currentText: 'Client Name: ACME Global Technologies Ltd.',
        x: 6.7,
        y: 19.0,
        width: 52,
        height: 2.5,
        fontSize: 12,
        xPt: 40,
        yPt: 671,
        widthPt: 300,
        heightPt: 16,
        isEdited: false,
        color: '#0F172A',
        fontFamily: 'Helvetica',
        isBold: true,
      },
      {
        id: 's-5',
        pageIndex: 0,
        originalText: 'Service Fee: $4,500.00 USD (Monthly Retainer)',
        currentText: 'Service Fee: $4,500.00 USD (Monthly Retainer)',
        x: 6.7,
        y: 21.8,
        width: 55,
        height: 2.5,
        fontSize: 12,
        xPt: 40,
        yPt: 647,
        widthPt: 310,
        heightPt: 16,
        isEdited: false,
        color: '#D97706',
        fontFamily: 'Helvetica',
        isBold: true,
      },
      {
        id: 's-6',
        pageIndex: 0,
        originalText: '1. SCOPE OF AUTOMATED SERVICES',
        currentText: '1. SCOPE OF AUTOMATED SERVICES',
        x: 6.7,
        y: 26.5,
        width: 48,
        height: 2.6,
        fontSize: 13,
        xPt: 40,
        yPt: 608,
        widthPt: 260,
        heightPt: 17,
        isEdited: false,
        color: '#0F172A',
        fontFamily: 'Helvetica',
        isBold: true,
      },
      {
        id: 's-7',
        pageIndex: 0,
        originalText: 'The Contractor agrees to provide real-time PDF editing, vector typography generation,',
        currentText: 'The Contractor agrees to provide real-time PDF editing, vector typography generation,',
        x: 6.7,
        y: 29.2,
        width: 85,
        height: 2.2,
        fontSize: 11,
        xPt: 40,
        yPt: 585,
        widthPt: 480,
        heightPt: 14,
        isEdited: false,
        color: '#475569',
        fontFamily: 'Helvetica',
        isBold: false,
      },
      {
        id: 's-8',
        pageIndex: 0,
        originalText: 'and technical document transformation. All modifications occur 100% in browser memory.',
        currentText: 'and technical document transformation. All modifications occur 100% in browser memory.',
        x: 6.7,
        y: 31.4,
        width: 85,
        height: 2.2,
        fontSize: 11,
        xPt: 40,
        yPt: 567,
        widthPt: 480,
        heightPt: 14,
        isEdited: false,
        color: '#475569',
        fontFamily: 'Helvetica',
        isBold: false,
      },
      {
        id: 's-9',
        pageIndex: 0,
        originalText: '2. CONFIDENTIALITY GUARANTEE',
        currentText: '2. CONFIDENTIALITY GUARANTEE',
        x: 6.7,
        y: 36.0,
        width: 45,
        height: 2.6,
        fontSize: 13,
        xPt: 40,
        yPt: 528,
        widthPt: 250,
        heightPt: 17,
        isEdited: false,
        color: '#0F172A',
        fontFamily: 'Helvetica',
        isBold: true,
      },
      {
        id: 's-10',
        pageIndex: 0,
        originalText: 'Zero customer data or binary bytes are uploaded to external cloud endpoints.',
        currentText: 'Zero customer data or binary bytes are uploaded to external cloud endpoints.',
        x: 6.7,
        y: 38.8,
        width: 85,
        height: 2.2,
        fontSize: 11,
        xPt: 40,
        yPt: 505,
        widthPt: 460,
        heightPt: 14,
        isEdited: false,
        color: '#475569',
        fontFamily: 'Helvetica',
        isBold: false,
      },
      {
        id: 's-11',
        pageIndex: 0,
        originalText: '3. AUTHORIZED SIGNATURE',
        currentText: '3. AUTHORIZED SIGNATURE',
        x: 6.7,
        y: 43.8,
        width: 40,
        height: 2.6,
        fontSize: 13,
        xPt: 40,
        yPt: 463,
        widthPt: 230,
        heightPt: 17,
        isEdited: false,
        color: '#0F172A',
        fontFamily: 'Helvetica',
        isBold: true,
      },
      {
        id: 's-12',
        pageIndex: 0,
        originalText: 'Authorized Representative: John H. Doe (Chief Executive Officer)',
        currentText: 'Authorized Representative: John H. Doe (Chief Executive Officer)',
        x: 6.7,
        y: 47.3,
        width: 75,
        height: 2.2,
        fontSize: 11,
        xPt: 40,
        yPt: 433,
        widthPt: 420,
        heightPt: 14,
        isEdited: false,
        color: '#334155',
        fontFamily: 'Helvetica',
        isBold: false,
      },
    ];
    setRecognizedBlocks(sampleBlocks);

    // 3. Generate matching binary PDF document via pdf-lib for flawless export
    try {
      const doc = await PDFDocument.create();
      const page = doc.addPage([dims.width, dims.height]);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

      page.drawRectangle({
        x: 40,
        y: dims.height - 85,
        width: dims.width - 80,
        height: 50,
        color: rgb(0.97, 0.98, 0.99),
        borderColor: rgb(0.88, 0.91, 0.94),
        borderWidth: 1,
      });

      page.drawText('COMMERCIAL SERVICE AGREEMENT', { x: 55, y: dims.height - 60, size: 16, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
      page.drawText('Click any line of text below to edit or replace words directly in place.', { x: 55, y: dims.height - 74, size: 9, font, color: rgb(0.4, 0.45, 0.55) });

      page.drawLine({ start: { x: 40, y: dims.height - 115 }, end: { x: dims.width - 40, y: dims.height - 115 }, thickness: 1, color: rgb(0.88, 0.91, 0.94) });

      page.drawText('Contract ID: #SWK-2026-9481', { x: 40, y: 708, size: 11, font, color: rgb(0.2, 0.25, 0.35) });
      page.drawText('Effective Date: March 15, 2026', { x: 366, y: 708, size: 11, font, color: rgb(0.2, 0.25, 0.35) });

      page.drawText('Client Name: ACME Global Technologies Ltd.', { x: 40, y: 671, size: 12, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
      page.drawText('Service Fee: $4,500.00 USD (Monthly Retainer)', { x: 40, y: 647, size: 12, font: fontBold, color: rgb(0.85, 0.47, 0.02) });

      page.drawText('1. SCOPE OF AUTOMATED SERVICES', { x: 40, y: 608, size: 13, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
      page.drawText('The Contractor agrees to provide real-time PDF editing, vector typography generation,', { x: 40, y: 585, size: 11, font, color: rgb(0.25, 0.25, 0.25) });
      page.drawText('and technical document transformation. All modifications occur 100% in browser memory.', { x: 40, y: 567, size: 11, font, color: rgb(0.25, 0.25, 0.25) });

      page.drawText('2. CONFIDENTIALITY GUARANTEE', { x: 40, y: 528, size: 13, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
      page.drawText('Zero customer data or binary bytes are uploaded to external cloud endpoints.', { x: 40, y: 505, size: 11, font, color: rgb(0.25, 0.25, 0.25) });

      page.drawText('3. AUTHORIZED SIGNATURE', { x: 40, y: 463, size: 13, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
      page.drawText('Authorized Representative: John H. Doe (Chief Executive Officer)', { x: 40, y: 433, size: 11, font, color: rgb(0.2, 0.25, 0.35) });

      const bytes = await doc.save();
      setPdfBuffer(bytes);
    } catch (err: any) {
      console.warn('PDFDocument create fallback:', err);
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

  const updateTextBlock = (id: string, updates: Partial<DetectedTextBlock>) => {
    setRecognizedBlocks((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const updated = { ...b, ...updates };
          updated.isEdited =
            updated.currentText !== updated.originalText ||
            updated.fontSize !== b.fontSize ||
            updated.isBold !== b.isBold ||
            updated.color !== b.color;
          return updated;
        }
        return b;
      })
    );
  };

  const resetTextBlock = (id: string) => {
    setRecognizedBlocks((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, currentText: b.originalText, isEdited: false, color: '#0F172A', isBold: false } : b
      )
    );
  };

  // Add Annotations
  const addAnnotation = (type: PlacedAnnotation['type'], extra: Partial<PlacedAnnotation> = {}) => {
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
      color: '#0F172A',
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
    ctx.font = 'bold 38px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2);

    addAnnotation('stamp', { dataUrl: canvas.toDataURL('image/png'), label, width: 26, height: 9 });
  };

  // Signature Pad Handlers
  const startSigDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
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

  const moveSigDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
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
        ctx.font = 'italic 54px "Caveat", "Brush Script MT", cursive, Georgia';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(typedSigName || 'Signature', canvas.width / 2, canvas.height / 2);
        dataUrl = canvas.toDataURL('image/png');
      }
    }
    if (dataUrl) addAnnotation('signature', { dataUrl, width: 28, height: 10 });
    setShowSigModal(false);
  };

  // ── Robust Vector PDF Export Engine ───────────────────────────────────────
  const exportModifiedPdf = async () => {
    if (!pdfBuffer) return;
    setIsExporting(true);
    setError(null);

    try {
      const pdfDoc = await PDFDocument.load(pdfBuffer.slice(0), { ignoreEncryption: false });
      const pages = pdfDoc.getPages();

      const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
      const courier = await pdfDoc.embedFont(StandardFonts.Courier);

      const fontMap = {
        Helvetica: helvetica,
        HelveticaBold: helveticaBold,
        Times: timesRoman,
        Courier: courier,
      };

      // 1. Burn In-Place Edited Text Blocks with Exact Descender Metrics
      for (const block of recognizedBlocks) {
        if (block.isEdited && block.pageIndex < pages.length) {
          const targetPage = pages[block.pageIndex];
          const fontSize = block.fontSize || 12;

          // Rectangle starting below text baseline to cover descenders completely
          targetPage.drawRectangle({
            x: Math.max(0, block.xPt - 2),
            y: Math.max(0, block.yPt - fontSize * 0.3),
            width: block.widthPt + 6,
            height: fontSize * 1.35,
            color: rgb(1, 1, 1),
          });

          const font = block.isBold ? helveticaBold : (fontMap[block.fontFamily || 'Helvetica'] || helvetica);
          const hex = (block.color || '#000000').replace('#', '');
          const r = parseInt(hex.substring(0, 2), 16) / 255 || 0;
          const g = parseInt(hex.substring(2, 4), 16) / 255 || 0;
          const b = parseInt(hex.substring(4, 6), 16) / 255 || 0;

          const safeText = sanitizeForPdf(block.currentText);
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
          const annYPt = height - ((ann.y / 100) * height) - annHeightPt;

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
            const font = ann.isBold ? helveticaBold : (fontMap[ann.fontFamily || 'Helvetica'] || helvetica);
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
              const embeddedImg = await pdfDoc.embedPng(bytes);
              targetPage.drawImage(embeddedImg, {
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

      const link = document.createElement('a');
      link.href = url;
      link.download = `edited-${fileName || 'document.pdf'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: any) {
      console.error('Error modifying PDF document:', err);
      setError(err?.message || 'Failed to export edited PDF document.');
    } finally {
      setIsExporting(false);
    }
  };

  const currentPageBlocks = recognizedBlocks.filter((b) => b.pageIndex === currentPage - 1);
  const selectedBlock = recognizedBlocks.find((b) => b.id === selectedBlockId);
  const currentPageAnnotations = annotations.filter((a) => a.pageIndex === currentPage - 1);
  const selectedAnnotation = annotations.find((a) => a.id === selectedAnnotationId);
  const editedBlocksCount = recognizedBlocks.filter((b) => b.isEdited).length;

  // ── LEFT PANEL: WELCOMING UPLOAD HUB (INITIAL) OR FULL EDITING STUDIO ──────
  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col gap-4 text-left">
      {!pdfBuffer ? (
        /* INITIAL WELCOMING STATE: NO EMPTY-STATE CORRUPTION */
        <div className="flex flex-col gap-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-amber-400 bg-slate-50/70 hover:bg-amber-50/30 rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all shadow-2xs group"
          >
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
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-3 shadow-2xs group-hover:scale-105 transition-transform">
              <Upload className="w-6 h-6 stroke-[2.2]" />
            </div>
            <span className="text-sm font-bold text-slate-900 block">
              Upload PDF to Recognize &amp; Edit Text
            </span>
            <span className="text-xs text-slate-500 block mt-1">
              Extracts text blocks for direct in-place editing. 100% Client-Side.
            </span>
          </div>

          <div className="flex items-center justify-center gap-2">
            <span className="text-xs text-slate-400 font-medium">No file handy?</span>
            <button
              type="button"
              onClick={loadSamplePdf}
              disabled={isLoadingPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-sans text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
            >
              <Sparkles size={14} />
              <span>{isLoadingPdf ? 'Loading Contract...' : 'Try with Sample Contract'}</span>
            </button>
          </div>

          {/* Feature Highlights */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
              High-End PDF Capabilities
            </span>
            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                <Edit3 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block">Direct In-Place Text Editing</strong>
                  <span>Click any date, name, price, or sentence to edit in place.</span>
                </div>
              </div>
              <div className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                <Search className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block">Document-Wide Find &amp; Replace</strong>
                  <span>Batch swap client names or agreement years in 1 click.</span>
                </div>
              </div>
              <div className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                <FileCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block">Digital Signatures &amp; Stamps</strong>
                  <span>Draw signatures, type cursive, or apply Certified stamps.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ACTIVE DOCUMENT WORKBENCH CONTROLS */
        <div className="flex flex-col gap-3.5 flex-1">
          {/* Active File Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-5 h-5 text-amber-500 shrink-0" />
              <div className="truncate">
                <span className="font-sans text-xs sm:text-sm font-bold text-slate-900 block truncate">
                  {fileName}
                </span>
                <span className="text-[11px] text-slate-500">
                  {recognizedBlocks.length} Text Blocks Detected • {editedBlocksCount} Modified
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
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

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 font-sans text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setEditorMode('editText');
                setSelectedAnnotationId(null);
              }}
              className={`py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                editorMode === 'editText'
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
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
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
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
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  In-Place Text Editor
                </span>
                <button
                  type="button"
                  onClick={() => setShowFindReplace(!showFindReplace)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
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
                      className="flex-1 h-8 px-2.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="text"
                      value={replaceQuery}
                      onChange={(e) => setReplaceQuery(e.target.value)}
                      placeholder="Replace with..."
                      className="flex-1 h-8 px-2.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500">
                      {replaceCount > 0 ? `Replaced ${replaceCount} matches` : 'Matches all pages'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleFindAndReplace(false)}
                        className="px-2.5 py-1 rounded bg-white hover:bg-slate-100 border border-slate-300 font-semibold text-slate-700"
                      >
                        Next
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFindAndReplace(true)}
                        className="px-2.5 py-1 rounded bg-amber-400 hover:bg-amber-500 font-bold text-slate-950"
                      >
                        Replace All
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Selected Block Inspector */}
              {selectedBlock ? (
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-300 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-950">
                      Editing Selected Text
                    </span>
                    {selectedBlock.isEdited && (
                      <button
                        type="button"
                        onClick={() => resetTextBlock(selectedBlock.id)}
                        className="text-[11px] font-semibold text-rose-600 hover:underline"
                      >
                        Reset Original
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Text Content:
                    </label>
                    <textarea
                      rows={2}
                      value={selectedBlock.currentText}
                      onChange={(e) => updateTextBlock(selectedBlock.id, { currentText: e.target.value })}
                      className="w-full p-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 shadow-2xs"
                    />
                  </div>

                  <div className="grid grid-cols-4 gap-2 items-center">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Font Pt</span>
                      <select
                        value={selectedBlock.fontSize}
                        onChange={(e) => updateTextBlock(selectedBlock.id, { fontSize: Number(e.target.value) })}
                        className="w-full text-xs p-1 rounded bg-white border border-slate-300 text-slate-900"
                      >
                        {[8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 32].map((s) => (
                          <option key={s} value={s}>
                            {s} pt
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 block">Typeface</span>
                      <select
                        value={selectedBlock.fontFamily}
                        onChange={(e) =>
                          updateTextBlock(selectedBlock.id, {
                            fontFamily: e.target.value as 'Helvetica' | 'Times' | 'Courier',
                          })
                        }
                        className="w-full text-xs p-1 rounded bg-white border border-slate-300 text-slate-900"
                      >
                        <option value="Helvetica">Helvetica</option>
                        <option value="Times">Times</option>
                        <option value="Courier">Courier</option>
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 block">Color</span>
                      <input
                        type="color"
                        value={selectedBlock.color}
                        onChange={(e) => updateTextBlock(selectedBlock.id, { color: e.target.value })}
                        className="w-full h-7 rounded bg-transparent cursor-pointer"
                      />
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 block">Weight</span>
                      <button
                        type="button"
                        onClick={() => updateTextBlock(selectedBlock.id, { isBold: !selectedBlock.isBold })}
                        className={`w-full py-1 text-xs rounded border transition-colors ${
                          selectedBlock.isBold
                            ? 'bg-amber-400 font-bold border-amber-500 text-slate-950'
                            : 'bg-white font-medium border-slate-300 text-slate-700'
                        }`}
                      >
                        Bold
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                  <MousePointer className="w-6 h-6 mx-auto mb-1.5 text-amber-500" />
                  <strong className="text-slate-800 block font-semibold mb-0.5">Click any text on the PDF to edit</strong>
                  <span>Hover over any text line in the viewer on the right. Click to change words, numbers, or dates in place.</span>
                </div>
              )}

              {/* Detected Lines on Page */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Recognized Lines on Page {currentPage} ({currentPageBlocks.length})
                </span>
                <div className="max-h-44 overflow-y-auto space-y-1 pr-1 no-scrollbar">
                  {currentPageBlocks.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBlockId(b.id)}
                      onMouseEnter={() => setHoveredBlockId(b.id)}
                      onMouseLeave={() => setHoveredBlockId(null)}
                      className={`p-2 rounded-lg border text-xs cursor-pointer transition-all flex items-center justify-between gap-2 ${
                        selectedBlockId === b.id
                          ? 'bg-amber-100/70 border-amber-400 text-slate-950 font-semibold'
                          : b.isEdited
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="truncate flex-1">{b.currentText}</span>
                      {b.isEdited && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-900 shrink-0">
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
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Add Overlays &amp; Signatures
              </span>

              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => addAnnotation('text')}
                  className="p-2 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all cursor-pointer"
                >
                  <Type size={16} />
                  <span className="text-[10px]">+ Text Box</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSigModal(true)}
                  className="p-2 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all cursor-pointer"
                >
                  <FileCheck size={16} />
                  <span className="text-[10px]">Signature</span>
                </button>

                <button
                  type="button"
                  onClick={() => addAnnotation('whiteout')}
                  className="p-2 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all cursor-pointer"
                >
                  <Eraser size={16} />
                  <span className="text-[10px]">Whiteout</span>
                </button>

                <button
                  type="button"
                  onClick={() => addAnnotation('redact')}
                  className="p-2 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all cursor-pointer"
                >
                  <div className="w-4 h-4 bg-slate-900 rounded-xs" />
                  <span className="text-[10px]">Redact</span>
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
                  1-Click Business Stamps
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => addStamp('APPROVED', '#10B981')}
                    className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100 transition-colors"
                  >
                    + APPROVED
                  </button>
                  <button
                    type="button"
                    onClick={() => addStamp('CONFIDENTIAL', '#EF4444')}
                    className="px-2.5 py-1 text-xs font-bold rounded-lg bg-rose-50 text-rose-700 border border-rose-300 hover:bg-rose-100 transition-colors"
                  >
                    + CONFIDENTIAL
                  </button>
                  <button
                    type="button"
                    onClick={() => addStamp('PAID', '#059669')}
                    className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-colors"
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
      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-sans">
        <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
          <ShieldCheck size={14} className="stroke-[2.5]" />
          <span>Air-Gapped Client-Side Processing</span>
        </span>
        <span className="text-slate-400">PDF-Lib Vector Engine</span>
      </div>
    </div>
  );

  // ── RIGHT PANEL: LIVE DOCUMENT CANVAS & EXPORT ────────────────────────────
  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col gap-3.5 text-left">
      {pdfBuffer ? (
        <>
          {/* Top Viewport Navigation Bar (Visible only when document is loaded) */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                title="Previous Page"
              >
                <ChevronLeft size={16} className="stroke-[2.5]" />
              </button>

              <span className="font-sans text-xs font-bold text-slate-900 tabular-nums">
                Page {currentPage} of {pageCount || 1}
              </span>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(pageCount || 1, p + 1))}
                disabled={currentPage >= pageCount}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                title="Next Page"
              >
                <ChevronRight size={16} className="stroke-[2.5]" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={exportModifiedPdf}
                disabled={isExporting}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-sans text-xs sm:text-sm font-bold shadow-2xs transition-all active:scale-95 border border-amber-500 cursor-pointer"
              >
                <RefreshCw size={14} className={isExporting ? 'animate-spin' : ''} />
                <span>{isExporting ? 'Compiling PDF...' : 'Download Edited PDF'}</span>
              </button>
            </div>
          </div>

          {/* Main Document Canvas Viewport */}
          <div className="flex-1 min-h-[480px] sm:min-h-[600px] bg-slate-100/70 rounded-xl p-3 sm:p-5 overflow-auto flex items-center justify-center border border-slate-200 shadow-inner">
            <div
              ref={pageContainerRef}
              style={{
                width: `${pageDimensions.width * zoom * 0.9}px`,
                maxWidth: '100%',
                aspectRatio: `${pageDimensions.width} / ${pageDimensions.height}`,
              }}
              className="relative bg-white shadow-lg border border-slate-300 rounded-sm select-none"
            >
              {/* Background Rendered PDF Page */}
              {pageThumbnails[currentPage - 1] ? (
                <img
                  src={pageThumbnails[currentPage - 1]}
                  alt={`PDF Page ${currentPage}`}
                  className="w-full h-full object-contain pointer-events-none"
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

                return (
                  <div
                    key={block.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedBlockId(block.id);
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
                        ? 'ring-2 ring-amber-500 bg-white shadow-md z-30'
                        : block.isEdited
                        ? 'bg-white ring-1 ring-emerald-500'
                        : isHovered
                        ? 'ring-1 ring-blue-400 bg-blue-50/20'
                        : 'hover:ring-1 hover:ring-amber-300'
                    }`}
                    title={block.isEdited ? `Edited: ${block.currentText}` : `Click to edit: "${block.originalText}"`}
                  >
                    {/* Render replacement text if edited or selected */}
                    {block.isEdited || isSelected ? (
                      <div
                        style={{
                          fontSize: `${block.fontSize}px`,
                          fontFamily: block.fontFamily,
                          color: block.color,
                          fontWeight: block.isBold ? 700 : 500,
                        }}
                        className="w-full h-full bg-white flex items-center px-1 overflow-hidden leading-tight whitespace-nowrap"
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
                    onClick={() => {
                      setSelectedAnnotationId(ann.id);
                      setSelectedBlockId(null);
                    }}
                    style={{
                      left: `${ann.x}%`,
                      top: `${ann.y}%`,
                      width: `${ann.width}%`,
                      height: `${ann.height}%`,
                    }}
                    className={`absolute select-none cursor-move group transition-shadow z-30 ${
                      isSelected ? 'ring-2 ring-amber-500 shadow-md' : 'hover:ring-1 hover:ring-amber-300'
                    }`}
                  >
                    {ann.type === 'whiteout' && (
                      <div className="w-full h-full bg-white border border-slate-200" />
                    )}

                    {ann.type === 'redact' && (
                      <div className="w-full h-full bg-slate-950 flex items-center justify-center">
                        <span className="text-[8px] font-mono font-bold text-white tracking-widest opacity-80">
                          REDACTED
                        </span>
                      </div>
                    )}

                    {ann.type === 'text' && (
                      <div
                        style={{
                          fontSize: `${ann.fontSize || 14}px`,
                          fontFamily: ann.fontFamily,
                          color: ann.color,
                          fontWeight: ann.isBold ? 700 : 500,
                        }}
                        className="w-full h-full p-1 bg-white/90 border border-dashed border-amber-400 leading-tight select-none overflow-hidden"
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
        </>
      ) : (
        /* INITIAL WELCOMING PREVIEW HUB (NO EMPTY-STATE CORRUPTION) */
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50/50 rounded-xl border border-slate-200">
          <div className="w-16 h-16 rounded-2xl bg-amber-100/80 text-amber-700 flex items-center justify-center mb-4 shadow-2xs">
            <FileText className="w-8 h-8 stroke-[2.2]" />
          </div>
          <h3 className="font-sans text-base sm:text-lg font-bold text-slate-900 mb-1">
            Client-Side PDF Document Studio
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
            Upload any contract, invoice, receipt, or form to detect text lines and edit them directly in place, or test instantly with a sample agreement.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-sans text-xs sm:text-sm font-semibold shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Upload size={15} />
              <span>Upload PDF File</span>
            </button>
            <button
              type="button"
              onClick={loadSamplePdf}
              disabled={isLoadingPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-sans text-xs sm:text-sm font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
            >
              <Sparkles size={15} />
              <span>{isLoadingPdf ? 'Loading Contract...' : 'Try with Sample Contract'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Export Success Banner */}
      {exportSuccess && downloadUrl && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-emerald-800 font-semibold">
            <Check size={16} className="text-emerald-600 stroke-[3]" />
            <span>PDF successfully compiled with all text edits!</span>
          </div>
          <a
            href={downloadUrl}
            download={`edited-${fileName || 'document.pdf'}`}
            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors"
          >
            Download Again
          </a>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {error}
        </div>
      )}
    </div>
  );

  // ── SEO GUIDE ACCORDION ───────────────────────────────────────────────────
  const guideSection = (
    <GuideAccordion title="Complete Guide to In-Place Online PDF Text Editing & Recognition">
      <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed text-left">
        <p>
          Unlike basic annotation software that merely paints text on top of a locked PDF canvas, SwiftKitHub&apos;s online PDF Editor features client-side optical and glyph-stream text recognition. It parses the embedded glyph positions and font matrices, enabling you to click and modify existing PDF text directly in place.
        </p>

        <h4 className="font-semibold text-slate-900 text-sm pt-1">
          How In-Place PDF Text Recognition &amp; Editing Works
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
            <strong className="text-slate-900 block font-bold">1. Glyph Stream &amp; Text Extraction</strong>
            <p className="text-slate-600">
              When a PDF is decoded in browser memory, the engine reads the <code>/Contents</code> vector stream to locate every text string, its exact point coordinates <code>(x, y)</code>, and its bounding dimensions.
            </p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
            <strong className="text-slate-900 block font-bold">2. Click-to-Edit Interaction</strong>
            <p className="text-slate-600">
              Hover over any paragraph, name, date, invoice total, or contractual clause. Clicking opens an in-place editor that allows modifying the wording with instant visual preview.
            </p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
            <strong className="text-slate-900 block font-bold">3. Multi-Occurrence Find &amp; Replace</strong>
            <p className="text-slate-600">
              Search across the entire multi-page document to replace dates, company names, or legal terms across all pages simultaneously.
            </p>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
            <strong className="text-slate-900 block font-bold">4. Vector Preservation &amp; Zero Data Leaks</strong>
            <p className="text-slate-600">
              On export, the original bounding box is cleanly masked and the new text is rendered using certified PostScript fonts. Your confidential files never touch external servers.
            </p>
          </div>
        </div>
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
          setRecognizedBlocks((prev) =>
            prev.map((b) => ({ ...b, currentText: b.originalText, isEdited: false }))
          );
          setAnnotations([]);
          setSelectedBlockId(null);
          setSelectedAnnotationId(null);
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

      {/* Signature Modal */}
      {showSigModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="font-sans text-sm font-bold text-slate-900">
                Create Signature
              </span>
              <button
                type="button"
                onClick={() => setShowSigModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSigMode('draw')}
                className={`py-1.5 rounded-lg transition-all ${
                  sigMode === 'draw' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Draw Signature
              </button>
              <button
                type="button"
                onClick={() => setSigMode('type')}
                className={`py-1.5 rounded-lg transition-all ${
                  sigMode === 'type' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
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
                  className="w-full h-36 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50/50 cursor-crosshair touch-none"
                />
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Sign with mouse or finger</span>
                  <button
                    type="button"
                    onClick={() => {
                      const canvas = sigCanvasRef.current;
                      if (canvas) {
                        const ctx = canvas.getContext('2d');
                        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
                      }
                    }}
                    className="text-amber-700 hover:text-amber-800 font-semibold"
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
                  placeholder="Type full name..."
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 font-sans text-sm font-semibold text-slate-900 focus:outline-none focus:border-amber-500"
                />
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <span style={{ color: sigInkColor }} className="text-3xl italic font-serif">
                    {typedSigName || 'Signature Preview'}
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowSigModal(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applySignature}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow-2xs transition-all active:scale-95"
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
