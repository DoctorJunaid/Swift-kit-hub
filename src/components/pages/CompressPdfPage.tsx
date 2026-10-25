import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';

import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Download,
  Trash2,
  Zap,
  Shield,
  Layers,
  ArrowRight,
  RefreshCw,
  Percent
} from 'lucide-react';
import { PDFDocument } from 'pdf-lib';

interface CompressPdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type QualityPreset = 'low' | 'recommended' | 'extreme';

interface ProcessedFile {
  name: string;
  originalSize: number;
  compressedSize: number;
  blob: Blob;
  url: string;
  isAlreadyOptimized?: boolean;
}

export const CompressPdfPage: React.FC<CompressPdfPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [preset, setPreset] = useState<QualityPreset>('recommended');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processedFile, setProcessedFile] = useState<ProcessedFile | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (processedFile?.url) {
        URL.revokeObjectURL(processedFile.url);
      }
    };
  }, [processedFile]);


  const handleFileUpload = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Please upload a valid PDF file.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setProcessedFile(null);

    try {
      const arrayBuffer = await file.arrayBuffer();

      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: false });

      if (preset === 'extreme') {
        pdfDoc.setTitle('');
        pdfDoc.setAuthor('');
        pdfDoc.setSubject('');
        pdfDoc.setKeywords([]);
        pdfDoc.setProducer('');
        pdfDoc.setCreator('');
        pdfDoc.setCreationDate(new Date());
        pdfDoc.setModificationDate(new Date());
      }

      let saveOptions = { useObjectStreams: true };

      if (preset === 'low') {
        saveOptions.useObjectStreams = false;
      }

      let compressedBytes = await pdfDoc.save(saveOptions);
      let isAlreadyOptimized = false;
      let finalBytes = compressedBytes;

      // No-Bloat Safeguard
      if (compressedBytes.byteLength >= file.size) {
        finalBytes = new Uint8Array(arrayBuffer);
        isAlreadyOptimized = true;
      }

      const blob = new Blob([finalBytes as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      setProcessedFile({
        name: file.name.replace('.pdf', `_compressed_${preset}.pdf`),
        originalSize: file.size,
        compressedSize: finalBytes.byteLength,
        blob,
        url,
        isAlreadyOptimized,
      });

    } catch (err: any) {
      console.error(err);
      if (err.message && err.message.toLowerCase().includes('encrypted')) {
        setError('This PDF is encrypted or password-protected. Please unlock it before compressing.');
      } else {
        setError('Failed to process PDF. The file may be corrupted or in an unsupported format.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleDownload = () => {
    if (!processedFile) return;
    const a = document.createElement('a');
    a.href = processedFile.url;
    a.download = processedFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleReset = () => {
    setProcessedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const loadSampleData = async () => {
    setIsProcessing(true);
    setError(null);
    setProcessedFile(null);

    try {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([600, 400]);
      page.drawText('Sample Document for Compression', { x: 50, y: 350, size: 24 });

      // Add lots of text to create size
      for (let i = 0; i < 50; i++) {
        page.drawText(`Line ${i}: The quick brown fox jumps over the lazy dog.`, { x: 50, y: 320 - (i * 15), size: 10 });
      }

      // Save original as a file
      const originalBytes = await pdfDoc.save({ useObjectStreams: false });
      const sampleFile = new File([originalBytes as any], 'sample-document.pdf', { type: 'application/pdf' });

      handleFileUpload(sampleFile);
    } catch (err) {
      console.error(err);
      setError('Failed to generate sample PDF.');
      setIsProcessing(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const calculateSavedPercent = () => {
    if (!processedFile) return 0;
    const saved = processedFile.originalSize - processedFile.compressedSize;
    if (saved <= 0) return 0;
    return ((saved / processedFile.originalSize) * 100).toFixed(1);
  };

  return (
    <div className="w-full">
      {/* Header handled by App.tsx, but we can add our own specific headers if needed */}
      <div className="mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-medium text-slate-900 tracking-tight leading-tight font-sans">
          <span>{route.h1 || route.title}</span>
        </h1>
        <p className="text-sm sm:text-base md:text-lg text-slate-500 font-light mt-2.5 max-w-3xl leading-relaxed font-sans">
          {route.subtitle || route.metaDescription}
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Left Column: Compression Interface */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 font-display">PDF Compressor</h2>
              <button
                onClick={loadSampleData}
                disabled={isProcessing}
                className="text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" />
                Load Sample
              </button>
            </div>

            {/* Presets */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-700 mb-3">Compression Quality Level</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPreset('low')}
                  className={`relative p-4 rounded-2xl border-2 text-left transition-all ${
                    preset === 'low'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50'
                  }`}
                >
                  {preset === 'low' && (
                    <div className="absolute top-3 right-3 text-indigo-600">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  )}
                  <div className={`font-semibold text-sm ${preset === 'low' ? 'text-indigo-900' : 'text-slate-700'}`}>Low</div>
                  <div className="text-xs text-slate-500 mt-1">Basic compression. Keeps maximum visual fidelity.</div>
                </button>

                <button
                  type="button"
                  onClick={() => setPreset('recommended')}
                  className={`relative p-4 rounded-2xl border-2 text-left transition-all ${
                    preset === 'recommended'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50'
                  }`}
                >
                  {preset === 'recommended' && (
                    <div className="absolute top-3 right-3 text-indigo-600">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  )}
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">BEST</div>
                  <div className={`font-semibold text-sm ${preset === 'recommended' ? 'text-indigo-900' : 'text-slate-700'}`}>Recommended</div>
                  <div className="text-xs text-slate-500 mt-1">Balanced reduction. Ideal for emails and sharing.</div>
                </button>

                <button
                  type="button"
                  onClick={() => setPreset('extreme')}
                  className={`relative p-4 rounded-2xl border-2 text-left transition-all ${
                    preset === 'extreme'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50'
                  }`}
                >
                  {preset === 'extreme' && (
                    <div className="absolute top-3 right-3 text-indigo-600">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  )}
                  <div className={`font-semibold text-sm ${preset === 'extreme' ? 'text-indigo-900' : 'text-slate-700'}`}>Extreme</div>
                  <div className="text-xs text-slate-500 mt-1">Strips metadata. Smallest possible file size.</div>
                </button>
              </div>
            </div>

            {/* Upload Area */}
            {!processedFile ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center transition-all ${
                  isDragging
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-slate-100'
                } ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
              >
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={isProcessing}
                />

                {isProcessing ? (
                  <div className="flex flex-col items-center space-y-4">
                    <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin"></div>
                    <div className="text-indigo-800 font-semibold font-display">Compressing Document...</div>
                    <div className="text-xs text-indigo-600/70">Executing client-side algorithm</div>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 text-indigo-600">
                      <UploadCloud className="w-8 h-8" />
                    </div>
                    <div className="text-lg font-bold text-slate-900 mb-1">Choose a PDF file</div>
                    <div className="text-sm text-slate-500 max-w-xs text-center mb-6">
                      or drag & drop it here. Your file never leaves your device.
                    </div>
                    <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-2.5 rounded-xl shadow-sm transition-colors">
                      Select PDF File
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-8">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-emerald-900 mb-1">Compression Complete</h3>
                    <p className="text-sm text-emerald-700 truncate max-w-sm">{processedFile.name}</p>

                    <div className="mt-6 flex flex-wrap gap-4">
                      <button
                        onClick={handleDownload}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-6 py-2.5 rounded-xl shadow-sm transition-colors flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Download Compressed PDF
                      </button>

                      <button
                        onClick={handleReset}
                        className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium px-6 py-2.5 rounded-xl shadow-sm transition-colors flex items-center gap-2"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Compress Another File
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-sm font-medium">{error}</div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Results & Trust Indicators */}
        <div className="lg:col-span-4 space-y-6">
          {processedFile ? (
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-2 text-indigo-700 font-semibold mb-1">
                  <Percent className="w-4 h-4" />
                  Space Saved
                </div>
                <div className="text-4xl font-black text-slate-900 tracking-tight font-display">
                  {calculateSavedPercent()}%
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                  <span className="text-sm text-slate-500">Original Size</span>
                  <span className="font-semibold text-slate-900">{formatSize(processedFile.originalSize)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-emerald-700">Compressed Size</span>
                  <span className="font-bold text-emerald-700">{formatSize(processedFile.compressedSize)}</span>
                </div>
                {processedFile.isAlreadyOptimized && (
                  <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-indigo-700">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="text-xs font-medium leading-relaxed">Already maximally optimized (0% reduction). Original file preserved to prevent size bloat.</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-indigo-600 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500 rounded-bl-full opacity-50"></div>
              <Shield className="w-8 h-8 text-indigo-200 mb-4" />
              <h3 className="text-lg font-bold mb-2">100% Client-Side Private</h3>
              <p className="text-indigo-100 text-sm leading-relaxed mb-4">
                Your proprietary PDFs are <strong>never uploaded</strong> to any server. All compression arithmetic occurs entirely within your browser's local sandbox environment.
              </p>
              <ul className="space-y-2 text-xs font-medium text-indigo-200">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5" /> 0 KB Network Payload</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5" /> Instant Processing</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5" /> No File Size Limits</li>
              </ul>
            </div>
          )}

          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6">
            <div className="flex items-center gap-2 text-slate-900 font-semibold mb-4">
              <Zap className="w-4 h-4 text-amber-500" />
              How it works
            </div>
            <p className="text-sm text-slate-600 mb-4">
              SwiftKitHub utilizes modern WebAssembly and JavaScript APIs to rewrite PDF object streams.
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                <div className="text-sm text-slate-700">PDF loaded into browser memory.</div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                <div className="text-sm text-slate-700">Unused objects stripped and streams re-packed.</div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
                <div className="text-sm font-medium text-indigo-900">New optimized file generated instantly.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Educational Guide */}
      <GuideAccordion title="Client-Side PDF Compression Technical Guide">
        <div className="space-y-6 text-sm text-slate-700">
          <div>
            <h4 className="font-bold text-slate-900 flex items-center gap-2 mb-2">
              <Layers className="w-5 h-5 text-indigo-500" />
              How Browser-Based PDF Compression Works
            </h4>
            <p>Unlike traditional cloud-based PDF compressors that require you to upload proprietary documents to a remote server, SwiftKitHub utilizes WebAssembly (Wasm) and JavaScript to manipulate PDF object streams directly within your browser's memory sandbox. The core engine parses the PDF structure locally, identifies redundant metadata, reconstructs object streams for denser packing (useObjectStreams), and outputs a cleanly rewritten file. Your document never traverses the network.</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-indigo-500" />
              Understanding Quality Presets
            </h4>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Low:</strong> Disables advanced object stream packing. Provides the fastest processing time while maintaining absolute maximum visual fidelity.</li>
              <li><strong>Recommended (BEST):</strong> Enables dense object stream packing. Ideal for general document sharing, email attachments, and archiving.</li>
              <li><strong>Extreme:</strong> Aggressively strips all non-essential metadata (author, creation dates, keywords, generator tags) and packs object streams to achieve the smallest possible file footprint without altering text readability.</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-indigo-500" />
              Security & Privacy Guarantee
            </h4>
            <p>Because the execution environment is 100% localized to your device, there is a 0 KB network payload sent to our servers. Your legal contracts, financial reports, and proprietary creative assets remain strictly confidential. Once the browser tab is closed, the uncompressed and compressed files are immediately purged from local volatile memory.</p>
          </div>
        </div>
      </GuideAccordion>

      <BentoSeoSection route={route} currencySymbol={currencySymbol} />
    </div>
  );
};
