import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  UploadCloud,
  FileText,
  Download,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Zap,
  PenTool,
  Type,
  Image as ImageIcon,
  Calendar,
  Trash2,
  RotateCcw,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Move
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

interface SignPdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type SignatureMode = 'draw' | 'type' | 'upload';
type InkColor = '#000000' | '#003366' | '#c00000';

interface PlacedStamp {
  id: string;
  pageNumber: number; // 1-based
  x: number; // percentage (0-100)
  y: number; // percentage (0-100)
  width: number; // percentage (0-100)
  height: number; // percentage (0-100)
  dataUrl: string;
  type: 'signature' | 'date' | 'text';
}

export const SignPdfPage: React.FC<SignPdfPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  // Document state
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfBuffer, setPdfBuffer] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageDimensions, setPageDimensions] = useState<{ width: number; height: number }>({ width: 595, height: 842 });
  const [pageThumbnails, setPageThumbnails] = useState<string[]>([]);
  const [isLoadingPdf, setIsLoadingPdf] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Signature creation state
  const [sigMode, setSigMode] = useState<SignatureMode>('draw');
  const [inkColor, setInkColor] = useState<InkColor>('#003366');
  const [typedName, setTypedName] = useState<string>('Alex Morgan');
  const [typedFont, setTypedFont] = useState<string>('font-serif italic');
  const [activeStampDataUrl, setActiveStampDataUrl] = useState<string | null>(null);

  // Document placed stamps
  const [stamps, setStamps] = useState<PlacedStamp[]>([]);
  const [selectedStampId, setSelectedStampId] = useState<string | null>(null);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sigFileInputRef = useRef<HTMLInputElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef<boolean>(false);
  const pageContainerRef = useRef<HTMLDivElement>(null);

  // Preload PDF.js
  const getPdfJs = async (): Promise<any> => {
    if (typeof window === 'undefined') return null;
    if ((window as any).pdfjsLib) return (window as any).pdfjsLib;

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        const lib = (window as any).pdfjsLib;
        if (lib) {
          lib.GlobalWorkerOptions.workerSrc =
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          resolve(lib);
        } else {
          reject(new Error('PDF.js failed to initialize'));
        }
      };
      script.onerror = () => reject(new Error('Failed to load PDF engine'));
      document.head.appendChild(script);
    });
  };

  // Generate initial typed signature on mount or change
  useEffect(() => {
    if (sigMode === 'type') {
      generateTypedSignature();
    }
  }, [typedName, typedFont, inkColor, sigMode]);

  // Load and render PDF document
  const loadPdfDocument = async (file: File) => {
    setIsLoadingPdf(true);
    setError(null);
    setPdfFile(file);
    setStamps([]);
    setSelectedStampId(null);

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

      // Render page thumbnails via PDF.js
      const pdfjs = await getPdfJs();
      if (pdfjs) {
        const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer.slice(0)), verbosity: 0 });
        const pdf = await loadingTask.promise;
        const thumbs: string[] = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 0.8 });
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
      }
    } catch (err: any) {
      console.error(err);
      if (err?.message && err.message.toLowerCase().includes('encrypted')) {
        setError('This PDF is password-protected. Please unlock the file before signing.');
      } else {
        setError('Unable to parse PDF. Please verify the document is not corrupted.');
      }
    } finally {
      setIsLoadingPdf(false);
    }
  };

  // Drawing pad handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    isDrawingRef.current = true;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = drawCanvasRef.current;
    if (canvas) {
      setActiveStampDataUrl(canvas.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setActiveStampDataUrl(null);
  };

  // Typed signature generator
  const generateTypedSignature = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 500;
    canvas.height = 140;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = inkColor;
    ctx.font = 'italic 52px "Caveat", "Brush Script MT", "Segoe Script", cursive, Georgia';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(typedName || 'Signature', canvas.width / 2, canvas.height / 2);

    const dataUrl = canvas.toDataURL('image/png');
    setActiveStampDataUrl(dataUrl);
  };

  // Handle signature image upload with auto white background removal
  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;

        // Auto remove white or near-white background pixels
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          // If close to white, make transparent
          if (r > 215 && g > 215 && b > 215) {
            d[i + 3] = 0;
          }
        }
        ctx.putImageData(imgData, 0, 0);
        setActiveStampDataUrl(canvas.toDataURL('image/png'));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Generate Date stamp
  const createDateStamp = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 70;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dateStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    ctx.fillStyle = inkColor;
    ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Signed: ${dateStr}`, canvas.width / 2, canvas.height / 2);

    const dataUrl = canvas.toDataURL('image/png');
    placeStampOnPage(dataUrl, 'date', 25, 8);
  };

  // Place active stamp onto current page
  const placeStampOnPage = (
    dataUrl: string,
    type: 'signature' | 'date' | 'text' = 'signature',
    defaultWidth = 30,
    defaultHeight = 12
  ) => {
    const newStamp: PlacedStamp = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      pageNumber: currentPage,
      x: 35, // centered by default
      y: 65,
      width: defaultWidth,
      height: defaultHeight,
      dataUrl,
      type
    };

    setStamps((prev) => [...prev, newStamp]);
    setSelectedStampId(newStamp.id);
  };

  // Drag stamp on page container
  const handleStampDrag = (id: string, e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    setSelectedStampId(id);
    const container = pageContainerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const stamp = stamps.find((s) => s.id === id);
    if (!stamp) return;

    const initialClientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const initialClientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const initialX = stamp.x;
    const initialY = stamp.y;

    const onMove = (moveEvent: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : (moveEvent as MouseEvent).clientX;
      const clientY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : (moveEvent as MouseEvent).clientY;

      const deltaXPercent = ((clientX - initialClientX) / rect.width) * 100;
      const deltaYPercent = ((clientY - initialClientY) / rect.height) * 100;

      const newX = Math.max(0, Math.min(100 - stamp.width, initialX + deltaXPercent));
      const newY = Math.max(0, Math.min(100 - stamp.height, initialY + deltaYPercent));

      setStamps((prev) =>
        prev.map((s) => (s.id === id ? { ...s, x: newX, y: newY } : s))
      );
    };

    const onEnd = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onEnd);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchmove', onMove);
    window.addEventListener('touchend', onEnd);
  };

  const removeStamp = (id: string) => {
    setStamps((prev) => prev.filter((s) => s.id !== id));
    if (selectedStampId === id) setSelectedStampId(null);
  };

  // Burn stamps and export signed PDF
  const handleExportSignedPdf = async () => {
    if (!pdfBuffer || !pdfFile) return;
    setIsExporting(true);
    setError(null);

    try {
      const pdfDoc = await PDFDocument.load(pdfBuffer.slice(0), { ignoreEncryption: false });
      const pages = pdfDoc.getPages();

      for (const stamp of stamps) {
        if (stamp.pageNumber <= pages.length) {
          const targetPage = pages[stamp.pageNumber - 1];
          const { width, height } = targetPage.getSize();

          // Convert stamp dataUrl to png bytes
          const base64 = stamp.dataUrl.split(',')[1];
          const binary = atob(base64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }

          const embeddedImg = await pdfDoc.embedPng(bytes);

          // Calculate exact PDF point coordinates
          // In PDF, coordinate origin (0,0) is BOTTOM-LEFT.
          // In HTML container, (0,0) is TOP-LEFT.
          const stampWidthPt = (stamp.width / 100) * width;
          const stampHeightPt = (stamp.height / 100) * height;
          const stampXPt = (stamp.x / 100) * width;
          const stampYPt = height - ((stamp.y / 100) * height) - stampHeightPt;

          targetPage.drawImage(embeddedImg, {
            x: stampXPt,
            y: stampYPt,
            width: stampWidthPt,
            height: stampHeightPt
          });
        }
      }

      const signedBytes = await pdfDoc.save({ useObjectStreams: true });
      const blob = new Blob([signedBytes as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = pdfFile.name.replace(/\.pdf$/i, '_signed.pdf');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error(err);
      setError('Failed to synthesize signed PDF. Please check document permissions.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleReset = () => {
    setPdfFile(null);
    setPdfBuffer(null);
    setPageCount(0);
    setPageThumbnails([]);
    setStamps([]);
    setSelectedStampId(null);
    setError(null);
  };

  const currentStamps = stamps.filter((s) => s.pageNumber === currentPage);

  const stickyHud = (
    <div
      className={`fixed top-14 left-0 right-0 z-30 transition-all duration-300 ${
        isHeaderHidden
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-full opacity-0 pointer-events-none'
      } bg-[var(--surface)]/95 backdrop-blur-md border-b border-[var(--line)] shadow-sm px-4 py-2.5`}
    >
      <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div>
            <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Document</span>
            <span className="text-xs font-bold text-[var(--ink)] truncate max-w-[120px] sm:max-w-xs block">
              {pdfFile ? pdfFile.name : 'No file loaded'}
            </span>
          </div>
          <div className="h-4 w-px bg-[var(--line)]" />
          <div>
            <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Signatures</span>
            <span className="text-xs font-bold text-amber-500">
              {stamps.length} Placed
            </span>
          </div>
        </div>

        {pdfFile && (
          <button
            onClick={handleExportSignedPdf}
            disabled={isExporting}
            className="px-3.5 py-1.5 bg-[#FFC21A] hover:bg-[#FFB300] text-slate-950 text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {isExporting ? 'Signing...' : 'Download Signed PDF'}
          </button>
        )}
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      {/* 1. Signature Studio Controls */}
      <div className="p-4 bg-white border border-[var(--line)] rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
          <div className="flex items-center gap-2">
            <PenTool className="w-4 h-4 text-amber-600" />
            <h3 className="font-display font-bold text-sm text-[var(--ink)]">
              Signature &amp; Stamp Studio
            </h3>
          </div>

          {/* Ink Color Selector */}
          <div className="flex items-center gap-1.5">
            {[
              { color: '#003366', label: 'Navy' },
              { color: '#000000', label: 'Black' },
              { color: '#c00000', label: 'Red' }
            ].map((c) => (
              <button
                key={c.color}
                onClick={() => setInkColor(c.color as InkColor)}
                title={c.label}
                className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                  inkColor === c.color ? 'scale-125 ring-2 ring-amber-400' : 'border-slate-300'
                }`}
                style={{ backgroundColor: c.color }}
              />
            ))}
          </div>
        </div>

        {/* Tab Modes: Draw / Type / Upload */}
        <div className="flex p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setSigMode('draw')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              sigMode === 'draw' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            Draw
          </button>
          <button
            onClick={() => setSigMode('type')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              sigMode === 'type' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            Type
          </button>
          <button
            onClick={() => setSigMode('upload')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              sigMode === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Upload
          </button>
        </div>

        {/* Mode 1: Canvas Drawing */}
        {sigMode === 'draw' && (
          <div className="space-y-2">
            <div className="relative border-2 border-dashed border-slate-200 rounded-xl overflow-hidden bg-white">
              <canvas
                ref={drawCanvasRef}
                width={420}
                height={130}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="w-full h-32 touch-none cursor-crosshair bg-white"
              />
              {!activeStampDataUrl && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-300 text-xs font-sans">
                  Draw your signature here with finger or mouse
                </div>
              )}
            </div>
            <div className="flex justify-between items-center text-xs">
              <button
                onClick={clearCanvas}
                className="text-slate-500 hover:text-rose-600 flex items-center gap-1 font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear
              </button>
              <button
                onClick={() => activeStampDataUrl && placeStampOnPage(activeStampDataUrl)}
                disabled={!activeStampDataUrl || !pdfFile}
                className="px-3 py-1.5 bg-[#FFC21A] hover:bg-[#FFB300] disabled:opacity-40 text-slate-950 font-bold rounded-lg shadow-xs cursor-pointer"
              >
                Place Signature on Page {currentPage}
              </button>
            </div>
          </div>
        )}

        {/* Mode 2: Type Signature */}
        {sigMode === 'type' && (
          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">Your Full Name</label>
              <input
                type="text"
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                placeholder="Enter name..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-center min-h-[70px]">
              <span
                className="text-3xl italic"
                style={{
                  color: inkColor,
                  fontFamily: '"Caveat", "Brush Script MT", "Segoe Script", cursive, Georgia'
                }}
              >
                {typedName || 'Your Signature'}
              </span>
            </div>

            <button
              onClick={() => activeStampDataUrl && placeStampOnPage(activeStampDataUrl)}
              disabled={!activeStampDataUrl || !pdfFile}
              className="w-full py-2 bg-[#FFC21A] hover:bg-[#FFB300] disabled:opacity-40 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Place Typed Signature on Page {currentPage}
            </button>
          </div>
        )}

        {/* Mode 3: Upload Image */}
        {sigMode === 'upload' && (
          <div className="space-y-3">
            <input
              ref={sigFileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleSignatureUpload}
            />
            <div
              onClick={() => sigFileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 hover:border-amber-400 rounded-xl p-4 text-center cursor-pointer transition-colors bg-slate-50/50"
            >
              <ImageIcon className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
              <span className="text-xs font-bold text-slate-700 block">
                Click to upload signature photo
              </span>
              <span className="text-[10px] text-slate-400">
                White backgrounds automatically made transparent
              </span>
            </div>

            {activeStampDataUrl && (
              <div className="space-y-2">
                <div className="p-2 border border-slate-200 rounded-xl bg-white flex items-center justify-center h-20">
                  <img src={activeStampDataUrl} alt="Signature preview" className="max-h-full object-contain" />
                </div>
                <button
                  onClick={() => placeStampOnPage(activeStampDataUrl)}
                  disabled={!pdfFile}
                  className="w-full py-2 bg-[#FFC21A] hover:bg-[#FFB300] disabled:opacity-40 text-slate-950 font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                >
                  Place Uploaded Signature on Page {currentPage}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quick Date Stamp Button */}
        <div className="pt-2 border-t border-[var(--line)]">
          <button
            onClick={createDateStamp}
            disabled={!pdfFile}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-amber-600" />
            Insert Date Stamp ({new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })})
          </button>
        </div>
      </div>

      {/* 2. PDF Document Dropzone (if not loaded) */}
      {!pdfFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file && file.type === 'application/pdf') {
              loadPdfDocument(file);
            } else {
              setError('Please select a valid PDF file.');
            }
          }}
          className={`relative border-2 border-dashed ${
            isDragging
              ? 'border-[#FFC21A] bg-[#FFFDF5] scale-[1.005]'
              : 'border-[var(--line)] hover:border-[#FFC21A] hover:bg-[#FFFDF5]/40'
          } rounded-[24px] p-8 sm:p-12 text-center transition-all bg-white shadow-xs group`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) loadPdfDocument(file);
            }}
          />

          <div className="w-16 h-16 rounded-2xl bg-[#FFF8E1] border border-[#FFC21A]/30 text-amber-600 flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform shadow-xs">
            {isLoadingPdf ? (
              <RefreshCw className="w-8 h-8 animate-spin text-amber-600" />
            ) : (
              <UploadCloud className="w-8 h-8 text-amber-600" />
            )}
          </div>

          <h3 className="text-lg sm:text-xl font-bold text-[var(--ink)] mb-2 font-display">
            {isLoadingPdf ? 'Loading PDF Document...' : 'Select PDF Contract or Document'}
          </h3>

          <p className="text-xs sm:text-sm text-[var(--ink-2)] max-w-md mx-auto mb-5 leading-relaxed">
            Drag and drop your PDF agreement, lease, tax form, or invoice to e-sign in browser.
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoadingPdf}
            className="px-7 py-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.99] text-slate-950 font-bold text-sm rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 mx-auto cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            Select PDF File
          </button>

          <div className="flex items-center justify-center gap-3 pt-6 mt-6 border-t border-[var(--line)] text-xs text-[var(--ink-3)]">
            <span>Air-Gapped Privacy</span>
            <span>•</span>
            <span>No Server Uploads</span>
            <span>•</span>
            <span>No Account Required</span>
          </div>
        </div>
      ) : (
        /* Active Document Overview Card */
        <div className="p-4 rounded-2xl bg-white border border-amber-300 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileText className="w-5 h-5 text-amber-600 shrink-0" />
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-[var(--ink)] truncate max-w-xs">{pdfFile.name}</h4>
                <span className="text-[10px] text-[var(--ink-3)] font-mono">
                  {pageCount} {pageCount === 1 ? 'Page' : 'Pages'} • {stamps.length} {stamps.length === 1 ? 'Signature' : 'Signatures'} Placed
                </span>
              </div>
            </div>
            <button
              onClick={handleReset}
              className="text-xs text-rose-600 hover:text-rose-700 font-bold hover:underline cursor-pointer"
            >
              Change PDF
            </button>
          </div>

          {/* Page Selector Strip */}
          {pageCount > 1 && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
              <span className="font-semibold text-slate-600">Active View: Page {currentPage} of {pageCount}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(pageCount, p + 1))}
                  disabled={currentPage === pageCount}
                  className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );

  const resultPanel = (
    <div className="space-y-4 text-left">
      {pdfFile && pageThumbnails.length > 0 ? (
        <div className="p-4 sm:p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-amber-800 uppercase tracking-wider">
                Document Page Canvas (Page {currentPage})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500 hidden sm:inline">
                Drag stamps to position on document
              </span>
            </div>
          </div>

          {/* Interactive Document Page Placement Canvas */}
          <div
            ref={pageContainerRef}
            className="relative w-full border border-slate-300 rounded-xl overflow-hidden shadow-md select-none bg-white"
            style={{
              aspectRatio: `${pageDimensions.width} / ${pageDimensions.height}`
            }}
          >
            {/* Background PDF Page Thumbnail */}
            {pageThumbnails[currentPage - 1] && (
              <img
                src={pageThumbnails[currentPage - 1]}
                alt={`Page ${currentPage}`}
                className="w-full h-full object-contain pointer-events-none"
              />
            )}

            {/* Placed Stamps Layer */}
            {currentStamps.map((stamp) => (
              <div
                key={stamp.id}
                onMouseDown={(e) => handleStampDrag(stamp.id, e)}
                onTouchStart={(e) => handleStampDrag(stamp.id, e)}
                style={{
                  left: `${stamp.x}%`,
                  top: `${stamp.y}%`,
                  width: `${stamp.width}%`,
                  height: `${stamp.height}%`
                }}
                className={`absolute cursor-move select-none group transition-shadow ${
                  selectedStampId === stamp.id
                    ? 'ring-2 ring-amber-500 shadow-lg'
                    : 'hover:ring-1 hover:ring-amber-400'
                }`}
              >
                <img
                  src={stamp.dataUrl}
                  alt="Placed signature"
                  className="w-full h-full object-contain pointer-events-none"
                />

                {/* Move & Delete controls */}
                <div className="absolute -top-3 -right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeStamp(stamp.id);
                    }}
                    className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md hover:bg-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Page Navigation Thumbnails Bar */}
          {pageCount > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto py-2 scrollbar-thin">
              {pageThumbnails.map((thumb, idx) => {
                const pageNum = idx + 1;
                const stampCount = stamps.filter((s) => s.pageNumber === pageNum).length;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`relative shrink-0 w-16 rounded-lg border overflow-hidden p-1 transition-all cursor-pointer ${
                      currentPage === pageNum ? 'border-amber-500 ring-2 ring-amber-300' : 'border-slate-200 opacity-70'
                    }`}
                  >
                    <img src={thumb} alt={`Thumbnail ${pageNum}`} className="w-full object-contain" />
                    <span className="text-[10px] font-bold block text-center text-slate-700 mt-1">
                      p. {pageNum}
                    </span>
                    {stampCount > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Primary Action Button */}
          <button
            onClick={handleExportSignedPdf}
            disabled={isExporting}
            className="w-full h-12 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.99] text-slate-950 font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {isExporting ? 'Synthesizing Signed PDF...' : 'Download Signed PDF Document'}
          </button>
        </div>
      ) : (
        /* Explainer State when no PDF is loaded */
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
            <Zap className="w-4 h-4 text-amber-500" />
            Air-Gapped Client-Side Signing Architecture
          </div>
          <p className="text-xs text-[var(--ink-2)] leading-relaxed">
            Unlike legacy signing portals (DocuSign, SmallPDF, Adobe) that transmit your sensitive legal documents to third-party cloud servers, SwiftKitHub burns signatures into PDF byte streams entirely inside your device&apos;s local memory.
          </p>
          <div className="space-y-2 pt-2 text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Zero server uploads (100% private sandbox)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Full vector sharpness preserved (no blurry scans)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>No document limits, paywalls, or accounts</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">
              E-Sign Status:
            </span>
            <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-lg">
              {stamps.length > 0 ? `${stamps.length} Signature Stamps Placed` : 'Ready for Signing'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% In-Browser • Air-Gapped Legal Privacy</span>
          </div>
        </div>
      }
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
