import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { Upload, FileDown, Settings2, Download, Trash2, CheckCircle2 } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

// Set worker src
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

interface Props {
  route: RouteDefinition;
}

interface PageData {
  pageNumber: number;
  dataUrl: string | null;
  rendering: boolean;
}

export const PdfToImagesPage: React.FC<Props> = ({ route }) => {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pagesData, setPagesData] = useState<PageData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [scale, setScale] = useState<number>(2); // 1x, 2x, 3x

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfDocumentRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  useEffect(() => {
    if (pdfFile) {
      loadPdf(pdfFile);
    }
  }, [pdfFile, format, scale]);

  const loadPdf = async (file: File) => {
    setLoading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      pdfDocumentRef.current = pdf;
      const totalPages = pdf.numPages;
      setNumPages(totalPages);

      const initialPagesData: PageData[] = Array.from({ length: totalPages }, (_, i) => ({
        pageNumber: i + 1,
        dataUrl: null,
        rendering: false,
      }));
      setPagesData(initialPagesData);

      // Render pages one by one
      for (let i = 1; i <= totalPages; i++) {
        await renderPage(pdf, i, format, scale);
      }
    } catch (error) {
      console.error('Error loading PDF:', error);
      alert('Failed to load PDF. Please try a different file.');
    } finally {
      setLoading(false);
    }
  };

  const renderPage = async (
    pdf: pdfjsLib.PDFDocumentProxy,
    pageNumber: number,
    renderFormat: string,
    renderScale: number
  ) => {
    setPagesData((prev) =>
      prev.map((p) => (p.pageNumber === pageNumber ? { ...p, rendering: true } : p))
    );

    try {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: renderScale });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      if (!context) throw new Error('Could not get canvas context');

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (renderFormat === 'image/jpeg') {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      // Type asserting to bypass missing canvas type in some versions of @types/pdfjs-dist
      await page.render(renderContext as any).promise;

      const dataUrl = canvas.toDataURL(renderFormat, renderFormat === 'image/jpeg' ? 0.95 : undefined);
      setPagesData((prev) =>
        prev.map((p) => (p.pageNumber === pageNumber ? { ...p, dataUrl, rendering: false } : p))
      );
    } catch (error) {
      console.error(`Error rendering page ${pageNumber}:`, error);
      setPagesData((prev) =>
        prev.map((p) => (p.pageNumber === pageNumber ? { ...p, rendering: false } : p))
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
    } else {
      alert('Please upload a valid PDF file.');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
    } else {
      alert('Please upload a valid PDF file.');
    }
  };

  const handleReset = () => {
    if (pdfDocumentRef.current) {
      pdfDocumentRef.current.destroy();
      pdfDocumentRef.current = null;
    }
    setPdfFile(null);
    setNumPages(0);
    setPagesData([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    return () => {
      if (pdfDocumentRef.current) {
        pdfDocumentRef.current.destroy();
      }
    };
  }, []);

  const downloadAllAsZip = async () => {
    if (pagesData.length === 0 || loading) return;

    const zip = new JSZip();
    const folder = zip.folder(`pdf-images-${Date.now()}`);

    if (!folder) return;

    pagesData.forEach((page) => {
      if (page.dataUrl) {
        const base64Data = page.dataUrl.replace(/^data:image\/(png|jpeg);base64,/, '');
        const extension = format === 'image/png' ? 'png' : 'jpg';
        folder.file(`page-${page.pageNumber}.${extension}`, base64Data, { base64: true });
      }
    });

    try {
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `pdf-images-${Date.now()}.zip`);
    } catch (error) {
      console.error('Error generating zip:', error);
      alert('Failed to generate ZIP file.');
    }
  };

  const downloadImage = (dataUrl: string, pageNumber: number) => {
    const extension = format === 'image/png' ? 'png' : 'jpg';
    saveAs(dataUrl, `page-${pageNumber}.${extension}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: 'PDF & Document Tools', path: '/category/pdf-document-tools' },
          { label: route.h1 },
        ]}
      />

      <div className="mb-8 sm:mb-12">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
          {route.h1}
        </h1>
        <p className="text-lg text-slate-600 mt-3 max-w-3xl leading-relaxed">
          {route.subtitle}
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-12">
        {/* Settings Bar */}
        <div className="border-b border-slate-100 bg-slate-50/50 p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-indigo-600" />
              <span className="font-semibold text-slate-700">Settings:</span>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-slate-600">Format</label>
              <select
                className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                value={format}
                onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')}
                disabled={loading}
              >
                <option value="image/png">PNG (Best Quality)</option>
                <option value="image/jpeg">JPG (Smaller Size)</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-sm font-medium text-slate-600">Scale</label>
              <select
                className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                disabled={loading}
              >
                <option value={1}>1x (Standard)</option>
                <option value={2}>2x (High Res)</option>
                <option value={3}>3x (Ultra Res)</option>
              </select>
            </div>
          </div>

          {pdfFile && (
            <button
              onClick={handleReset}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear PDF
            </button>
          )}
        </div>

        <div className="p-6 sm:p-8">
          {!pdfFile ? (
            <div
              className="border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 hover:border-indigo-300 transition-all cursor-pointer group flex flex-col items-center justify-center py-20 px-4 text-center"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-md transition-all duration-300">
                <Upload className="w-8 h-8 text-indigo-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Upload your PDF</h3>
              <p className="text-slate-500 max-w-sm mx-auto">
                Drag and drop a PDF file here, or click to browse. Files are processed entirely in your browser.
              </p>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="application/pdf"
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-indigo-50/50 border border-indigo-100 p-4 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                    <FileDown className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 truncate max-w-[200px] sm:max-w-xs">
                      {pdfFile.name}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {numPages} pages • {(pdfFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                   <button
                    onClick={downloadAllAsZip}
                    disabled={loading || pagesData.some(p => !p.dataUrl)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-all shadow-sm shadow-indigo-600/20"
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Download className="w-5 h-5" />
                        Download All (ZIP)
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {pagesData.map((page) => (
                  <div key={page.pageNumber} className="group relative bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                    <div className="aspect-[1/1.4] bg-slate-50 flex items-center justify-center p-4 relative">
                      {page.rendering ? (
                         <div className="flex flex-col items-center gap-3">
                            <div className="w-8 h-8 border-3 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                            <span className="text-sm font-medium text-slate-500">Rendering...</span>
                         </div>
                      ) : page.dataUrl ? (
                        <>
                          <img
                            src={page.dataUrl}
                            alt={`Page ${page.pageNumber}`}
                            className="max-w-full max-h-full object-contain shadow-sm border border-slate-200 bg-white"
                          />
                          <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                            <button
                              onClick={() => downloadImage(page.dataUrl!, page.pageNumber)}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-slate-900 font-semibold rounded-lg hover:bg-indigo-50 transition-colors shadow-lg"
                            >
                              <Download className="w-4 h-4 text-indigo-600" />
                              Download
                            </button>
                          </div>
                        </>
                      ) : (
                        <span className="text-slate-400">Waiting...</span>
                      )}
                    </div>
                    <div className="p-3 border-t border-slate-100 flex items-center justify-between bg-white">
                      <span className="font-medium text-slate-700 text-sm">Page {page.pageNumber}</span>
                      {page.dataUrl && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

       {route.faqs && route.faqs.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Frequently Asked Questions</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {route.faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-2">{faq.question}</h3>
                <p className="text-slate-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
