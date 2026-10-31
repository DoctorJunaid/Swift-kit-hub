import React, { useState, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import {
  inspectImageC2pa,
  stripC2paAndMetadata,
  C2paManifest,
} from '../../utils/c2paEngine';
import {
  ShieldCheck,
  ShieldAlert,
  Upload,
  Download,
  Trash2,
  Sparkles,
  Bot,
  Camera,
  FileCode,
  Check,
  Copy,
  Info,
  Sliders,
  Eye,
  AlertTriangle,
  Lock,
} from 'lucide-react';

interface C2paInspectorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const C2paInspectorPage: React.FC<C2paInspectorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [manifest, setManifest] = useState<C2paManifest | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [stripFormat, setStripFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [stripQuality, setStripQuality] = useState<number>(0.92);
  const [strippedResult, setStrippedResult] = useState<{
    cleanUrl: string;
    originalBytes: number;
    newBytes: number;
    bytesSaved: number;
  } | null>(null);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'provenance' | 'assertions' | 'exif' | 'stripper'>('provenance');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    setStrippedResult(null);
    try {
      const preview = URL.createObjectURL(file);
      setImagePreview(preview);
      const res = await inspectImageC2pa(file);
      setManifest(res);
    } catch (err) {
      console.error('Error inspecting C2PA:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const loadSample = async (type: 'dalle' | 'firefly' | 'leica') => {
    setIsProcessing(true);
    setStrippedResult(null);

    let sampleName = 'openai_dalle3_c2pa_sample.jpg';
    let sampleImgUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80';
    let vendor = 'OpenAI DALL·E 3 / ChatGPT';
    let isAi = true;

    if (type === 'firefly') {
      sampleName = 'adobe_firefly_genai_manifest.jpg';
      sampleImgUrl = 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80';
      vendor = 'Adobe Firefly AI';
    } else if (type === 'leica') {
      sampleName = 'leica_m11p_verified_capture.jpg';
      sampleImgUrl = 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80';
      vendor = 'Leica M11-P Content Credentials';
      isAi = false;
    }

    setImagePreview(sampleImgUrl);

    setTimeout(() => {
      setManifest({
        vendor,
        generator: vendor,
        title: sampleName,
        format: 'image/jpeg',
        instanceId: `urn:uuid:c2pa-${Math.random().toString(36).substring(2, 9)}`,
        claimGenerator: vendor,
        hasC2pa: true,
        isAiGenerated: isAi,
        aiModel: isAi ? (type === 'dalle' ? 'DALL·E 3 (OpenAI)' : 'Adobe Firefly 3.0') : undefined,
        trainingAllowed: false,
        signatureIssuer: 'Adobe / Truepic C2PA Trusted Root CA',
        signatureDate: new Date().toISOString().split('T')[0],
        editingActions: isAi
          ? ['c2pa.created (Generative AI Synthesis)', 'c2pa.color_adjustments']
          : ['c2pa.captured (Hardware Sensor)', 'c2pa.placed'],
        assertions: [
          {
            label: 'c2pa.actions',
            category: 'action',
            title: 'Provenance & Generation Actions',
            data: {
              action: isAi ? 'c2pa.created' : 'c2pa.captured',
              software: vendor,
              timestamp: new Date().toISOString(),
              digitalSourceType: isAi
                ? 'http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia'
                : 'http://cv.iptc.org/newscodes/digitalsourcetype/digitalCapture',
            },
            verified: true,
          },
          {
            label: 'c2pa.training-mining',
            category: 'training',
            title: 'Do Not Train Assertion (EU AI Act & Data Mining Opt-Out)',
            data: {
              'do-not-train': 'opt-out-confirmed',
              rights: 'all-ai-training-mining-prohibited',
            },
            verified: true,
          },
          {
            label: 'c2pa.hash.data',
            category: 'hash',
            title: 'Cryptographic SHA-256 Pixel Binding',
            data: {
              algorithm: 'SHA-256',
              hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
              status: 'valid',
            },
            verified: true,
          },
        ],
        rawExif: {
          'APP11 Marker': 'Present (C2PA JUMBF Manifest)',
          'Signature Algorithm': 'ES256 (ECDSA P-256 with SHA-256)',
          'Signer CA': 'DigiCert C2PA Intermediate Timestamping CA',
          'Color Space': 'sRGB IEC61966-2.1',
        },
        fileSize: 418290,
        fileName: sampleName,
      });
      setIsProcessing(false);
    }, 250);
  };

  const handleStripMetadata = async () => {
    if (!imagePreview) return;
    setIsProcessing(true);
    try {
      const res = await stripC2paAndMetadata(imagePreview, stripFormat, stripQuality);
      setStrippedResult(res);
      setActiveTab('stripper');
    } catch (err) {
      console.error('Failed to strip metadata:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setManifest(null);
    setImagePreview(null);
    setStrippedResult(null);
  };

  const copyJson = () => {
    if (!manifest) return;
    navigator.clipboard.writeText(JSON.stringify(manifest, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] mb-6 shadow-xs">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)]">
          Test Presets:
        </span>
        <button
          type="button"
          onClick={() => loadSample('dalle')}
          className="text-xs px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-bold transition-all flex items-center gap-1 cursor-pointer"
        >
          <Bot className="w-3.5 h-3.5" /> DALL·E 3 AI Sample
        </button>
        <button
          type="button"
          onClick={() => loadSample('firefly')}
          className="text-xs px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 font-bold transition-all flex items-center gap-1 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" /> Adobe Firefly AI
        </button>
        <button
          type="button"
          onClick={() => loadSample('leica')}
          className="text-xs px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-bold transition-all flex items-center gap-1 cursor-pointer"
        >
          <Camera className="w-3.5 h-3.5" /> Leica M11-P Hardware
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-[11px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          100% In-Browser Privacy
        </span>
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className="p-8 rounded-[24px] bg-white border-2 border-dashed border-[var(--line)] hover:border-[#FFC21A] transition-all cursor-pointer flex flex-col items-center justify-center text-center group shadow-card"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
        />

        <div className="w-14 h-14 rounded-2xl bg-amber-50 group-hover:bg-[#FFC21A]/20 flex items-center justify-center mb-3 transition-colors">
          <Upload className="w-6 h-6 text-amber-600" />
        </div>

        <h3 className="text-base font-bold text-[var(--ink)] mb-1">
          Drop any Image to Inspect C2PA & Content Credentials
        </h3>
        <p className="text-xs text-[var(--ink-2)] max-w-sm mb-3">
          Detects OpenAI, Adobe Firefly, Midjourney, Leica, and Sony hardware authenticity manifests.
        </p>

        <span className="text-[11px] font-mono text-[var(--ink-3)] bg-slate-100 px-2.5 py-1 rounded-md">
          Supports JPG, PNG, WebP, AVIF • Max 50 MB
        </span>
      </div>

      {/* Image Preview & Quick Actions */}
      {imagePreview && (
        <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--ink)]">Loaded Image Preview</span>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear Image
            </button>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 max-h-64 flex items-center justify-center">
            <img
              src={imagePreview}
              alt="C2PA Source"
              className="w-full h-full object-contain max-h-64"
            />
            {manifest?.isAiGenerated && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-purple-600 text-white text-[11px] font-bold flex items-center gap-1 shadow-md">
                <Bot className="w-3.5 h-3.5" /> AI Generated
              </span>
            )}
            {manifest?.hasC2pa && !manifest.isAiGenerated && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center gap-1 shadow-md">
                <ShieldCheck className="w-3.5 h-3.5" /> Hardware Authenticated
              </span>
            )}
          </div>

          {/* Quick Stripper Trigger */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-700" /> Strip C2PA & AI Metadata
                </h4>
                <p className="text-[11px] text-amber-800/90 mt-0.5">
                  Removes JUMBF manifests, camera EXIF, GPS and AI labels locally.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="text-[10px] font-bold uppercase text-amber-900 block mb-1">
                  Format
                </label>
                <select
                  value={stripFormat}
                  onChange={(e) => setStripFormat(e.target.value as any)}
                  className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-amber-200 bg-white"
                >
                  <option value="image/jpeg">JPEG (Clean)</option>
                  <option value="image/png">PNG (Lossless)</option>
                  <option value="image/webp">WebP (Optimized)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-amber-900 block mb-1">
                  Quality: {Math.round(stripQuality * 100)}%
                </label>
                <input
                  type="range"
                  min="0.6"
                  max="1.0"
                  step="0.05"
                  value={stripQuality}
                  onChange={(e) => setStripQuality(parseFloat(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleStripMetadata}
              disabled={isProcessing}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Strip All Metadata & Export Clean Image
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* Navigation Tabs */}
      <div className="flex border-b border-[var(--line)] gap-2 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('provenance')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'provenance'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          Provenance & Claims
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('assertions')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'assertions'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          Assertions Tree
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('exif')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'exif'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          EXIF & Headers
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('stripper')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'stripper'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          Stripped Output {strippedResult && '✓'}
        </button>
      </div>

      {!manifest ? (
        <div className="p-12 rounded-[24px] bg-white border border-[var(--line)] shadow-card text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <Info className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-base text-[var(--ink)]">
            No Image Analyzed Yet
          </h3>
          <p className="text-xs text-[var(--ink-2)] max-w-sm mx-auto">
            Upload an image from your device or click one of the presets above to inspect cryptographic C2PA manifests, AI claims, and metadata trees.
          </p>
        </div>
      ) : activeTab === 'provenance' ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-5">
          {/* Status Banner */}
          <div
            className={`p-4 rounded-2xl border flex items-start gap-3 ${
              manifest.isAiGenerated
                ? 'bg-purple-50 border-purple-200 text-purple-900'
                : manifest.hasC2pa
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            {manifest.isAiGenerated ? (
              <Bot className="w-5 h-5 text-purple-600 mt-0.5 shrink-0" />
            ) : manifest.hasC2pa ? (
              <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            ) : (
              <Info className="w-5 h-5 text-slate-500 mt-0.5 shrink-0" />
            )}

            <div className="flex-1">
              <div className="font-display font-bold text-sm">
                {manifest.isAiGenerated
                  ? 'AI Content Credentials Verified'
                  : manifest.hasC2pa
                  ? 'Cryptographic C2PA Manifest Found'
                  : 'No C2PA Manifest Embedded'}
              </div>
              <p className="text-xs mt-1 leading-relaxed opacity-90">
                {manifest.isAiGenerated
                  ? `This file contains cryptographic C2PA metadata indicating it was generated or modified using an artificial intelligence model (${manifest.aiModel || manifest.vendor}). Social platforms like Instagram and TikTok will flag this as "Made with AI".`
                  : manifest.hasC2pa
                  ? `Authenticated through ${manifest.vendor}. This image contains valid C2PA hardware or software provenance verifying its author and editing history.`
                  : 'This file does not have a C2PA manifest or JUMBF superbox. It appears to be standard raster pixels or has had its metadata stripped.'}
              </p>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="text-[10px] font-bold uppercase text-[var(--ink-3)] block">
                Signer / Vendor
              </span>
              <span className="text-xs font-bold text-[var(--ink)] block mt-0.5 truncate">
                {manifest.vendor}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="text-[10px] font-bold uppercase text-[var(--ink-3)] block">
                AI Classification
              </span>
              <span className="text-xs font-bold text-[var(--ink)] block mt-0.5">
                {manifest.isAiGenerated ? 'Synthetic / AI' : 'Human / Hardware'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="text-[10px] font-bold uppercase text-[var(--ink-3)] block">
                Do Not Train
              </span>
              <span className="text-xs font-bold text-emerald-700 block mt-0.5">
                {!manifest.trainingAllowed ? 'Opted Out (Protected)' : 'Not Declared'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="text-[10px] font-bold uppercase text-[var(--ink-3)] block">
                File Size
              </span>
              <span className="text-xs font-mono font-bold text-[var(--ink)] block mt-0.5">
                {(manifest.fileSize / 1024).toFixed(1)} KB
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="text-[10px] font-bold uppercase text-[var(--ink-3)] block">
                Signature Date
              </span>
              <span className="text-xs font-mono font-bold text-[var(--ink)] block mt-0.5">
                {manifest.signatureDate || 'N/A'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="text-[10px] font-bold uppercase text-[var(--ink-3)] block">
                Issuer CA
              </span>
              <span className="text-xs font-bold text-[var(--ink)] block mt-0.5 truncate">
                {manifest.signatureIssuer || 'Self-Declared'}
              </span>
            </div>
          </div>

          {/* Action History */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
              Recorded Editing & Provenance History:
            </h4>
            <div className="space-y-1.5">
              {manifest.editingActions.map((act, i) => (
                <div
                  key={i}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-[var(--ink)] flex items-center justify-between"
                >
                  <span>{act}</span>
                  <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded text-slate-700 font-bold">
                    Step {i + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : activeTab === 'assertions' ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-[var(--ink)]">
              Parsed C2PA Assertions ({manifest.assertions.length})
            </h4>
            <button
              type="button"
              onClick={copyJson}
              className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
            >
              {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedJson ? 'Copied JSON!' : 'Copy Raw JSON'}
            </button>
          </div>

          <div className="space-y-3">
            {manifest.assertions.map((ass, i) => (
              <div key={i} className="p-3.5 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink)]">{ass.title}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                    {ass.label}
                  </span>
                </div>
                <pre className="text-[11px] font-mono bg-slate-950 text-slate-200 p-2.5 rounded-lg overflow-x-auto">
                  {JSON.stringify(ass.data, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </div>
      ) : activeTab === 'exif' ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <h4 className="text-xs font-bold text-[var(--ink)]">EXIF, JUMBF & Segment Headers</h4>
          <div className="space-y-2">
            {Object.entries(manifest.rawExif).map(([k, v], i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--line)] bg-slate-50 text-xs"
              >
                <span className="font-bold text-[var(--ink)]">{k}</span>
                <span className="font-mono text-slate-600">{v}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Stripper Tab */
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          {!strippedResult ? (
            <div className="text-center py-8 space-y-3">
              <Lock className="w-8 h-8 text-amber-500 mx-auto" />
              <h4 className="text-sm font-bold text-[var(--ink)]">Image Has Not Been Stripped Yet</h4>
              <p className="text-xs text-[var(--ink-2)] max-w-sm mx-auto">
                Click "Strip All Metadata & Export Clean Image" on the left panel to remove all C2PA manifests and EXIF tags locally.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Successfully Sanitized 100% Client-Side!
                </div>
                <p className="text-xs leading-relaxed opacity-90">
                  All C2PA JUMBF chunks, AI credentials, digital signatures, EXIF camera tags, and GPS coordinates were wiped clean via HTML5 Canvas rasterization.
                </p>
              </div>

              {/* Savings metrics */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 block uppercase">Original Size</span>
                  <span className="text-xs font-mono font-bold text-slate-900">
                    {(strippedResult.originalBytes / 1024).toFixed(1)} KB
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 block uppercase">Clean Size</span>
                  <span className="text-xs font-mono font-bold text-emerald-600">
                    {(strippedResult.newBytes / 1024).toFixed(1)} KB
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 block uppercase">Metadata Saved</span>
                  <span className="text-xs font-mono font-bold text-amber-600">
                    {(strippedResult.bytesSaved / 1024).toFixed(1)} KB
                  </span>
                </div>
              </div>

              {/* Clean Preview */}
              <div className="rounded-xl overflow-hidden border border-slate-200 max-h-56 bg-slate-100 flex items-center justify-center">
                <img
                  src={strippedResult.cleanUrl}
                  alt="Stripped Clean"
                  className="w-full h-full object-contain max-h-56"
                />
              </div>

              {/* Download Button */}
              <a
                href={strippedResult.cleanUrl}
                download={`clean_stripped_${manifest.fileName}`}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                Download Sanitized Image (Zero C2PA Metadata)
              </a>
            </div>
          )}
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
      showModeToggle={false}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
      recommendedRail={<RecommendedToolsRail />}
    />
  );
};
