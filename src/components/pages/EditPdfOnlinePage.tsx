import React, { useState, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { FileText, Upload, Download, Check, ShieldCheck, Sparkles, Plus, Type, RefreshCw, Trash2 } from 'lucide-react';

interface EditPdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface TextAnnotation {
  id: string;
  pageIndex: number;
  text: string;
  x: number;
  y: number;
  size: number;
  color: string;
}

export const EditPdfOnlinePage: React.FC<EditPdfPageProps> = ({ route }) => {
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [pageCount, setPageCount] = useState<number>(0);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [annotations, setAnnotations] = useState<TextAnnotation[]>([
    { id: '1', pageIndex: 0, text: 'Approved & Signed', x: 50, y: 100, size: 14, color: '#FFC21A' },
  ]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    setPdfBytes(bytes);

    try {
      const doc = await PDFDocument.load(bytes);
      setPageCount(doc.getPageCount());
      setCurrentPageIndex(0);
      setDownloadUrl(null);
    } catch (err) {
      console.error('Error loading PDF document:', err);
    }
  };

  const addAnnotation = () => {
    const newAnn: TextAnnotation = {
      id: Date.now().toString(),
      pageIndex: currentPageIndex,
      text: 'Sample Annotation Text',
      x: 50,
      y: 150,
      size: 12,
      color: '#000000',
    };
    setAnnotations([...annotations, newAnn]);
  };

  const updateAnnotation = (id: string, updates: Partial<TextAnnotation>) => {
    setAnnotations(annotations.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  };

  const removeAnnotation = (id: string) => {
    setAnnotations(annotations.filter((a) => a.id !== id));
  };

  const exportModifiedPdf = async () => {
    if (!pdfBytes) return;
    setIsProcessing(true);

    try {
      const doc = await PDFDocument.load(pdfBytes);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const pages = doc.getPages();

      annotations.forEach((ann) => {
        if (ann.pageIndex < pages.length && ann.text.trim()) {
          const page = pages[ann.pageIndex];

          // Parse hex color into 0-1 rgb
          const hex = ann.color.replace('#', '');
          const r = parseInt(hex.substring(0, 2), 16) / 255 || 0;
          const g = parseInt(hex.substring(2, 4), 16) / 255 || 0;
          const b = parseInt(hex.substring(4, 6), 16) / 255 || 0;

          page.drawText(ann.text, {
            x: ann.x,
            y: ann.y,
            size: ann.size,
            font,
            color: rgb(r, g, b),
          });
        }
      });

      const modifiedBytes = await doc.save();
      const blob = new Blob([modifiedBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
    } catch (err) {
      console.error('Error modifying PDF document:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="PDF Studio V2"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white">
                {pageCount > 0 ? `${pageCount} Pages` : 'Ready'}
              </span>
              <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                {fileName ? fileName : 'Upload PDF'}
              </span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <span className="text-xs font-mono text-amber-400 hidden sm:inline">
              {annotations.length} Annotations
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportModifiedPdf}
              disabled={!pdfBytes || isProcessing}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>{isProcessing ? 'Applying...' : 'Apply & Save'}</span>
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-amber-400" /> Quick Overlays:
          </span>
          <button
            onClick={() => {
              setAnnotations([
                ...annotations,
                { id: Date.now().toString(), pageIndex: 0, text: 'CONFIDENTIAL', x: 180, y: 700, size: 28, color: '#EF4444' },
              ]);
            }}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono"
          >
            + CONFIDENTIAL Stamp
          </button>
          <button
            onClick={() => {
              setAnnotations([
                ...annotations,
                { id: Date.now().toString(), pageIndex: 0, text: `Date: ${new Date().toLocaleDateString()}`, x: 50, y: 50, size: 10, color: '#64748B' },
              ]);
            }}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono"
          >
            + Current Date
          </button>
        </div>
      }
      inputsPanel={
        <div className="space-y-5">
          {/* File Upload Dropzone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-800 hover:border-amber-400/60 bg-slate-950/60 rounded-xl p-6 text-center cursor-pointer transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Upload className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <span className="text-sm font-semibold text-white block">
              {fileName ? fileName : 'Click to Upload PDF Document'}
            </span>
            <span className="text-xs text-slate-400 block mt-1">
              {pageCount > 0 ? `${pageCount} pages detected in memory` : '100% processed in browser. Zero server upload.'}
            </span>
          </div>

          {/* Page Selector & Annotations */}
          {pageCount > 0 && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-300 font-bold">Target Page to Annotate:</span>
                <select
                  value={currentPageIndex}
                  onChange={(e) => setCurrentPageIndex(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-white"
                >
                  {Array.from({ length: pageCount }).map((_, i) => (
                    <option key={i} value={i}>
                      Page {i + 1}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-300 font-bold">Text Overlays & Annotations:</span>
                <button
                  onClick={addAnnotation}
                  className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-400 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Text Field
                </button>
              </div>

              <div className="space-y-3">
                {annotations
                  .filter((a) => a.pageIndex === currentPageIndex)
                  .map((ann) => (
                    <div
                      key={ann.id}
                      className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={ann.text}
                          onChange={(e) => updateAnnotation(ann.id, { text: e.target.value })}
                          placeholder="Annotation text..."
                          className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-white"
                        />
                        <button
                          onClick={() => removeAnnotation(ann.id)}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-[11px] text-slate-400">
                        <div>
                          <span>X Pos</span>
                          <input
                            type="number"
                            value={ann.x}
                            onChange={(e) => updateAnnotation(ann.id, { x: Number(e.target.value) })}
                            className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white mt-0.5"
                          />
                        </div>
                        <div>
                          <span>Y Pos</span>
                          <input
                            type="number"
                            value={ann.y}
                            onChange={(e) => updateAnnotation(ann.id, { y: Number(e.target.value) })}
                            className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white mt-0.5"
                          />
                        </div>
                        <div>
                          <span>Font Pt</span>
                          <input
                            type="number"
                            value={ann.size}
                            onChange={(e) => updateAnnotation(ann.id, { size: Number(e.target.value) })}
                            className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white mt-0.5"
                          />
                        </div>
                        <div>
                          <span>Color</span>
                          <input
                            type="color"
                            value={ann.color}
                            onChange={(e) => updateAnnotation(ann.id, { color: e.target.value })}
                            className="w-full h-7 rounded bg-transparent border-0 cursor-pointer mt-0.5"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Export Modified PDF
            </h2>
            <span className="text-xs text-amber-400 font-mono font-bold">100% In-Browser</span>
          </div>

          {downloadUrl ? (
            <div className="p-5 rounded-xl bg-gradient-to-br from-emerald-950/20 via-slate-900 to-slate-950 border border-emerald-500/30 text-center font-mono space-y-3">
              <Check className="w-8 h-8 text-emerald-400 mx-auto" />
              <span className="text-sm font-bold text-white block">
                PDF Successfully Modified & Compiled!
              </span>
              <a
                href={downloadUrl}
                download={`edited-${fileName || 'document.pdf'}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors"
              >
                <Download className="w-4 h-4" /> Download Edited PDF
              </a>
            </div>
          ) : (
            <div className="p-8 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono text-xs text-slate-500 space-y-2">
              <FileText className="w-8 h-8 mx-auto text-slate-700" />
              <span>Upload a PDF and click &apos;Apply &amp; Save&apos; to download your edited document.</span>
            </div>
          )}

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Air-gapped security. PDF document manipulation runs entirely in local RAM.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="edit-pdf-online" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default EditPdfOnlinePage;
