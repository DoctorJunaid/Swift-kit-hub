import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FileUp, Trash2, GripVertical, File, Download, Layers } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

interface PdfFile {
  id: string;
  file: File;
  pageCount: number | null;
}

const SortablePdfItem = ({
  item,
  onRemove
}: {
  item: PdfFile;
  onRemove: (id: string) => void
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : 0,
    position: 'relative' as const,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-4 p-4 mb-3 bg-white rounded-2xl border ${isDragging ? 'border-indigo-500 shadow-lg' : 'border-slate-200 shadow-sm'} group transition-all`}
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-indigo-500 p-1"
      >
        <GripVertical className="w-5 h-5" />
      </div>

      <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
        <File className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="font-medium text-slate-900 truncate text-sm">
          {item.file.name}
        </div>
        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
          <span>{(item.file.size / 1024 / 1024).toFixed(2)} MB</span>
          {item.pageCount && (
            <>
              <span className="w-1 h-1 rounded-full bg-slate-300" />
              <span className="font-medium text-indigo-600">{item.pageCount} pages</span>
            </>
          )}
        </div>
      </div>

      <button
        onClick={() => onRemove(item.id)}
        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
        title="Remove file"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};

export const MergePdfTool: React.FC = () => {
  const [files, setFiles] = useState<PdfFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mergedPdfUrl, setMergedPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setError(null);
    const newFiles: PdfFile[] = [];

    for (const file of acceptedFiles) {
      if (file.type !== 'application/pdf') {
        setError('Only PDF files are supported.');
        continue;
      }

      // Fast fail if it's password protected or completely unreadable
      try {
         const arrayBuffer = await file.arrayBuffer();
         const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: false });
         const count = pdfDoc.getPageCount();

         const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

         const newFile: PdfFile = { id, file, pageCount: count };
         newFiles.push(newFile);
      } catch (e) {
          console.error("Could not read PDF page count or password protected.", e);
          setError(`File '${file.name}' cannot be read. Ensure it is a valid, unencrypted PDF.`);
          continue; // Skip adding this file
      }
    }

    if (newFiles.length > 0) {
      setFiles((prev) => [...prev, ...newFiles]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    }
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setFiles((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    if (files.length <= 2) {
        setMergedPdfUrl(null); // Clear merged state if not enough files
    }
  };

  const handleClearAll = () => {
    setFiles([]);
    setMergedPdfUrl(null);
    setError(null);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError("Please add at least 2 PDF files to merge.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setMergedPdfUrl(null);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const pdfFile of files) {
        const arrayBuffer = await pdfFile.file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
        copiedPages.forEach((page) => {
          mergedPdf.addPage(page);
        });
      }

      const mergedPdfFile = await mergedPdf.save();
      const blob = new Blob([mergedPdfFile], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setMergedPdfUrl(url);
    } catch (err) {
      console.error(err);
      setError("An error occurred while merging the PDFs. Ensure they are not password protected.");
    } finally {
      setIsProcessing(false);
    }
  };

  const totalPages = files.reduce((acc, f) => acc + (f.pageCount || 0), 0);

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Upload Zone */}
      <div
        {...getRootProps()}
        className={`w-full p-8 md:p-12 rounded-3xl border-2 border-dashed transition-all cursor-pointer text-center relative overflow-hidden ${
          isDragActive
            ? 'border-indigo-500 bg-indigo-50/50'
            : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
        }`}
      >
        <input {...getInputProps()} />

        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9IiNlMmU4ZjAiLz48L3N2Zz4=')] [mask-image:linear-gradient(to_bottom,white,transparent)] opacity-50" />

        <div className="relative z-10 flex flex-col items-center">
          <div className={`w-16 h-16 rounded-full mb-4 flex items-center justify-center transition-colors ${
            isDragActive ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'
          }`}>
            <FileUp className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-medium text-slate-900 mb-2">
            {isDragActive ? 'Drop PDFs here' : 'Drag & drop PDF files here'}
          </h3>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            Or click to select files from your device. All processing happens locally in your browser.
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-6 p-4 rounded-2xl bg-red-50 text-red-600 text-sm font-medium flex items-center gap-2">
           <span className="w-2 h-2 rounded-full bg-red-500" />
           {error}
        </div>
      )}

      {/* File List & Controls */}
      {files.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4 px-1">
            <h4 className="font-medium text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-500" />
              Files to merge ({files.length})
            </h4>
            <button
              onClick={handleClearAll}
              className="text-sm text-slate-500 hover:text-red-500 transition-colors"
            >
              Clear all
            </button>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={files.map(f => f.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">
                {files.map((file) => (
                  <SortablePdfItem key={file.id} item={file} onRemove={handleRemoveFile} />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          {/* Action Footer */}
          <div className="mt-8 p-6 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-slate-600 flex items-center gap-3">
              <div>
                <span className="font-medium text-slate-900">{files.length}</span> documents
              </div>
              <div className="w-1 h-1 rounded-full bg-slate-300" />
              <div>
                <span className="font-medium text-slate-900">{totalPages}</span> total pages
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {!mergedPdfUrl ? (
                <div className="relative group flex-1 sm:flex-none">
                  <button
                    onClick={handleMerge}
                    disabled={isProcessing || files.length < 2}
                    className="w-full px-6 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Layers className="w-4 h-4" />
                        Merge {files.length} Files
                      </>
                    )}
                  </button>
                  {files.length < 2 && (
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 hidden group-hover:block px-3 py-1.5 bg-slate-800 text-white text-xs rounded-lg whitespace-nowrap shadow-lg z-10">
                      Upload at least 2 PDFs to merge
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45" />
                    </div>
                  )}
                </div>
              ) : (
                <a
                  href={mergedPdfUrl}
                  download="merged-document.pdf"
                  className="flex-1 sm:flex-none px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Merged PDF
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
