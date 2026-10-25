import React, { useState, useCallback } from 'react';
import { UploadCloud, RotateCw, RotateCcw, Trash2, Download, GripVertical } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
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

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export interface PdfPageData {
  id: string;
  originalIndex: number;
  rotation: number;
  previewUrl: string;
  isDeleted: boolean;
}

const SortablePdfPage = ({
  page,
  index,
  onRotate,
  onDelete
}: {
  page: PdfPageData;
  index: number;
  onRotate: (id: string, deg: number) => void;
  onDelete: (id: string) => void;
  isLastPage: boolean;
}) => {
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
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative group rounded-xl border border-[var(--line)] bg-[var(--surface-2)] overflow-hidden flex flex-col shadow-sm transition-shadow hover:shadow-md ${isDragging ? 'ring-2 ring-indigo-500' : ''}`}
    >
      <div className="absolute top-2 left-2 z-20 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
        {index + 1}
      </div>

      <div
        className="absolute top-2 right-2 z-20 p-1.5 bg-white/80 hover:bg-white rounded-md cursor-grab active:cursor-grabbing text-slate-500 hover:text-indigo-600 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-4 h-4" />
      </div>

      <div className="p-4 flex-1 flex items-center justify-center bg-[#F3F4F6] overflow-hidden relative">
        <img
          src={page.previewUrl}
          alt={`Page ${page.originalIndex + 1}`}
          className="max-h-40 max-w-full object-contain shadow-sm border border-black/10 transition-transform duration-300"
          style={{ transform: `rotate(${page.rotation}deg)` }}
        />
      </div>

      <div className="border-t border-[var(--line)] bg-white p-2 flex justify-between items-center gap-1 z-20">
        <button
          onClick={() => onRotate(page.id, -90)}
          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors cursor-pointer"
          title="Rotate Counter-Clockwise"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={() => onRotate(page.id, 90)}
          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors cursor-pointer"
          title="Rotate Clockwise"
        >
          <RotateCw className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(page.id)}
          disabled={isLastPage}
          className={`p-1.5 rounded-md transition-colors ml-auto ${isLastPage ? 'text-slate-300 cursor-not-allowed' : 'text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer'}`}
          title="Delete Page"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const RotateReorderPdfTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PdfPageData[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Start drag after moving 5px to distinguish from clicks
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleFileDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      await processPdf(droppedFile);
    } else {
      setError('Please upload a valid PDF file.');
    }
  }, []);

  const handleFileInput = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      await processPdf(selectedFile);
    } else {
      setError('Please upload a valid PDF file.');
    }
  }, []);

  const processPdf = async (selectedFile: File) => {
    setIsProcessing(true);
    setError(null);
    setFile(selectedFile);

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages;
      const newPages: PdfPageData[] = [];

      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.0 });

        const scale = Math.min(300 / viewport.width, 300 / viewport.height);
        const scaledViewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) continue;

        canvas.height = scaledViewport.height;
        canvas.width = scaledViewport.width;

        await page.render({
          canvasContext: context,
          viewport: scaledViewport
        }).promise;

        newPages.push({
          id: `page-${i}`,
          originalIndex: i - 1,
          rotation: 0,
          previewUrl: canvas.toDataURL(),
          isDeleted: false
        });
      }

      setPages(newPages);
    } catch (err) {
      console.error(err);
      setError('Failed to read the PDF file. It might be corrupted or encrypted.');
      setFile(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRotatePage = (id: string, deg: number) => {
    setPages(pages.map(p => p.id === id ? { ...p, rotation: p.rotation + deg } : p));
  };

  const handleDeletePage = (id: string) => {
    setPages(pages.map(p => p.id === id ? { ...p, isDeleted: true } : p));
  };

  const handleRotateAll = () => {
    setPages(pages.map(p => ({ ...p, rotation: p.rotation + 90 })));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setPages((items) => {
        const activePagesList = items.filter(p => !p.isDeleted);

        const activeIndexInVisible = activePagesList.findIndex(p => p.id === active.id);
        const overIndexInVisible = activePagesList.findIndex(p => p.id === over.id);

        if (activeIndexInVisible !== -1 && overIndexInVisible !== -1) {
          const newVisibleList = arrayMove(activePagesList, activeIndexInVisible, overIndexInVisible);

          // Reconstruct the full list preserving deleted items at the end (or as they were)
          // For simplicity, we just put deleted items at the end
          const deletedItems = items.filter(p => p.isDeleted);
          return [...newVisibleList, ...deletedItems];
        }

        return items;
      });
    }
  };

  const handleDownload = async () => {
    if (!file) return;
    setIsGenerating(true);
    setError(null);

    try {
      const activePagesList = pages.filter(p => !p.isDeleted);

      const arrayBuffer = await file.arrayBuffer();
      const originalPdf = await PDFDocument.load(arrayBuffer);
      const newPdf = await PDFDocument.create();

      for (const pageData of activePagesList) {
        const [copiedPage] = await newPdf.copyPages(originalPdf, [pageData.originalIndex]);

        // Apply cumulative rotation
        // pdf-lib rotation is clockwise and absolute. We need to add our rotation to its existing rotation.
        const currentRotation = copiedPage.getRotation().angle;
        // Normalize rotation to 0-360
        const totalRotation = (currentRotation + pageData.rotation) % 360;
        const normalizedRotation = totalRotation < 0 ? 360 + totalRotation : totalRotation;

        copiedPage.setRotation(degrees(normalizedRotation));

        newPdf.addPage(copiedPage);
      }

      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `modified_${file.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setError('Failed to generate the PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  if (!file) {
    return (
      <div
        className="w-full flex flex-col justify-center items-center h-64 border-2 border-dashed border-[var(--line)] rounded-2xl bg-[var(--surface-2)] transition-colors hover:bg-[var(--surface)] hover:border-indigo-500 cursor-pointer text-center px-4"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleFileDrop}
        onClick={() => document.getElementById('pdf-upload')?.click()}
      >
        <input
          type="file"
          id="pdf-upload"
          accept=".pdf"
          className="hidden"
          onChange={handleFileInput}
        />
        <UploadCloud className="w-12 h-12 text-indigo-500 mb-4" />
        <h3 className="text-lg font-bold text-[var(--ink)]">Drag & Drop your PDF here</h3>
        <p className="text-sm text-[var(--ink-2)] mt-1">or click to browse from your device</p>
        {error && <p className="text-sm text-[#F04438] mt-4 font-medium">{error}</p>}
        {isProcessing && <p className="text-sm text-indigo-500 mt-4 font-medium">Processing your PDF...</p>}
      </div>
    );
  }

  const activePages = pages.filter(p => !p.isDeleted);

  return (
    <div className="w-full bg-[var(--surface)] border border-[var(--line)] rounded-2xl p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-[var(--ink)]">Manage Pages</h2>
          <p className="text-sm text-[var(--ink-2)]">Drag pages to reorder, rotate or delete them.</p>
        </div>
        <div className="flex gap-2">
          <button
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--surface-2)] border border-[var(--line)] rounded-lg text-sm font-medium text-[var(--ink)] hover:bg-[#FFC21A] transition-colors"
            onClick={handleRotateAll}
          >
            <RotateCw className="w-4 h-4" />
            Rotate All
          </button>
          <button
            className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-sm font-medium shadow-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
            onClick={handleDownload}
            disabled={isGenerating || activePages.length === 0}
          >
            <Download className="w-4 h-4" />
            {isGenerating ? 'Generating...' : 'Download PDF'}
          </button>
        </div>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">{error}</div>}

      {activePages.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-[var(--line)] rounded-xl">
          <p className="text-[var(--ink-2)] mb-2">All pages have been deleted.</p>
          <button
            onClick={() => setPages(pages.map(p => ({ ...p, isDeleted: false })))}
            className="text-indigo-600 font-medium hover:underline text-sm"
          >
            Restore all pages
          </button>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={activePages.map(p => p.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {activePages.map((page, index) => (
                <SortablePdfPage
                  key={page.id}
                  page={page}
                  index={index}
                  onRotate={handleRotatePage}
                  onDelete={handleDeletePage}
                  isLastPage={activePages.length <= 1}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
};
