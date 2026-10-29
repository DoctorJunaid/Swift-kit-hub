import React, { useState, useMemo, useCallback } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const URL_ENCODER_TAKEAWAYS = [
  'RFC 3986 Percent-Encoding: Converts reserved ASCII characters into safe percent-encoded triplets for reliable HTTP query parameters.',
  'Query String Dissection: Automatically splits complex URL query parameters into clean, editable key-value inspector tables.',
  'Robust Malformed Sequence Handling: Detects invalid percent-escapes gracefully without throwing unhandled JavaScript runtime exceptions.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  ArrowRightLeft,
  Copy,
  Check,
  RotateCcw,
  Trash2,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Layers,
  Globe,
  Sliders,
  Plus,
  X,
  FileText,
  Sparkles,
  Code,
  List,
  Download,
  ClipboardPaste,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';

interface UrlEncoderDecoderPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

type Mode = 'encode' | 'decode';
type EncodeFormat = 'component' | 'full' | 'form';

interface QueryParamItem {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

interface ParsedUrlState {
  isValidUrl: boolean;
  protocol: string;
  hostname: string;
  port: string;
  pathname: string;
  hash: string;
  params: QueryParamItem[];
}

const PRESET_SAMPLES = [
  {
    name: 'E-Commerce UTM Campaign',
    value:
      'https://shop.example.com/collections/summer-sale?utm_source=meta_ads&utm_medium=cpc&utm_campaign=summer_promo_2026&discount=SUMMER20&ref=partner_hub#products',
  },
  {
    name: 'REST API with JSON Filter',
    value:
      'https://api.gateway.io/v2/items?filter={"category":"electronics","min_price":150}&sort=desc&limit=50&apikey=live_sec_9938812',
  },
  {
    name: 'Unicode & Emoji Query',
    value:
      'https://globo.org/search?q=café+del+mar+☕+东京&lang=ja-JP&geo=lat:35.6762,lng:139.6503',
  },
  {
    name: 'OAuth 2.0 Auth Redirect',
    value:
      'https://accounts.authprovider.com/oauth/authorize?client_id=client_987654&redirect_uri=https%3A%2F%2Fapp.example.com%2Fcallback&response_type=code&scope=read%20write%20profile&state=xyz123abc',
  },
];

const PERCENT_ENCODING_MATRIX = [
  { char: 'Space ( )', hex: '%20', plus: '+', description: 'Space character in URI component vs x-www-form-urlencoded' },
  { char: '! (Exclamation)', hex: '%21', plus: '%21', description: 'Sub-delimiter in URI syntax' },
  { char: '" (Double Quote)', hex: '%22', plus: '%22', description: 'JSON wrapping quotes or attributes' },
  { char: '# (Hash / Fragment)', hex: '%23', plus: '%23', description: 'URL fragment / anchor identifier delimiter' },
  { char: '$ (Dollar)', hex: '%24', plus: '%24', description: 'Sub-delimiter or variable prefix' },
  { char: '% (Percent)', hex: '%25', plus: '%25', description: 'Percent escape marker itself' },
  { char: '& (Ampersand)', hex: '%26', plus: '%26', description: 'Query parameter key-value pair separator' },
  { char: '\' (Single Quote)', hex: '%27', plus: '%27', description: 'Sub-delimiter or SQL string marker' },
  { char: '( (Open Paren)', hex: '%28', plus: '%28', description: 'Sub-delimiter' },
  { char: ') (Close Paren)', hex: '%29', plus: '%29', description: 'Sub-delimiter' },
  { char: '+ (Plus)', hex: '%2B', plus: '%2B', description: 'Plus sign (becomes space in application/x-www-form-urlencoded)' },
  { char: ', (Comma)', hex: '%2C', plus: '%2C', description: 'Value list separator' },
  { char: '/ (Slash)', hex: '%2F', plus: '%2F', description: 'URL Path segment hierarchy delimiter' },
  { char: ': (Colon)', hex: '%3A', plus: '%3A', description: 'Scheme, port, and credential separator' },
  { char: '; (Semicolon)', hex: '%3B', plus: '%3B', description: 'Sub-delimiter or matrix parameter' },
  { char: '< (Less Than)', hex: '%3C', plus: '%3C', description: 'HTML tag bracket' },
  { char: '= (Equals)', hex: '%3D', plus: '%3D', description: 'Query parameter key-value separator' },
  { char: '> (Greater Than)', hex: '%3E', plus: '%3E', description: 'HTML tag bracket' },
  { char: '? (Question Mark)', hex: '%3F', plus: '%3F', description: 'Query string start delimiter' },
  { char: '@ (At Sign)', hex: '%40', plus: '%40', description: 'User info authentication delimiter' },
  { char: '[ (Open Bracket)', hex: '%5B', plus: '%5B', description: 'Array query parameter or IPv6 bracket' },
  { char: '] (Close Bracket)', hex: '%5D', plus: '%5D', description: 'Array query parameter or IPv6 bracket' },
  { char: '{ (Open Brace)', hex: '%7B', plus: '%7B', description: 'JSON object start' },
  { char: '} (Close Brace)', hex: '%7D', plus: '%7D', description: 'JSON object end' },
];

const generateSecureId = (): string => {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0].toString(36);
  }
  return 'id_' + Date.now().toString(36);
};

export const UrlEncoderDecoderPage: React.FC<UrlEncoderDecoderPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  // Mode and formatting configuration
  const [mode, setMode] = useState<Mode>('encode');
  const [encodeFormat, setEncodeFormat] = useState<EncodeFormat>('component');
  const [spaceAsPlus, setSpaceAsPlus] = useState<boolean>(false);
  const [decodePlusAsSpace, setDecodePlusAsSpace] = useState<boolean>(true);
  const [isBatchMode, setIsBatchMode] = useState<boolean>(false);

  // Raw inputs and outputs
  const [inputText, setInputText] = useState<string>(
    'https://shop.example.com/collections/summer-sale?utm_source=meta_ads&utm_medium=cpc&utm_campaign=summer_promo_2026&discount=SUMMER20&ref=partner_hub#products'
  );
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedOutput, setCopiedOutput] = useState<boolean>(false);
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<'inspector' | 'matrix' | 'batch'>('inspector');

  // Process a single text string according to current settings
  const processString = useCallback(
    (str: string, currentMode: Mode, format: EncodeFormat): { result: string; error: string | null } => {
      if (!str) return { result: '', error: null };

      try {
        if (currentMode === 'encode') {
          if (format === 'full') {
            return { result: encodeURI(str), error: null };
          }
          if (format === 'form') {
            // application/x-www-form-urlencoded: encodeURIComponent with spaces turned into '+'
            const encoded = encodeURIComponent(str).replace(/%20/g, '+');
            return { result: encoded, error: null };
          }
          // Standard Component
          let encoded = encodeURIComponent(str);
          if (spaceAsPlus) {
            encoded = encoded.replace(/%20/g, '+');
          }
          return { result: encoded, error: null };
        } else {
          // Decode mode
          let toDecode = str;
          if (decodePlusAsSpace || format === 'form') {
            toDecode = toDecode.replace(/\+/g, ' ');
          }
          if (format === 'full') {
            return { result: decodeURI(toDecode), error: null };
          }
          return { result: decodeURIComponent(toDecode), error: null };
        }
      } catch (err: any) {
        return {
          result: '',
          error: err?.message || 'Malformed URI sequence detected (RFC 3986 violation)',
        };
      }
    },
    [spaceAsPlus, decodePlusAsSpace]
  );

  // Compute processed output
  const { outputText, errorMessage, batchDiagnostics } = useMemo(() => {
    if (!inputText) {
      return { outputText: '', errorMessage: null, batchDiagnostics: [] };
    }

    if (isBatchMode) {
      const lines = inputText.split('\n');
      const diagnostics: Array<{
        lineNumber: number;
        original: string;
        processed: string;
        success: boolean;
        error: string | null;
      }> = [];

      let hasGlobalError = false;
      const processedLines = lines.map((line, idx) => {
        const { result, error } = processString(line, mode, encodeFormat);
        if (error) hasGlobalError = true;
        diagnostics.push({
          lineNumber: idx + 1,
          original: line,
          processed: error ? '' : result,
          success: !error,
          error,
        });
        return error ? `[ERROR on Line ${idx + 1}: ${error}]` : result;
      });

      return {
        outputText: processedLines.join('\n'),
        errorMessage: hasGlobalError ? 'One or more lines contain malformed URI sequences' : null,
        batchDiagnostics: diagnostics,
      };
    }

    const { result, error } = processString(inputText, mode, encodeFormat);
    return {
      outputText: result,
      errorMessage: error,
      batchDiagnostics: [],
    };
  }, [inputText, mode, encodeFormat, isBatchMode, processString]);

  // Parse URL components from either input or output
  const parsedUrl = useMemo<ParsedUrlState>(() => {
    const textToInspect = mode === 'encode' ? inputText : outputText || inputText;

    try {
      // Validate whether it begins with protocol or valid URL structure
      const urlObj = new URL(textToInspect);
      const paramsList: QueryParamItem[] = [];

      urlObj.searchParams.forEach((value, key) => {
        paramsList.push({
          id: generateSecureId(),
          key,
          value,
          enabled: true,
        });
      });

      return {
        isValidUrl: true,
        protocol: urlObj.protocol,
        hostname: urlObj.hostname,
        port: urlObj.port || (urlObj.protocol === 'https:' ? '443' : urlObj.protocol === 'http:' ? '80' : ''),
        pathname: urlObj.pathname,
        hash: urlObj.hash,
        params: paramsList,
      };
    } catch {
      // Not a standalone full URL, test if it looks like a query string
      if (textToInspect.includes('=') && !textToInspect.includes('\n')) {
        try {
          const qs = textToInspect.startsWith('?') ? textToInspect.slice(1) : textToInspect;
          const searchParams = new URLSearchParams(qs);
          const paramsList: QueryParamItem[] = [];
          searchParams.forEach((value, key) => {
            paramsList.push({
              id: generateSecureId(),
              key,
              value,
              enabled: true,
            });
          });

          if (paramsList.length > 0) {
            return {
              isValidUrl: false,
              protocol: '',
              hostname: '',
              port: '',
              pathname: '',
              hash: '',
              params: paramsList,
            };
          }
        } catch {
          // ignore
        }
      }

      return {
        isValidUrl: false,
        protocol: '',
        hostname: '',
        port: '',
        pathname: '',
        hash: '',
        params: [],
      };
    }
  }, [inputText, outputText, mode]);

  // Live URL Query parameter state for interactive editing in inspector
  const [interactiveParams, setInteractiveParams] = useState<QueryParamItem[]>([]);

  // Synchronize interactive params when input changes externally
  React.useEffect(() => {
    setInteractiveParams(parsedUrl.params);
  }, [parsedUrl.params.length, inputText]);

  // Update URL string when user edits interactive parameters
  const updateUrlFromInteractiveParams = useCallback(
    (newParams: QueryParamItem[]) => {
      setInteractiveParams(newParams);

      const targetText = mode === 'encode' ? inputText : outputText || inputText;
      try {
        const urlObj = new URL(targetText);
        // Clear all search params
        const newSearch = new URLSearchParams();
        newParams.forEach((param) => {
          if (param.enabled && param.key.trim() !== '') {
            newSearch.append(param.key, param.value);
          }
        });

        urlObj.search = newSearch.toString();
        const rebuiltUrl = urlObj.toString();

        if (mode === 'encode') {
          setInputText(rebuiltUrl);
        } else {
          // In decode mode, update output or encode it back to input
          setInputText(rebuiltUrl);
        }
      } catch {
        // Query string only rebuild
        const newSearch = new URLSearchParams();
        newParams.forEach((param) => {
          if (param.enabled && param.key.trim() !== '') {
            newSearch.append(param.key, param.value);
          }
        });
        const rebuiltQs = newSearch.toString();
        setInputText(rebuiltQs);
      }
    },
    [inputText, outputText, mode]
  );

  const handleAddParam = useCallback(() => {
    const updated = [
      ...interactiveParams,
      {
        id: generateSecureId(),
        key: 'new_param',
        value: 'value',
        enabled: true,
      },
    ];
    updateUrlFromInteractiveParams(updated);
  }, [interactiveParams, updateUrlFromInteractiveParams]);

  const handleRemoveParam = useCallback(
    (id: string) => {
      const updated = interactiveParams.filter((p) => p.id !== id);
      updateUrlFromInteractiveParams(updated);
    },
    [interactiveParams, updateUrlFromInteractiveParams]
  );

  const handleUpdateParamField = useCallback(
    (id: string, field: 'key' | 'value' | 'enabled', val: any) => {
      const updated = interactiveParams.map((p) => (p.id === id ? { ...p, [field]: val } : p));
      updateUrlFromInteractiveParams(updated);
    },
    [interactiveParams, updateUrlFromInteractiveParams]
  );

  // Metrics computation
  const metrics = useMemo(() => {
    const inputLength = inputText.length;
    const outputLength = outputText.length;
    const charDiff = outputLength - inputLength;
    const percentDiff =
      inputLength > 0 ? ((charDiff / inputLength) * 100).toFixed(1) : '0.0';

    // Count escaped sequences (%XX)
    const escapedCount = (outputText.match(/%[0-9A-Fa-f]{2}/g) || []).length;

    // UTF-8 Byte calculation
    const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
    const inputBytes = encoder ? encoder.encode(inputText).length : inputLength;
    const outputBytes = encoder ? encoder.encode(outputText).length : outputLength;

    return {
      inputLength,
      outputLength,
      charDiff,
      percentDiff,
      escapedCount,
      inputBytes,
      outputBytes,
      lineCount: inputText ? inputText.split('\n').length : 0,
    };
  }, [inputText, outputText]);

  // Handlers
  const handleSwap = () => {
    if (errorMessage) return;
    setInputText(outputText);
    setMode((prev) => (prev === 'encode' ? 'decode' : 'encode'));
  };

  const handleClear = () => {
    setInputText('');
  };

  const handleCopy = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 2000);
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = outputText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 2000);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(text);
      }
    } catch {
      // Clipboard permissions denied
    }
  };

  const handleDownload = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `url-${mode}-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setMode('encode');
    setEncodeFormat('component');
    setSpaceAsPlus(false);
    setDecodePlusAsSpace(true);
    setIsBatchMode(false);
    setInputText(PRESET_SAMPLES[0].value);
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Sticky HUD Element
  const stickyHud = (
    <aside
      aria-label="URL Encoder / Decoder Sticky HUD"
      className={`fixed left-0 right-0 z-40 bg-[#111113]/95 backdrop-blur-md border-b border-white/10 px-4 py-2.5 sm:py-3 transition-transform duration-300 shadow-2xl ${
        isHeaderHidden ? 'top-0' : 'top-[56px]'
      }`}
    >
      <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-3 font-mono text-xs text-white">
        <div className="flex items-center gap-2.5 truncate">
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
              mode === 'encode'
                ? 'bg-amber-500/20 text-[#FFC21A] border border-[#FFC21A]/30'
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}
          >
            {mode === 'encode' ? 'ENCODE' : 'DECODE'}
          </span>
          <span className="text-white/60 hidden sm:inline">•</span>
          <span className="text-white/90 font-medium truncate">
            {metrics.outputLength} Chars ({metrics.charDiff >= 0 ? `+${metrics.charDiff}` : metrics.charDiff})
          </span>
          {metrics.escapedCount > 0 && (
            <span className="text-white/50 text-[11px] hidden md:inline">
              • {metrics.escapedCount} %XX tokens
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSwap}
            disabled={!outputText || !!errorMessage}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-[11px] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Swap</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!outputText}
            className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-lg bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-[11px] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
          >
            {copiedOutput ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedOutput ? 'Copied' : 'Copy Output'}</span>
          </button>
        </div>
      </div>
    </aside>
  );

  // Preset Row Controls
  const presetRow = (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full p-4 rounded-[20px] bg-white border border-[var(--line)] shadow-card">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
          Sample URLs:
        </span>
        {PRESET_SAMPLES.map((sample) => (
          <button
            key={sample.name}
            type="button"
            onClick={() => setInputText(sample.value)}
            className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-[var(--ink-2)] hover:text-[var(--ink)] border border-[var(--line)] text-xs font-medium transition-all cursor-pointer"
          >
            {sample.name}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 self-start sm:self-auto text-xs text-[var(--ink-3)] font-medium shrink-0">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span className="text-[11px]">100% In-Browser • Air-Gapped Privacy</span>
      </div>
    </div>
  );

  // Inputs Panel (Left 5/12)
  const inputsPanel = (
    <div className="flex flex-col gap-4 p-5 sm:p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card text-left">
      {/* Top Controls: Mode Switcher & Batch Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-[var(--line)]">
        {/* Encode vs Decode Segmented Toggle */}
        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-[var(--line)] font-mono text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('encode')}
            className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              mode === 'encode'
                ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Encode
          </button>
          <button
            type="button"
            onClick={() => setMode('decode')}
            className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              mode === 'decode'
                ? 'bg-[#111113] text-[#FFC21A] shadow-xs'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Decode
          </button>
        </div>

        {/* Batch Line-by-Line Toggle */}
        <button
          type="button"
          onClick={() => setIsBatchMode(!isBatchMode)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
            isBatchMode
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300'
              : 'bg-white border-[var(--line)] text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          <List className="w-3.5 h-3.5" />
          <span>Batch Lines {isBatchMode ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Input Header & Action Buttons */}
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="url-input-area" className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" />
          <span>Source Input ({mode === 'encode' ? 'Plain Text / Raw URL' : 'Percent-Encoded URI'})</span>
        </label>

        <div className="flex items-center gap-1.5 font-mono text-xs">
          <button
            type="button"
            onClick={handlePaste}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-[var(--ink-2)] border border-[var(--line)] hover:border-[var(--ink-2)] transition-all cursor-pointer font-medium text-[11px]"
            title="Paste from clipboard"
          >
            <ClipboardPaste className="w-3 h-3" />
            <span>Paste</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-rose-50 text-[var(--ink-3)] hover:text-rose-600 border border-[var(--line)] hover:border-rose-200 transition-all cursor-pointer font-medium text-[11px]"
            title="Clear input"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Main Text Area */}
      <div className="relative">
        <textarea
          id="url-input-area"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={
            mode === 'encode'
              ? 'Paste URL, path, or string to encode (e.g. https://domain.com/search?q=test & promo)...'
              : 'Paste percent-encoded string to decode (e.g. https%3A%2F%2Fdomain.com%2Fsearch%3Fq%3Dtest)...'
          }
          rows={6}
          className="w-full p-3.5 sm:p-4 rounded-2xl bg-white border border-[var(--line)] text-[var(--ink)] font-mono text-xs leading-relaxed focus:outline-hidden focus:ring-2 focus:ring-[#FFC21A] focus:border-transparent transition-all resize-y select-text shadow-inner"
          spellCheck={false}
        />
        <div className="absolute right-3 bottom-3 flex items-center gap-2 pointer-events-none text-[10px] font-mono text-[var(--ink-3)] bg-white/90 px-2 py-0.5 rounded-md border border-[var(--line)]">
          <span>{metrics.inputLength} chars</span>
          {isBatchMode && <span>• {metrics.lineCount} lines</span>}
        </div>
      </div>

      {/* Encoding & Decoding Options */}
      <div className="space-y-3 pt-2">
        <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5" />
          <span>Encoding Scope &amp; RFC 3986 Standard</span>
        </div>

        {/* Scope selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setEncodeFormat('component')}
            className={`flex flex-col p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              encodeFormat === 'component'
                ? 'bg-amber-500/10 border-[#FFC21A] text-[var(--ink)]'
                : 'bg-white border-[var(--line)] text-[var(--ink-2)] hover:border-slate-300'
            }`}
          >
            <span className="font-mono text-xs font-bold text-[var(--ink)]">
              URI Component
            </span>
            <span className="text-[10px] text-[var(--ink-3)] leading-tight mt-0.5">
              Encodes : / ? # & = (Query parameter values)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setEncodeFormat('full')}
            className={`flex flex-col p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              encodeFormat === 'full'
                ? 'bg-amber-500/10 border-[#FFC21A] text-[var(--ink)]'
                : 'bg-white border-[var(--line)] text-[var(--ink-2)] hover:border-slate-300'
            }`}
          >
            <span className="font-mono text-xs font-bold text-[var(--ink)]">
              Full URI
            </span>
            <span className="text-[10px] text-[var(--ink-3)] leading-tight mt-0.5">
              Preserves protocol &amp; path slashes (: / ? # &)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setEncodeFormat('form')}
            className={`flex flex-col p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              encodeFormat === 'form'
                ? 'bg-amber-500/10 border-[#FFC21A] text-[var(--ink)]'
                : 'bg-white border-[var(--line)] text-[var(--ink-2)] hover:border-slate-300'
            }`}
          >
            <span className="font-mono text-xs font-bold text-[var(--ink)]">
              Form URL-Encoded
            </span>
            <span className="text-[10px] text-[var(--ink-3)] leading-tight mt-0.5">
              application/x-www-form-urlencoded (Space as +)
            </span>
          </button>
        </div>

        {/* Space Character Checkboxes */}
        <div className="pt-2 flex flex-col gap-2 font-mono text-xs text-[var(--ink-2)]">
          {mode === 'encode' && encodeFormat !== 'form' && (
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={spaceAsPlus}
                onChange={(e) => setSpaceAsPlus(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400 cursor-pointer"
              />
              <span className="text-[11px]">
                Encode space as plus sign <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">+</code> instead of <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">%20</code>
              </span>
            </label>
          )}

          {mode === 'decode' && encodeFormat !== 'form' && (
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={decodePlusAsSpace}
                onChange={(e) => setDecodePlusAsSpace(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400 cursor-pointer"
              />
              <span className="text-[11px]">
                Treat plus sign <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">+</code> as space character during decoding
              </span>
            </label>
          )}
        </div>
      </div>
    </div>
  );

  // Result Panel (Right 7/12)
  const resultPanel = (
    <div className="flex flex-col gap-4 p-5 sm:p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card text-left">
      {/* Output Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--line)]">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider flex items-center gap-1.5">
            <Code className="w-3.5 h-3.5" />
            <span>Processed Output ({mode === 'encode' ? 'Encoded URI' : 'Decoded String'})</span>
          </span>

          {parsedUrl.isValidUrl && !errorMessage && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-mono font-bold">
              <CheckCircle2 className="w-3 h-3" />
              <span>Valid Full URL</span>
            </span>
          )}

          {errorMessage && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-700 border border-rose-500/20 text-[10px] font-mono font-bold">
              <AlertCircle className="w-3 h-3" />
              <span>Malformed Syntax</span>
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 font-mono text-xs">
          <button
            type="button"
            onClick={handleSwap}
            disabled={!outputText || !!errorMessage}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-[var(--ink)] border border-[var(--line)] font-bold text-[11px] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Swap input and output"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Swap In/Out</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!outputText || !!errorMessage}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-[var(--ink)] border border-[var(--line)] font-medium text-[11px] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Download result as text file"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!outputText}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-[11px] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
          >
            {copiedOutput ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedOutput ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Output Content Area */}
      {errorMessage ? (
        <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 text-rose-900 font-mono text-xs leading-relaxed space-y-2">
          <div className="flex items-center gap-2 font-bold text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Decoding Error: {errorMessage}</span>
          </div>
          <p className="text-[11px] text-rose-800 leading-normal">
            The input contains an invalid escape sequence (such as a solitary `%` not followed by two hexadecimal digits, or invalid UTF-8 multi-byte sequences). Verify your percent-encoded tokens.
          </p>
        </div>
      ) : (
        <div className="relative">
          <textarea
            readOnly
            value={outputText}
            rows={6}
            placeholder="Result will appear here automatically..."
            className="w-full p-3.5 sm:p-4 rounded-2xl bg-slate-50/80 border border-[var(--line)] text-[var(--ink)] font-mono text-xs leading-relaxed focus:outline-hidden resize-y select-all shadow-inner"
          />
          <div className="absolute right-3 bottom-3 flex items-center gap-2 pointer-events-none text-[10px] font-mono text-[var(--ink-3)] bg-white/90 px-2 py-0.5 rounded-md border border-[var(--line)]">
            <span>{metrics.outputLength} chars</span>
            <span>• {metrics.outputBytes} bytes</span>
          </div>
        </div>
      )}

      {/* KPI Tiles Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
        <KpiTile
          label="Percent Tokens"
          value={metrics.escapedCount.toString()}
          subnote="%XX Escaped sequences"
          formula="Count of /%[0-9A-Fa-f]{2}/g matches"
          tooltipText="Total count of hexadecimal percent-encoded character sequences found in the output string."
        />
        <KpiTile
          label="Length Delta"
          value={`${metrics.charDiff >= 0 ? '+' : ''}${metrics.charDiff}`}
          subnote={`${metrics.percentDiff}% change`}
          formula="Output Chars - Input Chars"
          tooltipText="Difference in total string length between encoded/decoded outputs and the original raw input."
        />
        <KpiTile
          label="UTF-8 Byte Size"
          value={`${metrics.outputBytes} B`}
          subnote={`Orig: ${metrics.inputBytes} B`}
          formula="TextEncoder.encode(str).length"
          tooltipText="Exact memory and wire transfer byte footprint under standard UTF-8 charset encoding."
        />
        <KpiTile
          label="Parser Status"
          value={parsedUrl.isValidUrl ? 'Valid URL' : parsedUrl.params.length > 0 ? 'Query String' : 'Raw Text'}
          subnote={parsedUrl.protocol ? `${parsedUrl.protocol}//` : 'Standard String'}
          formula="new URL(string)"
          tooltipText="Determines whether input resolves to a fully compliant RFC 3986 URI or an isolated query string component."
        />
      </div>
    </div>
  );

  // Analysis Tabs (Bottom Section)
  const analysisTabs = (
    <div className="w-full rounded-[24px] bg-white border border-[var(--line)] shadow-card overflow-hidden text-left">
      {/* Tab Navigation */}
      <div className="flex border-b border-[var(--line)] px-4 sm:px-6 pt-3 gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveAnalysisTab('inspector')}
          className={`flex items-center gap-2 px-4 py-2.5 font-mono text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeAnalysisTab === 'inspector'
              ? 'border-[#FFC21A] text-[var(--ink)]'
              : 'border-transparent text-[var(--ink-3)] hover:text-[var(--ink-2)]'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>URL Query Inspector &amp; Interactive Editor</span>
          {interactiveParams.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-slate-100 text-[10px] text-[var(--ink)]">
              {interactiveParams.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveAnalysisTab('matrix')}
          className={`flex items-center gap-2 px-4 py-2.5 font-mono text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeAnalysisTab === 'matrix'
              ? 'border-[#FFC21A] text-[var(--ink)]'
              : 'border-transparent text-[var(--ink-3)] hover:text-[var(--ink-2)]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Percent-Encoding Reference Matrix</span>
        </button>

        {isBatchMode && (
          <button
            type="button"
            onClick={() => setActiveAnalysisTab('batch')}
            className={`flex items-center gap-2 px-4 py-2.5 font-mono text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeAnalysisTab === 'batch'
                ? 'border-[#FFC21A] text-[var(--ink)]'
                : 'border-transparent text-[var(--ink-3)] hover:text-[var(--ink-2)]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Batch Diagnostics ({batchDiagnostics.length} Lines)</span>
          </button>
        )}
      </div>

      <div className="p-5 sm:p-7">
        {/* Tab 1: Interactive URL Query Inspector */}
        {activeAnalysisTab === 'inspector' && (
          <div className="space-y-6">
            {parsedUrl.isValidUrl ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line)]">
                  <span className="font-mono text-[10px] text-[var(--ink-3)] uppercase font-bold block">
                    Protocol
                  </span>
                  <span className="font-mono text-sm font-extrabold text-[var(--ink)] mt-0.5 block truncate">
                    {parsedUrl.protocol}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line)]">
                  <span className="font-mono text-[10px] text-[var(--ink-3)] uppercase font-bold block">
                    Hostname
                  </span>
                  <span className="font-mono text-sm font-extrabold text-[var(--ink)] mt-0.5 block truncate">
                    {parsedUrl.hostname}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line)]">
                  <span className="font-mono text-[10px] text-[var(--ink-3)] uppercase font-bold block">
                    Pathname
                  </span>
                  <span className="font-mono text-sm font-extrabold text-[var(--ink)] mt-0.5 block truncate">
                    {parsedUrl.pathname || '/'}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line)]">
                  <span className="font-mono text-[10px] text-[var(--ink-3)] uppercase font-bold block">
                    Fragment / Hash
                  </span>
                  <span className="font-mono text-sm font-extrabold text-[var(--ink)] mt-0.5 block truncate">
                    {parsedUrl.hash || '(none)'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line)] flex items-center justify-between gap-3 text-xs text-[var(--ink-2)]">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    Current input is an isolated string or partial query component. Enter a full URL (e.g. <code>https://example.com/api?id=1</code>) to activate hierarchical protocol &amp; domain decomposition.
                  </span>
                </div>
              </div>
            )}

            {/* Interactive Query Parameter Editor */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-sm sm:text-base text-[var(--ink)]">
                    Query Parameters ({interactiveParams.length})
                  </h3>
                  <p className="text-xs text-[var(--ink-3)]">
                    Edit, toggle, or append key-value query attributes. Changes dynamically update the source workbench.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddParam}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-black text-[#FFC21A] font-mono text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Parameter</span>
                </button>
              </div>

              {interactiveParams.length === 0 ? (
                <div className="text-center py-8 rounded-xl border border-dashed border-[var(--line)] text-xs text-[var(--ink-3)] font-mono">
                  No query parameters detected in the current URL or string. Click &quot;Add Parameter&quot; to inject one.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[var(--line)]">
                  <table className="w-full text-left font-mono text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-[var(--line)] text-[var(--ink-3)] text-[10px] uppercase tracking-wider">
                        <th className="py-2.5 px-3 w-10 text-center">Active</th>
                        <th className="py-2.5 px-3">Key Parameter</th>
                        <th className="py-2.5 px-3">Value</th>
                        <th className="py-2.5 px-3 w-14 text-center">Delete</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)] bg-white">
                      {interactiveParams.map((param) => (
                        <tr
                          key={param.id}
                          className={`transition-colors ${param.enabled ? 'hover:bg-slate-50/50' : 'opacity-40 bg-slate-50/30'}`}
                        >
                          <td className="py-2 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={param.enabled}
                              onChange={(e) => handleUpdateParamField(param.id, 'enabled', e.target.checked)}
                              className="w-3.5 h-3.5 rounded border-slate-300 text-amber-500 focus:ring-amber-400 cursor-pointer"
                              title="Toggle parameter inclusion"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="text"
                              value={param.key}
                              onChange={(e) => handleUpdateParamField(param.id, 'key', e.target.value)}
                              className="w-full px-2 py-1 rounded bg-slate-50 hover:bg-white focus:bg-white border border-transparent focus:border-[var(--line)] text-[var(--ink)] font-bold text-xs focus:outline-hidden"
                              placeholder="key"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="text"
                              value={param.value}
                              onChange={(e) => handleUpdateParamField(param.id, 'value', e.target.value)}
                              className="w-full px-2 py-1 rounded bg-slate-50 hover:bg-white focus:bg-white border border-transparent focus:border-[var(--line)] text-[var(--ink-2)] text-xs focus:outline-hidden"
                              placeholder="value"
                            />
                          </td>
                          <td className="py-2 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveParam(param.id)}
                              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete parameter"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Percent-Encoding Reference Matrix */}
        {activeAnalysisTab === 'matrix' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-sm sm:text-base text-[var(--ink)]">
                  Standard RFC 3986 Percent-Encoding Matrix
                </h3>
                <p className="text-xs text-[var(--ink-3)]">
                  Hexadecimal octet replacements for reserved delimiters, control characters, and unsafe web symbols.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--line)]">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-[var(--line)] text-[var(--ink-3)] text-[10px] uppercase tracking-wider">
                    <th className="py-2.5 px-3">Character</th>
                    <th className="py-2.5 px-3">Percent Hex</th>
                    <th className="py-2.5 px-3">x-www-form</th>
                    <th className="py-2.5 px-3">Standard RFC 3986 Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)] bg-white">
                  {PERCENT_ENCODING_MATRIX.map((item) => (
                    <tr key={item.char} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-2 px-3 font-bold text-[var(--ink)]">
                        {item.char}
                      </td>
                      <td className="py-2 px-3">
                        <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-800 dark:text-amber-400 font-bold border border-amber-500/20">
                          {item.hex}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-[var(--ink-2)] border border-[var(--line)]">
                          {item.plus}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-[var(--ink-2)] text-[11px]">
                        {item.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Batch Diagnostics */}
        {activeAnalysisTab === 'batch' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-display font-bold text-sm sm:text-base text-[var(--ink)]">
                Batch Line Diagnostics ({batchDiagnostics.length} lines)
              </h3>
              <p className="text-xs text-[var(--ink-3)]">
                Individual per-line conversion status and malformed sequence isolation.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--line)]">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-[var(--line)] text-[var(--ink-3)] text-[10px] uppercase tracking-wider">
                    <th className="py-2.5 px-3 w-16 text-center">Line</th>
                    <th className="py-2.5 px-3 w-24">Status</th>
                    <th className="py-2.5 px-3">Source String</th>
                    <th className="py-2.5 px-3">Processed Output</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)] bg-white">
                  {batchDiagnostics.map((diag) => (
                    <tr key={diag.lineNumber} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-2 px-3 text-center text-[var(--ink-3)]">
                        #{diag.lineNumber}
                      </td>
                      <td className="py-2 px-3">
                        {diag.success ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-[11px]">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>OK</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-600 font-bold text-[11px]">
                            <AlertCircle className="w-3 h-3" />
                            <span>Error</span>
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-[var(--ink-2)] truncate max-w-xs">
                        {diag.original || <span className="text-[var(--ink-3)] italic">(empty)</span>}
                      </td>
                      <td className="py-2 px-3 font-semibold text-[var(--ink)] truncate max-w-sm">
                        {diag.error ? (
                          <span className="text-rose-600">{diag.error}</span>
                        ) : (
                          diag.processed
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={handleShare}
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
          title="The Complete Guide to RFC 3986 URL Encoding & Parameter Sanitization"
          takeaways={URL_ENCODER_TAKEAWAYS}
        >
          <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <p>
              Uniform Resource Identifiers (URIs) depend on a restricted set of ASCII characters defined by the IETF RFC 3986 standard. When transmitting data such as query strings, API filter payloads, or authentication redirects, reserved delimiters (such as <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">?</code>, <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">&amp;</code>, <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">=</code>, and <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">/</code>) and non-ASCII Unicode glyphs must be converted into percent-encoded octets (<code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">%XX</code>).
            </p>

            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">
              Key Differences: encodeURIComponent vs encodeURI vs application/x-www-form-urlencoded
            </h4>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>encodeURIComponent()</strong>: Intended for individual query parameter keys and values. It aggressively encodes all reserved syntactic characters including slashes (<code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">/</code> to <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">%2F</code>), question marks, colons, and ampersands so they are not misinterpreted by web servers as structural URI delimiters.
              </li>
              <li>
                <strong>encodeURI()</strong>: Intended for complete, working URLs. It preserves structural protocol and path separators (<code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">https://</code>, <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">/path/to</code>, <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">?param=val</code>) and only escapes characters that are strictly disallowed in a valid URL, such as whitespace and international Unicode characters.
              </li>
              <li>
                <strong>application/x-www-form-urlencoded</strong>: The legacy HTML form standard where spaces are converted to a plus symbol (<code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">+</code>) rather than <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">%20</code>. When decoding form payloads, plus signs must be explicitly translated back into whitespace before unescaping.
              </li>
            </ul>

            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">
              Common Pitfalls: Double Encoding &amp; Malformed URI Errors
            </h4>
            <p>
              A frequent bug in tracking pipelines and OAuth redirect URLs is <em>double encoding</em>, where an already escaped string containing <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">%20</code> is encoded a second time into <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">%2520</code>. Conversely, passing an unescaped literal percent sign or incomplete escape sequence like <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">%A</code> triggers fatal <code className="bg-slate-100 px-1 py-0.5 rounded text-[var(--ink)] font-bold">URIError: URI malformed</code> exceptions in browser runtimes.
            </p>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
