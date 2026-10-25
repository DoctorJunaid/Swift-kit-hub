import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { CATEGORIES } from '../../config/categories';
import { CATEGORY_THEME } from '../../lib/tools-registry';
import { FileUp, FileText, ArrowRightLeft, Download, RotateCcw, X, Loader2, Info } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.js?url';
import { PDFDocument, degrees } from 'pdf-lib';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

interface RotateReorderPdfPageProps {
  route: RouteDefinition;
}

interface PdfPageData {
  id: string;
  originalIndex: number;
  thumbnailUrl: string;
  rotation: number;
}

const SortablePageItem = ({ page, onRotate, onDelete }: { page: PdfPageData, onRotate: (id: string) => void, onDelete: (id: string) => void }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group bg-white rounded-xl border-2 ${isDragging ? 'border-indigo-500 shadow-xl opacity-80' : 'border-slate-200 shadow-sm'} overflow-hidden aspect-[3/4] flex flex-col`}
    >
      <div
        {...attributes}
        {...listeners}
        className="flex-1 w-full flex items-center justify-center bg-slate-50 cursor-grab active:cursor-grabbing p-2"
      >
        <img
          src={page.thumbnailUrl}
          alt={`Page ${page.originalIndex + 1}`}
          className="max-w-full max-h-full object-contain pointer-events-none transition-transform duration-200"
          style={{ transform: `rotate(${page.rotation}deg)` }}
        />
      </div>
      <div className="h-8 bg-slate-100 border-t border-slate-200 flex items-center justify-between px-2 shrink-0">
        <span className="text-xs font-semibold text-slate-500">Pg {page.originalIndex + 1}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onRotate(page.id); }}
            className="p-1 hover:bg-slate-200 rounded text-slate-600 transition-colors"
            title="Rotate Page"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onDelete(page.id); }}
            className="p-1 hover:bg-red-100 rounded text-red-500 transition-colors"
            title="Delete Page"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const RotateReorderPdfPage: React.FC<RotateReorderPdfPageProps> = ({ route }) => {
  const parentCategory = CATEGORIES.find((c) => c.slug === 'pdf-document-tools') || CATEGORIES[0];
  const theme = CATEGORY_THEME['pdf-document'];

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfArrayBuffer, setPdfArrayBuffer] = useState<ArrayBuffer | null>(null);
  const [pages, setPages] = useState<PdfPageData[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setError('Please select a valid PDF file.');
      return;
    }

    setPdfFile(file);
    setIsProcessing(true);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      setPdfArrayBuffer(arrayBuffer);

      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages;
      const pageData: PdfPageData[] = [];

      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.0 });

        // Target a reasonable thumbnail size
        const targetWidth = 300;
        const scale = targetWidth / viewport.width;
        const scaledViewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = scaledViewport.width;
        canvas.height = scaledViewport.height;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          await page.render({ canvasContext: ctx, viewport: scaledViewport }).promise;
          pageData.push({
            id: `page-${i}`,
            originalIndex: i - 1,
            thumbnailUrl: canvas.toDataURL('image/jpeg', 0.8),
            rotation: 0
          });
        }
      }

      setPages(pageData);
    } catch (err) {
      console.error(err);
      setError('Error reading PDF. It might be corrupted or password-protected.');
      setPdfFile(null);
      setPdfArrayBuffer(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setPages((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleReverseOrder = () => {
    setPages([...pages].reverse());
  };

  const handleRotatePage = (id: string) => {
    setPages(pages.map(p => p.id === id ? { ...p, rotation: (p.rotation + 90) % 360 } : p));
  };

  const handleDeletePage = (id: string) => {
    if (pages.length <= 1) {
      setError('Cannot delete the last page.');
      return;
    }
    setPages(pages.filter(p => p.id !== id));
  };

  const handleReset = () => {
    setPages([...pages].sort((a, b) => a.originalIndex - b.originalIndex).map(p => ({...p, rotation: 0})));
  };

  const handleClear = () => {
    setPdfFile(null);
    setPdfArrayBuffer(null);
    setPages([]);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExport = async () => {
    if (!pdfArrayBuffer || pages.length === 0 || !pdfFile) return;
    setIsProcessing(true);
    try {
      const originalPdfDoc = await PDFDocument.load(pdfArrayBuffer);
      const newPdfDoc = await PDFDocument.create();

      const pageIndices = pages.map(p => p.originalIndex);
      const copiedPages = await newPdfDoc.copyPages(originalPdfDoc, pageIndices);

      copiedPages.forEach((page, index) => {
        const pData = pages[index];
        if (pData.rotation !== 0) {
            const currentRotation = page.getRotation().angle;
            page.setRotation(degrees(currentRotation + pData.rotation));
        }
        newPdfDoc.addPage(page);
      });

      const pdfBytes = await newPdfDoc.save();
      const blob = new Blob([pdfBytes.buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rearranged_${pdfFile.name}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setError('Error exporting PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <Breadcrumbs
        items={[
          { label: parentCategory.name, path: parentCategory.path },
          { label: route.targetKeyword || route.h1 },
        ]}
      />

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-slate-200">
        <div className="flex-1 min-w-0">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase mb-3" style={{ backgroundColor: theme.badgeBgLight, color: theme.badgeTextLight }}>
            <FileText className="w-3.5 h-3.5" />
            <span>100% Client-Side Private Processing</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-medium text-slate-900 tracking-tight leading-tight font-sans">
            {route.h1}
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-slate-500 font-light mt-2.5 max-w-3xl leading-relaxed font-sans">
            {route.subtitle}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-8">
        {!pdfFile ? (
          <div className="p-8 sm:p-16 flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-200 m-4 sm:m-8 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf"
              className="hidden"
            />
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6" style={{ backgroundColor: theme.badgeBgLight, color: theme.badgeTextLight }}>
              <FileUp className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Upload PDF Document</h3>
            <p className="text-slate-500 max-w-sm mb-6">
              Drag and drop your PDF here, or click to browse. Files are processed entirely in your browser.
            </p>
            <button className="px-6 py-3 rounded-xl font-medium text-white shadow-sm transition-transform hover:-translate-y-0.5" style={{ backgroundColor: theme.to }}>
              Select PDF File
            </button>

            {error && (
              <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl text-sm max-w-md w-full border border-red-100">
                {error}
              </div>
            )}
            {isProcessing && (
              <div className="mt-6 flex items-center text-indigo-600 gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm font-medium">Processing document...</span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col h-[700px]">
            {/* Toolbar */}
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-white shadow-sm border border-slate-200" style={{ color: theme.to }}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900 text-sm truncate max-w-[200px] sm:max-w-xs">{pdfFile.name}</h3>
                    <p className="text-xs text-slate-500">{pages.length} pages • {(pdfFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleReverseOrder}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Reverse Order</span>
                </button>
                <button
                  onClick={handleReset}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="hidden sm:inline">Reset Order</span>
                </button>
                <button
                  onClick={handleClear}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
                <button
                  onClick={handleExport}
                  disabled={isProcessing || pages.length === 0}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg shadow-sm hover:opacity-90 disabled:opacity-50 transition-opacity ml-2"
                  style={{ backgroundColor: theme.to }}
                >
                  {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  <span>Export PDF</span>
                </button>
              </div>
            </div>

            {/* Workspace */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-100/50 relative">
              {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100">
                  {error}
                </div>
              )}

              <div className="mb-4 flex items-start gap-2 text-sm text-slate-500 bg-blue-50/50 text-blue-800 p-3 rounded-xl border border-blue-100">
                 <Info className="w-5 h-5 shrink-0 text-blue-500" />
                 <p>Drag and drop pages to reorder them. Use the tools below each page to rotate or delete them.</p>
              </div>

              {isProcessing && pages.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-100/50 z-10">
                   <div className="flex flex-col items-center gap-3">
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                      <span className="text-slate-600 font-medium">Generating thumbnails...</span>
                   </div>
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={pages.map(p => p.id)}
                    strategy={rectSortingStrategy}
                  >
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {pages.map((page) => (
                        <SortablePageItem
                          key={page.id}
                          page={page}
                          onRotate={handleRotatePage}
                          onDelete={handleDeletePage}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
