import React, { useState, useCallback, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { UploadCloud, File, Trash2, ArrowRight, ArrowDown, MoveUp, MoveDown, SplitSquareVertical } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';

interface MergeSplitPdfPageProps {
  route: RouteDefinition;
}

interface PdfFile {
  id: string;
  file: File;
  name: string;
  size: number;
}

export const MergeSplitPdfPage: React.FC<MergeSplitPdfPageProps> = ({ route }) => {
  const [files, setFiles] = useState<PdfFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'merge' | 'split'>('merge');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles) return;

    const newFiles: PdfFile[] = Array.from(uploadedFiles)
      .filter(f => f.type === 'application/pdf')
      .map(file => ({
        id: Math.random().toString(36).substring(7),
        file,
        name: file.name,
        size: file.size,
      }));

    if (mode === 'split' && files.length + newFiles.length > 1) {
       setError("Split mode only supports one PDF at a time. Please clear existing file first.");
       return;
    }

    setFiles(prev => [...prev, ...newFiles]);
    setError(null);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const moveFile = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === files.length - 1)
    ) return;

    const newFiles = [...files];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newFiles[index], newFiles[targetIndex]] = [newFiles[targetIndex], newFiles[index]];
    setFiles(newFiles);
  };

  const processMerge = async () => {
    if (files.length < 2) {
      setError("Please upload at least 2 PDFs to merge.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const pdfFile of files) {
        const fileArrayBuffer = await pdfFile.file.arrayBuffer();
        const pdf = await PDFDocument.load(fileArrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => {
          mergedPdf.addPage(page);
        });
      }

      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = 'merged-document.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setError("Failed to merge PDFs. The files might be corrupted or encrypted.");
    } finally {
      setIsProcessing(false);
    }
  };

  const processSplit = async () => {
    if (files.length !== 1) {
      setError("Please upload exactly 1 PDF to split.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const pdfFile = files[0];
      const fileArrayBuffer = await pdfFile.file.arrayBuffer();
      const pdf = await PDFDocument.load(fileArrayBuffer);
      const pageCount = pdf.getPageCount();

      if (pageCount <= 1) {
         setError("This PDF only has 1 page, cannot split.");
         setIsProcessing(false);
         return;
      }

      const zip = new JSZip();

      for (let i = 0; i < pageCount; i++) {
        const singlePagePdf = await PDFDocument.create();
        const [copiedPage] = await singlePagePdf.copyPages(pdf, [i]);
        singlePagePdf.addPage(copiedPage);
        const singlePageBytes = await singlePagePdf.save();

        zip.file(`${pdfFile.name.replace('.pdf', '')}-page-${i + 1}.pdf`, singlePageBytes);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `${pdfFile.name.replace('.pdf', '')}-split.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setError("Failed to split PDF. The file might be corrupted or encrypted.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleModeSwitch = (newMode: 'merge' | 'split') => {
    setMode(newMode);
    setFiles([]);
    setError(null);
  };

  return (
    <ToolPageTemplate
      route={route}
      mode={'unit' as any}
      onModeChange={() => {}}
      onReset={() => {}}
      onShare={() => {}}
      presetRow={<></>}
      inputsPanel={
        <>

      <div className="bg-white rounded-3xl border border-[var(--line)] shadow-sm overflow-hidden mb-8">
        {/* Header Tabs */}
        <div className="flex border-b border-[var(--line)]">
          <button
            className={`flex-1 py-4 text-sm font-semibold tracking-wide transition-colors ${
              mode === 'merge'
                ? 'text-slate-900 border-b-2 border-slate-900 bg-slate-50'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
            onClick={() => handleModeSwitch('merge')}
          >
            Merge PDFs
          </button>
          <button
            className={`flex-1 py-4 text-sm font-semibold tracking-wide transition-colors ${
              mode === 'split'
                ? 'text-slate-900 border-b-2 border-slate-900 bg-slate-50'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
            onClick={() => handleModeSwitch('split')}
          >
            Split PDF
          </button>
        </div>

        <div className="p-6 sm:p-8 md:p-10 space-y-8">
          {/* Upload Area */}
          <div
            className="border-2 border-dashed border-slate-300 rounded-2xl p-10 text-center hover:border-slate-400 transition-colors cursor-pointer bg-slate-50/50"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              multiple={mode === 'merge'}
              accept="application/pdf"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            <div className="w-14 h-14 bg-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
              <UploadCloud className="w-6 h-6 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-1">
              Upload PDF {mode === 'merge' ? 'Files' : 'File'}
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              {mode === 'merge'
                ? 'Select multiple PDF files to combine them into a single document.'
                : 'Select a PDF file to extract all its pages into a ZIP archive.'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-100 flex items-start gap-2">
              <span className="font-semibold mt-0.5">Error:</span>
              <span>{error}</span>
            </div>
          )}

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
                  {mode === 'merge' ? 'Files to Merge (Order Matters)' : 'File to Split'}
                </h4>
                <button
                  onClick={() => setFiles([])}
                  className="text-sm text-red-500 hover:text-red-700 font-medium"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-2">
                {files.map((f, i) => (
                  <div key={f.id} className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-slate-300 transition-all group">
                    <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-lg flex items-center justify-center shrink-0">
                      <File className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{f.name}</p>
                      <p className="text-xs text-slate-500">{(f.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>

                    {mode === 'merge' && (
                      <div className="flex items-center gap-1 px-2 border-r border-slate-200">
                        <button
                          onClick={() => moveFile(i, 'up')}
                          disabled={i === 0}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded disabled:opacity-30 disabled:hover:bg-transparent"
                        >
                          <MoveUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => moveFile(i, 'down')}
                          disabled={i === files.length - 1}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded disabled:opacity-30 disabled:hover:bg-transparent"
                        >
                          <MoveDown className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    <button
                      onClick={() => removeFile(f.id)}
                      className="p-2 text-slate-400 hover:text-red-500 transition-colors ml-1"
                      title="Remove file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Button */}
          {files.length > 0 && (
            <button
              onClick={mode === 'merge' ? processMerge : processSplit}
              disabled={isProcessing || (mode === 'merge' && files.length < 2)}
              className="w-full h-14 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              {isProcessing ? (
                <span>Processing Document(s)...</span>
              ) : (
                <>
                  {mode === 'merge' ? <ArrowDown className="w-5 h-5" /> : <SplitSquareVertical className="w-5 h-5" />}
                  <span>{mode === 'merge' ? 'Merge PDFs & Download' : 'Split PDF & Download ZIP'}</span>
                </>
              )}
            </button>
          )}

        </div>
      </div>

        </>
      }
      resultPanel={<></>}
      analysisTabs={<></>}
      showModeToggle={false}
    />
  );
};
