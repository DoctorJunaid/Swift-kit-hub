import React, { useState, useRef, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const BASE64_TAKEAWAYS = [
  'RFC 4648 Compliant Encoding: High-throughput encoding and decoding for UTF-8 strings, binary payloads, and Data URI assets.',
  'URL-Safe Base64 Variant: Automatically supports standard `+ /` and URL-safe `- _` alphabets with optional padding.',
  'Secure In-Memory Execution: All encoding routines run strictly in your browser runtime without network transmission or logging.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  FileCode,
  ArrowRightLeft,
  Copy,
  Download,
  Trash2,
  UploadCloud,
  FileText,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Link2,
  Eye,
  Binary
} from 'lucide-react';

interface Base64EncoderDecoderPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type WorkMode = 'encode' | 'decode';
type InputSource = 'text' | 'file';

interface UploadedFileInfo {
  name: string;
  size: number;
  type: string;
  dataUri: string;
  rawBase64: string;
  isImage: boolean;
}

// Byte formatter helper
const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

// Safe UTF-8 Base64 encoding
const utf8ToBase64 = (str: string, urlSafe: boolean): string => {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(str);
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  let base64 = btoa(binary);
  if (urlSafe) {
    base64 = base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  return base64;
};

// Safe UTF-8 Base64 decoding
const base64ToUtf8 = (base64: string): { text: string; error?: string } => {
  try {
    let clean = base64.trim();
    // Normalize URL-safe characters
    clean = clean.replace(/-/g, '+').replace(/_/g, '/');
    // Add padding if missing
    while (clean.length % 4 !== 0) {
      clean += '=';
    }
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const decoder = new TextDecoder('utf-8', { fatal: true });
    return { text: decoder.decode(bytes) };
  } catch (err: any) {
    // If strict UTF-8 decoding fails, attempt fallback or return error
    try {
      let clean = base64.trim().replace(/-/g, '+').replace(/_/g, '/');
      while (clean.length % 4 !== 0) clean += '=';
      const binary = atob(clean);
      return { text: binary };
    } catch (e: any) {
      return { text: '', error: 'Invalid Base64 sequence: string contains invalid characters or corrupt padding.' };
    }
  }
};

// Base64 to Blob helper
const base64ToBlob = (base64: string, defaultMime = 'application/octet-stream'): { blob: Blob | null; mime: string; error?: string } => {
  try {
    let clean = base64.trim();
    let mime = defaultMime;

    // Check if Data URI format (data:[<mediatype>][;base64],<data>)
    const match = clean.match(/^data:([^;]+);base64,(.+)$/s);
    if (match) {
      mime = match[1];
      clean = match[2];
    }

    clean = clean.replace(/-/g, '+').replace(/_/g, '/');
    while (clean.length % 4 !== 0) {
      clean += '=';
    }

    const binary = atob(clean);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    return { blob: new Blob([bytes], { type: mime }), mime };
  } catch (err: any) {
    return { blob: null, mime: defaultMime, error: 'Could not decode Base64 into binary file.' };
  }
};

const SAMPLE_TEXTS = {
  plain: 'Hello, World! Welcome to SwiftKitHub 🚀 — 100% In-Browser Base64 Swiss Army Knife.',
  json: JSON.stringify({ name: "SwiftKitHub", secure: true, algorithm: "Base64 UTF-8", version: "3.2.0" }, null, 2),
  url: 'https://swiftkithub.com/tools/base64-converter?ref=developer_toolkit&client=true',
  jwt: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFsaWNlIERldiIsImlhdCI6MTUxNjIzOTAyMn0'
};

export const Base64EncoderDecoderPage: React.FC<Base64EncoderDecoderPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  // Core tool state
  const [mode, setMode] = useState<WorkMode>('encode');
  const [inputSource, setInputSource] = useState<InputSource>('text');
  const [inputText, setInputText] = useState<string>('');
  const [urlSafe, setUrlSafe] = useState<boolean>(false);
  const [stripNewlines, setStripNewlines] = useState<boolean>(true);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedResult, setCopiedResult] = useState<boolean>(false);
  const [copiedDataUri, setCopiedDataUri] = useState<boolean>(false);

  // File processing state
  const [uploadedFile, setUploadedFile] = useState<UploadedFileInfo | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Download filename state for decoder
  const [outputFilename, setOutputFilename] = useState<string>('decoded_file.bin');

  // Active Tab in Analysis section
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<'details' | 'ascii' | 'security'>('details');

  // Sync sample text on mount
  useEffect(() => {
    setInputText(SAMPLE_TEXTS.plain);
  }, []);

  // Compute encoding/decoding result
  const resultData = useMemo(() => {
    if (mode === 'encode') {
      if (inputSource === 'file' && uploadedFile) {
        let base64 = uploadedFile.rawBase64;
        if (urlSafe) {
          base64 = base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        }
        const dataUri = `data:${uploadedFile.type || 'application/octet-stream'};base64,${base64}`;
        return {
          output: base64,
          dataUri,
          error: null,
          originalBytes: uploadedFile.size,
          encodedBytes: new TextEncoder().encode(base64).length,
          charCount: base64.length,
          mime: uploadedFile.type || 'application/octet-stream'
        };
      } else {
        const textToEncode = inputText;
        if (!textToEncode) {
          return {
            output: '',
            dataUri: '',
            error: null,
            originalBytes: 0,
            encodedBytes: 0,
            charCount: 0,
            mime: 'text/plain'
          };
        }
        const origBytes = new TextEncoder().encode(textToEncode).length;
        const encoded = utf8ToBase64(textToEncode, urlSafe);
        const encBytes = new TextEncoder().encode(encoded).length;
        return {
          output: encoded,
          dataUri: `data:text/plain;charset=utf-8;base64,${encoded}`,
          error: null,
          originalBytes: origBytes,
          encodedBytes: encBytes,
          charCount: encoded.length,
          mime: 'text/plain'
        };
      }
    } else {
      // Decode Mode
      let rawInput = inputText;
      if (stripNewlines) {
        rawInput = rawInput.replace(/[\r\n\s]+/g, '');
      }

      if (!rawInput) {
        return {
          output: '',
          dataUri: '',
          error: null,
          originalBytes: 0,
          encodedBytes: 0,
          charCount: 0,
          mime: 'text/plain'
        };
      }

      // Check if data URI prefix exists and strip it for text decoding
      let pureBase64 = rawInput;
      let detectedMime = 'text/plain';
      const dataUriMatch = rawInput.match(/^data:([^;]+);base64,(.+)$/s);
      if (dataUriMatch) {
        detectedMime = dataUriMatch[1];
        pureBase64 = dataUriMatch[2].trim();
      }

      const decodedRes = base64ToUtf8(pureBase64);
      const encBytes = new TextEncoder().encode(rawInput).length;
      const decBytes = decodedRes.text ? new TextEncoder().encode(decodedRes.text).length : Math.max(0, Math.floor(pureBase64.length * 0.75));

      return {
        output: decodedRes.text,
        dataUri: rawInput.startsWith('data:') ? rawInput : `data:${detectedMime};base64,${pureBase64}`,
        error: decodedRes.error || null,
        originalBytes: encBytes,
        encodedBytes: decBytes,
        charCount: decodedRes.text.length,
        mime: detectedMime
      };
    }
  }, [mode, inputSource, inputText, uploadedFile, urlSafe, stripNewlines]);

  // Derived KPI metrics
  const overheadPercent = useMemo(() => {
    if (mode === 'encode') {
      if (resultData.originalBytes === 0) return '0%';
      const overhead = ((resultData.encodedBytes - resultData.originalBytes) / resultData.originalBytes) * 100;
      return `+${Math.round(overhead)}%`;
    } else {
      if (resultData.encodedBytes === 0) return '0%';
      const reduction = ((resultData.originalBytes - resultData.encodedBytes) / resultData.originalBytes) * 100;
      return `-${Math.round(reduction)}%`;
    }
  }, [mode, resultData]);

  // File upload reader
  const processUploadedFile = (file: File) => {
    setFileError(null);
    if (file.size > 20 * 1024 * 1024) {
      setFileError('File size exceeds 20MB in-browser limit. Please choose a smaller file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (!dataUrl) return;
      const parts = dataUrl.split(',');
      const rawBase64 = parts[1] || '';
      const isImg = file.type.startsWith('image/');

      setUploadedFile({
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        dataUri: dataUrl,
        rawBase64,
        isImage: isImg
      });
    };
    reader.onerror = () => {
      setFileError('Failed to read file from disk.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  // Actions
  const handleCopyResult = () => {
    if (!resultData.output) return;
    navigator.clipboard?.writeText(resultData.output);
    setCopiedResult(true);
    setTimeout(() => setCopiedResult(false), 2000);
  };

  const handleCopyDataUri = () => {
    if (!resultData.dataUri) return;
    navigator.clipboard?.writeText(resultData.dataUri);
    setCopiedDataUri(true);
    setTimeout(() => setCopiedDataUri(false), 2000);
  };

  const handleSwap = () => {
    if (mode === 'encode') {
      if (resultData.output) {
        setInputText(resultData.output);
      }
      setMode('decode');
      setInputSource('text');
      setUploadedFile(null);
    } else {
      if (resultData.output) {
        setInputText(resultData.output);
      }
      setMode('encode');
      setInputSource('text');
    }
  };

  const handleReset = () => {
    setInputText('');
    setUploadedFile(null);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownloadOutput = () => {
    if (mode === 'encode') {
      const blob = new Blob([resultData.output], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = uploadedFile ? `${uploadedFile.name}.base64.txt` : 'encoded_base64.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      // Decode mode: binary blob download or text
      const cleanInput = stripNewlines ? inputText.replace(/[\r\n\s]+/g, '') : inputText;
      const { blob, mime } = base64ToBlob(cleanInput);
      if (!blob) {
        alert('Invalid Base64 string for file download.');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      let filename = outputFilename.trim() || 'decoded_file.bin';
      if (!filename.includes('.')) {
        if (mime.includes('image/png')) filename += '.png';
        else if (mime.includes('image/jpeg')) filename += '.jpg';
        else if (mime.includes('image/svg')) filename += '.svg';
        else if (mime.includes('application/pdf')) filename += '.pdf';
        else if (mime.includes('application/json')) filename += '.json';
        else filename += '.txt';
      }
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  // Sticky HUD Bar
  const stickyHud = (
    <div className={`transition-all duration-300 ${isHeaderHidden ? 'translate-y-0 opacity-100' : 'pointer-events-none opacity-0 h-0 overflow-hidden'}`}>
      <div className="bg-[#111113] text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center justify-between gap-4 border border-white/10 max-w-5xl mx-auto mb-4">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-[#FFC21A] animate-pulse" />
          <div className="text-xs font-mono font-medium">
            <span className="text-white/60">Mode:</span> <span className="text-[#FFC21A] uppercase font-bold">{mode}</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs font-mono border-l border-white/20 pl-3">
            <span className="text-white/60">Raw:</span>
            <span className="font-bold">{formatBytes(resultData.originalBytes)}</span>
            <span className="text-white/40">→</span>
            <span className="text-white/60">Base64:</span>
            <span className="font-bold text-[#FFC21A]">{formatBytes(resultData.encodedBytes)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyResult}
            disabled={!resultData.output}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#FFC21A] text-slate-950 font-bold text-xs rounded-lg hover:bg-[#FFB300] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {copiedResult ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedResult ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Preset Row: Modes & Formatting Quick Toggles
  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white rounded-2xl border border-[var(--line)] shadow-card">
      {/* Mode Switches */}
      <div className="flex items-center gap-1.5 p-1 bg-[var(--surface)] rounded-xl border border-[var(--line)]">
        <button
          onClick={() => { setMode('encode'); }}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'encode'
              ? 'bg-white text-[var(--ink)] shadow-sm border border-[var(--line)]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          <FileCode className="w-3.5 h-3.5 text-amber-500" />
          <span>Encode</span>
        </button>
        <button
          onClick={() => { setMode('decode'); setInputSource('text'); }}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'decode'
              ? 'bg-white text-[var(--ink)] shadow-sm border border-[var(--line)]'
              : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
          }`}
        >
          <Binary className="w-3.5 h-3.5 text-emerald-500" />
          <span>Decode</span>
        </button>
      </div>

      {/* Preset sample texts or mode options */}
      <div className="flex flex-wrap items-center gap-2">
        {mode === 'encode' ? (
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider hidden sm:inline">Samples:</span>
            <button
              onClick={() => { setInputSource('text'); setInputText(SAMPLE_TEXTS.plain); }}
              className="px-2.5 py-1 text-xs font-medium bg-[var(--surface)] hover:bg-slate-200/60 text-[var(--ink)] rounded-lg transition-colors cursor-pointer"
            >
              Plain Text
            </button>
            <button
              onClick={() => { setInputSource('text'); setInputText(SAMPLE_TEXTS.json); }}
              className="px-2.5 py-1 text-xs font-medium bg-[var(--surface)] hover:bg-slate-200/60 text-[var(--ink)] rounded-lg transition-colors cursor-pointer"
            >
              JSON
            </button>
            <button
              onClick={() => { setInputSource('text'); setInputText(SAMPLE_TEXTS.url); }}
              className="px-2.5 py-1 text-xs font-medium bg-[var(--surface)] hover:bg-slate-200/60 text-[var(--ink)] rounded-lg transition-colors cursor-pointer"
            >
              URL
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider hidden sm:inline">Load:</span>
            <button
              onClick={() => { setInputText(utf8ToBase64(SAMPLE_TEXTS.plain, false)); }}
              className="px-2.5 py-1 text-xs font-medium bg-[var(--surface)] hover:bg-slate-200/60 text-[var(--ink)] rounded-lg transition-colors cursor-pointer"
            >
              Sample Base64
            </button>
            <button
              onClick={() => { setInputText(SAMPLE_TEXTS.jwt); }}
              className="px-2.5 py-1 text-xs font-medium bg-[var(--surface)] hover:bg-slate-200/60 text-[var(--ink)] rounded-lg transition-colors cursor-pointer"
            >
              JWT Payload
            </button>
          </div>
        )}

        {/* Swap Button */}
        <button
          onClick={handleSwap}
          className="flex items-center gap-1.5 px-3 py-1 bg-[var(--surface)] hover:bg-slate-200/70 text-[var(--ink)] rounded-lg text-xs font-bold border border-[var(--line)] transition-all active:scale-95 cursor-pointer"
          title="Swap Input & Output"
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-amber-500" />
          <span className="hidden sm:inline">Swap</span>
        </button>
      </div>
    </div>
  );

  // Inputs Panel
  const inputsPanel = (
    <div className="space-y-4">
      {/* Header with Source Toggle (when in Encode mode) */}
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider flex items-center gap-2">
          {mode === 'encode' ? '1. Input Source' : '1. Base64 Input String'}
        </label>
        {mode === 'encode' && (
          <div className="flex items-center gap-1 bg-[var(--surface)] p-1 rounded-lg border border-[var(--line)] text-xs font-semibold">
            <button
              onClick={() => setInputSource('text')}
              className={`px-2.5 py-0.5 rounded-md transition-all cursor-pointer ${
                inputSource === 'text' ? 'bg-white shadow-xs text-[var(--ink)]' : 'text-[var(--ink-3)]'
              }`}
            >
              Text
            </button>
            <button
              onClick={() => setInputSource('file')}
              className={`px-2.5 py-0.5 rounded-md transition-all cursor-pointer ${
                inputSource === 'file' ? 'bg-white shadow-xs text-[var(--ink)]' : 'text-[var(--ink-3)]'
              }`}
            >
              File / Image
            </button>
          </div>
        )}
      </div>

      {/* Text Area or Drag-and-Drop Uploader */}
      {mode === 'encode' && inputSource === 'file' ? (
        <div className="space-y-3">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all bg-[var(--surface)] hover:bg-amber-500/5 ${
              isDragging ? 'border-[#FFC21A] bg-amber-500/10 scale-[1.01]' : 'border-[var(--line)]'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-[var(--ink)] mb-1">
              Click to select or drag &amp; drop any file
            </p>
            <p className="text-xs text-[var(--ink-3)] max-w-sm">
              PNG, JPG, SVG, PDF, Audio, Zip, or Binary (up to 20MB). Encoded entirely in your browser memory.
            </p>
          </div>

          {fileError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{fileError}</span>
            </div>
          )}

          {uploadedFile && (
            <div className="p-3.5 bg-white border border-[var(--line)] rounded-xl flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3 min-w-0">
                {uploadedFile.isImage ? (
                  <img
                    src={uploadedFile.dataUri}
                    alt={uploadedFile.name}
                    className="w-10 h-10 object-cover rounded-lg border border-[var(--line)] shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-[var(--surface)] border border-[var(--line)] flex items-center justify-center text-[var(--ink-2)] shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-mono text-xs font-bold text-[var(--ink)] truncate">
                    {uploadedFile.name}
                  </div>
                  <div className="text-[11px] text-[var(--ink-3)] font-mono">
                    {formatBytes(uploadedFile.size)} • {uploadedFile.type || 'binary'}
                  </div>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setUploadedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                title="Remove file"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="relative">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              mode === 'encode'
                ? 'Type or paste plain text here (supports emojis 🚀, international characters, symbols)...'
                : 'Paste Base64 encoded string or Data URI (e.g. SGVsbG8sIFdvcmxkIQ==)...'
            }
            rows={8}
            className="w-full p-3.5 bg-white rounded-xl border border-[var(--line)] font-mono text-xs text-[var(--ink)] leading-relaxed focus:outline-none focus:border-[#FFC21A] focus:ring-1 focus:ring-[#FFC21A] transition-all resize-y shadow-inner"
            spellCheck={false}
          />

          {inputText && (
            <button
              onClick={() => setInputText('')}
              className="absolute top-3 right-3 p-1.5 bg-white/80 backdrop-blur-xs hover:bg-rose-50 text-[var(--ink-3)] hover:text-rose-600 rounded-md border border-[var(--line)] shadow-xs transition-colors cursor-pointer"
              title="Clear input"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Config Switches & Options */}
      <div className="p-4 bg-white rounded-2xl border border-[var(--line)] shadow-card space-y-3">
        <label className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block">
          Encoding &amp; Decoding Options
        </label>

        <div className="space-y-2.5">
          <label className="flex items-center justify-between text-xs cursor-pointer select-none">
            <span className="text-[var(--ink)] font-medium">
              URL-Safe Base64 (RFC 4648 §5)
              <span className="block text-[11px] text-[var(--ink-3)]">Replaces + with -, / with _, and omits = padding</span>
            </span>
            <input
              type="checkbox"
              checked={urlSafe}
              onChange={(e) => setUrlSafe(e.target.checked)}
              className="w-4 h-4 rounded text-amber-500 accent-[#FFC21A] cursor-pointer"
            />
          </label>

          {mode === 'decode' && (
            <label className="flex items-center justify-between text-xs cursor-pointer select-none pt-2 border-t border-[var(--line)]">
              <span className="text-[var(--ink)] font-medium">
                Strip Whitespace &amp; Newlines
                <span className="block text-[11px] text-[var(--ink-3)]">Safely handles wrapped 64/76-char Base64 lines (RFC 2045)</span>
              </span>
              <input
                type="checkbox"
                checked={stripNewlines}
                onChange={(e) => setStripNewlines(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 accent-[#FFC21A] cursor-pointer"
              />
            </label>
          )}

          {mode === 'decode' && (
            <div className="pt-2 border-t border-[var(--line)]">
              <label className="text-[11px] font-semibold text-[var(--ink-2)] block mb-1">
                Save As Filename (for binary export):
              </label>
              <input
                type="text"
                value={outputFilename}
                onChange={(e) => setOutputFilename(e.target.value)}
                placeholder="decoded_file.bin"
                className="w-full px-3 py-1.5 bg-[var(--surface)] rounded-lg border border-[var(--line)] font-mono text-xs text-[var(--ink)] focus:outline-none focus:border-[#FFC21A]"
              />
            </div>
          )}
        </div>
      </div>

      {/* In-Browser Privacy Callout */}
      <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="text-xs text-emerald-950">
          <span className="font-bold block">100% In-Browser Privacy Guaranteed</span>
          Your text, documents, and credentials never leave your device. All Base64 translation runs locally in client JavaScript.
        </div>
      </div>
    </div>
  );

  // Result Panel
  const resultPanel = (
    <div className="space-y-4">
      {/* KPI Tiles Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <KpiTile
          label={mode === 'encode' ? 'Raw Size' : 'Input Base64'}
          value={formatBytes(resultData.originalBytes)}
          subnote="Input volume"
          formula="Byte Length"
          tooltipText="Exact byte count calculated using TextEncoder Uint8Array length."
        />
        <KpiTile
          label={mode === 'encode' ? 'Encoded Size' : 'Decoded Size'}
          value={formatBytes(resultData.encodedBytes)}
          subnote={overheadPercent}
          formula="Base64 Size"
          tooltipText="Base64 encodes 3 raw bytes into 4 ASCII characters (33% overhead)."
        />
        <KpiTile
          label="Characters"
          value={resultData.charCount.toLocaleString()}
          subnote="String length"
          formula="str.length"
          tooltipText="Total UTF-16 character units in the resulting string."
        />
        <KpiTile
          label="Format"
          value={urlSafe ? 'URL-Safe' : 'Standard'}
          subnote={resultData.mime.split('/')[1] || 'RFC 4648'}
          formula="RFC 4648"
          tooltipText="Standard (+ / =) vs Web/URL safe (- _ no padding)."
        />
      </div>

      {/* Main Output Box */}
      <div className="bg-white rounded-[24px] border border-[var(--line)] p-4 sm:p-5 shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider flex items-center gap-2">
            <span>{mode === 'encode' ? '2. Base64 Output' : '2. Decoded Result'}</span>
            {resultData.error && (
              <span className="text-rose-500 font-mono text-[10px] lowercase">• error</span>
            )}
          </label>

          <div className="flex items-center gap-1.5">
            {mode === 'encode' && resultData.dataUri && (
              <button
                onClick={handleCopyDataUri}
                disabled={!resultData.output}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-[var(--surface)] hover:bg-slate-200/60 text-[var(--ink)] rounded-lg transition-colors cursor-pointer disabled:opacity-40"
                title="Copy as Data URI (data:...;base64,...)"
              >
                <Link2 className="w-3.5 h-3.5 text-amber-500" />
                <span className="hidden sm:inline">{copiedDataUri ? 'Copied URI' : 'Data URI'}</span>
              </button>
            )}

            <button
              onClick={handleCopyResult}
              disabled={!resultData.output}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 rounded-lg transition-all cursor-pointer disabled:opacity-40"
            >
              {copiedResult ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedResult ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handleDownloadOutput}
              disabled={!resultData.output}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-[var(--surface)] hover:bg-slate-200/60 text-[var(--ink)] rounded-lg transition-colors cursor-pointer disabled:opacity-40"
              title="Download file"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {resultData.error ? (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2.5 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Base64 Decode Error</span>
              {resultData.error}
            </div>
          </div>
        ) : (
          <div className="relative">
            <textarea
              readOnly
              value={resultData.output}
              rows={9}
              placeholder="Result will appear here automatically..."
              className="w-full p-3.5 bg-[var(--surface)] rounded-xl border border-[var(--line)] font-mono text-xs text-[var(--ink)] leading-relaxed focus:outline-none select-all resize-y shadow-inner"
            />
          </div>
        )}

        {/* Live Image Preview if Data URI represents an image */}
        {((mode === 'encode' && uploadedFile?.isImage) || (mode === 'decode' && resultData.dataUri.startsWith('data:image/'))) && (
          <div className="mt-3 p-3 bg-[var(--surface)] rounded-xl border border-[var(--line)]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-amber-500" />
                Image Preview
              </span>
              <span className="text-[10px] font-mono text-[var(--ink-3)]">
                Rendered from Base64
              </span>
            </div>
            <div className="flex justify-center bg-white/60 p-2 rounded-lg border border-[var(--line)]">
              <img
                src={resultData.dataUri}
                alt="Decoded base64 preview"
                className="max-h-48 object-contain rounded"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Analysis / Education Tabs
  const analysisTabs = (
    <div className="bg-white rounded-[24px] border border-[var(--line)] p-5 shadow-card space-y-4">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <h3 className="font-display font-bold text-sm text-[var(--ink)]">
            Base64 Architecture &amp; Specification Deep-Dive
          </h3>
        </div>

        <div className="flex items-center gap-1 bg-[var(--surface)] p-1 rounded-lg border border-[var(--line)] text-xs">
          <button
            onClick={() => setActiveAnalysisTab('details')}
            className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              activeAnalysisTab === 'details' ? 'bg-white shadow-xs text-[var(--ink)]' : 'text-[var(--ink-3)]'
            }`}
          >
            How it Works
          </button>
          <button
            onClick={() => setActiveAnalysisTab('ascii')}
            className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              activeAnalysisTab === 'ascii' ? 'bg-white shadow-xs text-[var(--ink)]' : 'text-[var(--ink-3)]'
            }`}
          >
            Radix-64 Table
          </button>
          <button
            onClick={() => setActiveAnalysisTab('security')}
            className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
              activeAnalysisTab === 'security' ? 'bg-white shadow-xs text-[var(--ink)]' : 'text-[var(--ink-3)]'
            }`}
          >
            URL-Safe Specs
          </button>
        </div>
      </div>

      {activeAnalysisTab === 'details' && (
        <div className="space-y-3 text-xs text-[var(--ink-2)] leading-relaxed">
          <p>
            Base64 is a binary-to-text encoding scheme that represents binary data in an ASCII string format. Designed by the IETF in <strong>RFC 4648</strong>, it takes 3 bytes of raw binary data (24 bits) and divides them into 4 groups of 6 bits. Each 6-bit index (0–63) maps directly to one printable ASCII character.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="p-3 bg-[var(--surface)] rounded-xl border border-[var(--line)]">
              <span className="font-bold text-[var(--ink)] block mb-1">The 33% Size Tax</span>
              <p>Because 3 input bytes turn into 4 output ASCII characters, the encoded payload is mathematically <strong>33.3% larger</strong> than the source binary.</p>
            </div>
            <div className="p-3 bg-[var(--surface)] rounded-xl border border-[var(--line)]">
              <span className="font-bold text-[var(--ink)] block mb-1">Padding Syntax (=)</span>
              <p>When input byte length is not a multiple of 3, 1 or 2 equal signs (<code>=</code>) are appended at the end to ensure the output aligns to a 4-character boundary.</p>
            </div>
            <div className="p-3 bg-[var(--surface)] rounded-xl border border-[var(--line)]">
              <span className="font-bold text-[var(--ink)] block mb-1">UTF-8 Unicode Safety</span>
              <p>Standard browser <code>btoa()</code> throws an exception on Unicode emojis (e.g. 🚀). Our engine uses native <code>TextEncoder</code> to safely process all multi-byte characters.</p>
            </div>
          </div>
        </div>
      )}

      {activeAnalysisTab === 'ascii' && (
        <div className="space-y-3">
          <p className="text-xs text-[var(--ink-2)]">
            Base64 indices 0 through 63 map sequentially through capital letters <code>A-Z</code> (0–25), lowercase <code>a-z</code> (26–51), numerals <code>0-9</code> (52–61), and symbols <code>+</code> and <code>/</code> (62–63).
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
            <div className="p-2.5 bg-[var(--surface)] rounded-lg border border-[var(--line)]">
              <span className="text-[#FFC21A] font-bold">0–25:</span> A, B, C ... Z
            </div>
            <div className="p-2.5 bg-[var(--surface)] rounded-lg border border-[var(--line)]">
              <span className="text-[#FFC21A] font-bold">26–51:</span> a, b, c ... z
            </div>
            <div className="p-2.5 bg-[var(--surface)] rounded-lg border border-[var(--line)]">
              <span className="text-[#FFC21A] font-bold">52–61:</span> 0, 1, 2 ... 9
            </div>
            <div className="p-2.5 bg-[var(--surface)] rounded-lg border border-[var(--line)]">
              <span className="text-[#FFC21A] font-bold">62–63:</span> + and /
            </div>
          </div>
        </div>
      )}

      {activeAnalysisTab === 'security' && (
        <div className="space-y-3 text-xs text-[var(--ink-2)] leading-relaxed">
          <p>
            In HTTP query parameters and URL paths, standard Base64 characters like <code>+</code> and <code>/</code> have reserved meanings (e.g., <code>+</code> represents a space, and <code>/</code> separates path segments).
          </p>
          <div className="p-3 bg-[var(--surface)] rounded-xl border border-[var(--line)] space-y-2">
            <div className="flex items-center justify-between font-mono">
              <span className="font-bold text-[var(--ink)]">Standard (+ /)</span>
              <span className="text-amber-600 font-bold">URL-Safe (- _)</span>
            </div>
            <p className="text-[11px] text-[var(--ink-3)]">
              RFC 4648 §5 substitutes <code>+</code> with hyphen (<code>-</code>) and <code>/</code> with underscore (<code>_</code>), while stripping trailing padding <code>=</code> characters for compact URLs and JWT headers.
            </p>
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
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={analysisTabs}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={
        <GuideAccordion
          title="The Complete Base64 Encoding & Decoding Reference Guide"
          takeaways={BASE64_TAKEAWAYS}
        >
          <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <p>
              Base64 is essential for embedding media assets directly within HTML, CSS, and JSON APIs without requiring secondary HTTP network round-trips. When building web apps, sending binary avatars or digital signatures over JSON requires translating raw bytes into safe ASCII characters.
            </p>
            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">Data URI Schemes (RFC 2397)</h4>
            <p>
              A Data URI follows the syntax <code>data:[&lt;mediatype&gt;][;base64],&lt;data&gt;</code>. By toggling "File / Image" mode on this tool, you can drop any PNG, JPEG, SVG, or PDF file to generate an instant Data URI ready to be pasted directly into an <code>&lt;img src="..."&gt;</code> tag or CSS <code>background-image: url(...)</code>.
            </p>
            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">Why Does btoa() Fail in Browsers?</h4>
            <p>
              The built-in JavaScript <code>window.btoa()</code> API was designed in the 1990s and operates strictly on Latin1 binary strings (code points 0–255). Any character outside this range—including common symbols like € or emojis like 🚀—triggers an <code>InvalidCharacterError</code>. This tool uses the modern <code>TextEncoder</code> API to convert all Unicode code points into standard UTF-8 octets before Base64 serialization.
            </p>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
export default Base64EncoderDecoderPage;
