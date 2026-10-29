import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const IMAGE_TO_PDF_TAKEAWAYS = [
  'Multi-Image PDF Compilation: Convert JPG, PNG, and WebP graphics into clean, multipage PDF documents in seconds.',
  'Responsive Page Geometry: Choose between original dimensions, standard A4, or US Letter page formats with automatic DPI scaling.',
  'Private & Offline Ready: All image raster decoding and PDF wrapping execute entirely within your local browser sandbox.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  UploadCloud,
  FileImage,
  Trash2,
  MoveUp,
  MoveDown,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  Settings,
  Layers
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

interface ImageToPdfConverterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface ImageItem {
  id: string;
  file: File;
  name: string;
  size: number;
  previewUrl: string;
}

export const ImageToPdfConverterPage: React.FC<ImageToPdfConverterPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();
  const [images, setImages] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<'A4' | 'Letter' | 'Fit'>('A4');
  const [orientation, setOrientation] = useState<'Portrait' | 'Landscape' | 'Auto'>('Auto');
  const [margin, setMargin] = useState<'None' | 'Small' | 'Large'>('None');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      images.forEach(img => URL.revokeObjectURL(img.previewUrl));
    };
  }, [images]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setError(null);
    setStatusMessage(null);

    const validExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    const newItems: ImageItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isImage = file.type.startsWith('image/') || validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

      if (isImage) {
        newItems.push({
          id: Math.random().toString(36).substring(2, 9),
          file,
          name: file.name,
          size: file.size,
          previewUrl: URL.createObjectURL(file)
        });
      }
    }

    if (newItems.length === 0) {
      setError('Please select valid JPG, PNG, or WebP image files.');
      return;
    }

    setImages(prev => [...prev, ...newItems]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const found = prev.find(i => i.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter(i => i.id !== id);
    });
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === images.length - 1)
    ) return;

    const newItems = [...images];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    [newItems[index], newItems[targetIdx]] = [newItems[targetIdx], newItems[index]];
    setImages(newItems);
  };

  const handleReset = () => {
    images.forEach(img => URL.revokeObjectURL(img.previewUrl));
    setImages([]);
    setError(null);
    setStatusMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Convert WebP/unsupported images to PNG bytes via browser Canvas
  const fileToPngBytes = async (file: File): Promise<Uint8Array> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(async blob => {
          if (!blob) {
            reject(new Error('Canvas blob generation failed'));
            return;
          }
          const buf = await blob.arrayBuffer();
          resolve(new Uint8Array(buf));
        }, 'image/png');
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`Failed to load image "${file.name}"`));
      };
      img.src = url;
    });
  };

  const generatePdf = async () => {
    if (images.length === 0) {
      setError('Please upload at least one image.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setStatusMessage('Generating multi-page PDF in browser memory...');

    try {
      const pdfDoc = await PDFDocument.create();

      // Standard page dimensions in points (72 points = 1 inch)
      const A4 = { w: 595.28, h: 841.89 };
      const LETTER = { w: 612.0, h: 792.0 };
      const marginPt = margin === 'None' ? 0 : margin === 'Small' ? 28.35 : 56.7;

      for (const item of images) {
        const file = item.file;
        let embeddedImage: any = null;

        if (file.type === 'image/jpeg' || file.name.toLowerCase().endsWith('.jpg') || file.name.toLowerCase().endsWith('.jpeg')) {
          const buf = await file.arrayBuffer();
          embeddedImage = await pdfDoc.embedJpg(buf);
        } else if (file.type === 'image/png' || file.name.toLowerCase().endsWith('.png')) {
          const buf = await file.arrayBuffer();
          embeddedImage = await pdfDoc.embedPng(buf);
        } else {
          // Convert WebP or other format via canvas to PNG bytes
          const pngBytes = await fileToPngBytes(file);
          embeddedImage = await pdfDoc.embedPng(pngBytes);
        }

        const imgWidth = embeddedImage.width;
        const imgHeight = embeddedImage.height;

        let pageWidth = A4.w;
        let pageHeight = A4.h;

        if (pageSize === 'Letter') {
          pageWidth = LETTER.w;
          pageHeight = LETTER.h;
        }

        // Apply orientation
        if (pageSize !== 'Fit') {
          let isLandscape = false;
          if (orientation === 'Landscape') {
            isLandscape = true;
          } else if (orientation === 'Auto') {
            isLandscape = imgWidth > imgHeight;
          }

          if (isLandscape) {
            const temp = pageWidth;
            pageWidth = pageHeight;
            pageHeight = temp;
          }
        } else {
          // Fit to Image: page matches image size exactly + margins
          pageWidth = imgWidth + marginPt * 2;
          pageHeight = imgHeight + marginPt * 2;
        }

        const availableWidth = Math.max(10, pageWidth - marginPt * 2);
        const availableHeight = Math.max(10, pageHeight - marginPt * 2);

        const scale = Math.min(availableWidth / imgWidth, availableHeight / imgHeight);
        const drawWidth = imgWidth * scale;
        const drawHeight = imgHeight * scale;

        const x = marginPt + (availableWidth - drawWidth) / 2;
        const y = marginPt + (availableHeight - drawHeight) / 2;

        const page = pdfDoc.addPage([pageWidth, pageHeight]);
        page.drawImage(embeddedImage, {
          x,
          y,
          width: drawWidth,
          height: drawHeight
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `images-converted-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 60000);

      setStatusMessage(`Successfully converted ${images.length} images into PDF.`);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to create PDF from images.');
    } finally {
      setIsProcessing(false);
    }
  };

  const totalSizeBytes = images.reduce((acc, img) => acc + img.size, 0);
  const formattedTotalSize =
    totalSizeBytes > 1048576
      ? `${(totalSizeBytes / (1024 * 1024)).toFixed(2)} MB`
      : `${(totalSizeBytes / 1024).toFixed(1)} KB`;

  return (
    <>
      {/* Mobile Sticky HUD Bar */}
      <div
        className="md:hidden fixed left-0 right-0 z-40 bg-[var(--surface)]/95 backdrop-blur-md border-b border-[var(--line)] px-4 py-2.5 transition-all duration-200"
        style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
      >
        <div className="flex items-center justify-between gap-2 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div>
              <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Images</span>
              <span className="text-xs font-bold text-amber-400">{images.length}</span>
            </div>
            <div className="h-4 w-px bg-[var(--line)]" />
            <div>
              <span className="text-[10px] text-[var(--ink-3)] uppercase tracking-wider block">Format</span>
              <span className="text-xs font-bold text-[var(--ink)]">{pageSize}</span>
            </div>
          </div>
          {images.length > 0 ? (
            <button
              onClick={generatePdf}
              disabled={isProcessing}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Create PDF
            </button>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
            >
              Add Images
            </button>
          )}
        </div>
      </div>

      <ToolPageTemplate
        route={route}
        mode={'unit' as any}
        onModeChange={() => {}}
        onReset={handleReset}
        onShare={() => {}}
        presetRow={
          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            <div className="flex flex-wrap items-center gap-3">
              {/* Page Size Selector */}
              <div className="flex items-center gap-1 p-1 bg-[var(--surface-2)] rounded-xl border border-[var(--line)]">
                {(['A4', 'Letter', 'Fit'] as const).map(size => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setPageSize(size)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      pageSize === size
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {size === 'Fit' ? 'Fit Image' : size}
                  </button>
                ))}
              </div>

              {/* Margins */}
              <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-[var(--line)]">
                {(['None', 'Small', 'Large'] as const).map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMargin(m)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      margin === m
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {m} Margin
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <span>100% Client-Side Conversion • No Cloud Uploads</span>
            </div>
          </div>
        }
        inputsPanel={
          <div className="space-y-6">
            {/* Upload Area */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#FFC21A] hover:border-[#FFB300] hover:bg-[#FFFDF5] rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 bg-white group"
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileUpload}
                disabled={isProcessing}
              />
              <div className="w-14 h-14 bg-[#FFF4CF] text-[#B45309] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#FFC21A]/40 group-hover:scale-105 transition-transform">
                <UploadCloud className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-1">
                Click or Drop JPG, PNG, or WebP Images
              </h3>
              <p className="text-xs text-[var(--ink-3)] max-w-sm mx-auto">
                Select one or multiple images to convert into a clean PDF document. Reorder pages below.
              </p>
            </div>

            {/* Images List */}
            {images.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink-2)] uppercase tracking-wider">
                    Images Queue ({images.length})
                  </span>
                  <button
                    onClick={handleReset}
                    className="text-xs text-rose-400 hover:text-rose-300 font-semibold transition-colors"
                  >
                    Clear All
                  </button>
                </div>

                <div className="space-y-2">
                  {images.map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 bg-white border border-[var(--line)] rounded-xl hover:border-slate-400 transition-colors"
                    >
                      <div className="w-12 h-12 rounded-lg bg-white overflow-hidden shrink-0 border border-[var(--line)] flex items-center justify-center">
                        <img
                          src={item.previewUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[var(--ink)] truncate">{item.name}</p>
                        <p className="text-[11px] text-[var(--ink-3)]">
                          Page {idx + 1} • {(item.size / 1024).toFixed(1)} KB
                        </p>
                      </div>

                      <div className="flex items-center gap-1 border-r border-[var(--line)] pr-2">
                        <button
                          type="button"
                          onClick={() => moveImage(idx, 'up')}
                          disabled={idx === 0}
                          title="Move Up"
                          className="p-1 rounded text-[var(--ink-3)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)] disabled:opacity-20"
                        >
                          <MoveUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(idx, 'down')}
                          disabled={idx === images.length - 1}
                          title="Move Down"
                          className="p-1 rounded text-[var(--ink-3)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)] disabled:opacity-20"
                        >
                          <MoveDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeImage(item.id)}
                        title="Remove Image"
                        className="p-1.5 text-[var(--ink-3)] hover:text-rose-400 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Generate PDF Trigger */}
                <button
                  type="button"
                  onClick={generatePdf}
                  disabled={isProcessing || images.length === 0}
                  className="w-full h-12 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  {isProcessing ? (
                    <span>Generating PDF...</span>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Convert {images.length} Images to PDF &amp; Download</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Status Message */}
            {statusMessage && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>
        }
        resultPanel={
          <div className="space-y-6">
            <h2 className="text-sm font-bold text-[var(--ink)] uppercase tracking-wider">
              Output Configuration
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <KpiTile
                label="Images Loaded"
                value={images.length.toString()}
                subtext="Output page total"
              />
              <KpiTile
                label="Page Size"
                value={pageSize}
                subtext="Document dimensions"
              />
              <KpiTile
                label="Page Margin"
                value={margin}
                subtext="Border spacing"
              />
              <KpiTile
                label="Total Payload"
                value={formattedTotalSize}
                subtext="Uncompressed image data"
              />
            </div>

            {/* Privacy Guarantee */}
            <div className="p-5 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--line)] space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <ShieldCheck className="w-4 h-4" />
                100% Private Client-Side Conversion
              </div>
              <p className="text-xs text-[var(--ink-2)] leading-relaxed">
                Photos, scanned receipts, and graphic files never traverse the network. Your PDF document is synthesized directly within your browser using <code className="px-1 py-0.5 bg-[var(--surface)] rounded text-amber-400">pdf-lib</code>.
              </p>
            </div>
          </div>
        }
        analysisTabs={
          <div className="space-y-8">
            <GuideAccordion
              title="Image to PDF Conversion Technical Guide"
              takeaways={IMAGE_TO_PDF_TAKEAWAYS}
            >
              <div className="space-y-4 text-xs text-[var(--ink-2)] leading-relaxed">
                <h4 className="text-sm font-bold text-[var(--ink)]">Lossless Image Embedding</h4>
                <p>
                  JPEG and PNG images are embedded directly into the PDF container without quality loss. For WebP files, the browser decodes raster pixels via high-precision canvas rendering and packages them as lossless PNG streams.
                </p>
                <h4 className="text-sm font-bold text-[var(--ink)] pt-2">Page Layout &amp; Margin Rules</h4>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong>A4 &amp; Letter:</strong> Automatically centers and scales each image to fit the printable area while maintaining the original aspect ratio.</li>
                  <li><strong>Fit Image:</strong> Adjusts every PDF page's width and height to match each image's exact pixel dimensions, ideal for design portfolios.</li>
                </ul>
              </div>
            </GuideAccordion>

            <BentoSeoSection route={route} currencySymbol={currencySymbol} />
            <RecommendedToolsRail currentSlug={route.slug} />
          </div>
        }
        showModeToggle={false}
      />
    </>
  );
};
