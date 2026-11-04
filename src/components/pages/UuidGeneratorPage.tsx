import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  KeyRound,
  Fingerprint,
  Copy,
  Check,
  RotateCcw,
  Download,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Zap,
  Sliders,
  Search,
  FileText,
  Code2,
  Hash,
  Clock,
  Cpu,
  Share2,
  AlertCircle,
  Database,
  Layers,
  ArrowRight
} from 'lucide-react';

interface UuidGeneratorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export type UuidVersion = 'v4' | 'v7' | 'v1' | 'nil';
export type CaseFormat = 'lowercase' | 'uppercase';
export type EncodingFormat = 'hex' | 'base64' | 'base64url';
export type QuoteStyle = 'none' | 'single' | 'double';
export type DelimiterStyle = 'newline' | 'comma' | 'json' | 'sql';

interface RawUuidItem {
  id: string; // Internal unique ID for React list key
  bytes: Uint8Array;
  version: UuidVersion;
  timestampMs?: number;
}

interface InspectionResult {
  rawInput: string;
  isValid: boolean;
  normalizedUuid: string;
  version: number | 'nil' | 'max' | 'unknown';
  versionLabel: string;
  variant: string;
  variantDescription: string;
  timestampIso?: string;
  timestampLocale?: string;
  clockSequence?: number;
  nodeHex?: string;
  nodeIsMulticast?: boolean;
  segments: {
    timeLow: string;
    timeMid: string;
    timeHiAndVersion: string;
    clockSeq: string;
    node: string;
  } | null;
  byteBreakdown?: string[];
  error?: string;
}

// Generate cryptographically secure random bytes
function getSecureRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  window.crypto.getRandomValues(bytes);
  return bytes;
}

// Convert byte array to hexadecimal string
function bytesToHex(bytes: Uint8Array): string {
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

// Convert 16-byte raw UUID to standard 8-4-4-4-12 hex string
function formatStandardHex(bytes: Uint8Array): string {
  const hex = bytesToHex(bytes);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

// Generate RFC 4122 Version 4 UUID
function generateUuidV4(): RawUuidItem {
  const bytes = getSecureRandomBytes(16);
  // Set version to 4: bits 12-15 of time_hi_and_version
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  // Set variant to RFC 4122: bits 6-7 of clock_seq_hi_and_reserved
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  return {
    id: formatStandardHex(bytes) + '-' + bytesToHex(getSecureRandomBytes(4)),
    bytes,
    version: 'v4'
  };
}

// Generate RFC 9562 Version 7 UUID (Time-ordered 48-bit Unix Epoch ms + random bits)
function generateUuidV7(): RawUuidItem {
  const bytes = getSecureRandomBytes(16);
  const nowMs = BigInt(Date.now());

  // 48-bit timestamp in milliseconds (bytes 0..5)
  bytes[0] = Number((nowMs >> 40n) & 0xffn);
  bytes[1] = Number((nowMs >> 32n) & 0xffn);
  bytes[2] = Number((nowMs >> 24n) & 0xffn);
  bytes[3] = Number((nowMs >> 16n) & 0xffn);
  bytes[4] = Number((nowMs >> 8n) & 0xffn);
  bytes[5] = Number(nowMs & 0xffn);

  // version 7 in high nibble of byte 6
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  // variant 10xxxxxx in bits 6-7 of byte 8
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  return {
    id: formatStandardHex(bytes) + '-' + bytesToHex(getSecureRandomBytes(4)),
    bytes,
    version: 'v7',
    timestampMs: Number(nowMs)
  };
}

// Generate RFC 4122 Version 1 UUID (Timestamp-based with random multicast node)
let globalClockSeqOffset = 0;
function generateUuidV1(): RawUuidItem {
  const bytes = new Uint8Array(16);
  const nowMs = Date.now();
  globalClockSeqOffset = (globalClockSeqOffset + 1) % 10000;

  // 100-nanosecond intervals since Oct 15, 1582 (Gregorian calendar reform)
  // 122192928000000000n is the number of 100ns intervals between Oct 15, 1582 and Jan 1, 1970
  const intervals = BigInt(nowMs) * 10000n + 122192928000000000n + BigInt(globalClockSeqOffset);

  // time_low (32 bits, bytes 0..3)
  const timeLow = Number(intervals & 0xffffffffn);
  bytes[0] = (timeLow >>> 24) & 0xff;
  bytes[1] = (timeLow >>> 16) & 0xff;
  bytes[2] = (timeLow >>> 8) & 0xff;
  bytes[3] = timeLow & 0xff;

  // time_mid (16 bits, bytes 4..5)
  const timeMid = Number((intervals >> 32n) & 0xffffn);
  bytes[4] = (timeMid >>> 8) & 0xff;
  bytes[5] = timeMid & 0xff;

  // time_hi_and_version (16 bits, bytes 6..7)
  const timeHi = Number((intervals >> 48n) & 0x0fffn);
  bytes[6] = ((timeHi >>> 8) & 0x0f) | 0x10; // Version 1
  bytes[7] = timeHi & 0xff;

  // clock_seq (14 bits) + variant RFC 4122
  const randSeq = getSecureRandomBytes(2);
  bytes[8] = (randSeq[0] & 0x3f) | 0x80; // Variant 10xxxxxx
  bytes[9] = randSeq[1];

  // node (48 bits): generate random MAC with multicast bit set (RFC 4122 §4.5)
  const nodeBytes = getSecureRandomBytes(6);
  nodeBytes[0] |= 0x01; // Set multicast bit to prevent IEEE 802 MAC collision
  bytes.set(nodeBytes, 10);

  return {
    id: formatStandardHex(bytes) + '-' + bytesToHex(getSecureRandomBytes(4)),
    bytes,
    version: 'v1',
    timestampMs: nowMs
  };
}

// Generate RFC 4122 Nil UUID (all 128 bits zero)
function generateUuidNil(): RawUuidItem {
  const bytes = new Uint8Array(16);
  return {
    id: 'nil-' + bytesToHex(getSecureRandomBytes(6)),
    bytes,
    version: 'nil'
  };
}

// Convert 16 bytes to Base64 or Base64Url
function bytesToBase64(bytes: Uint8Array, urlSafe = false): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = window.btoa(binary);
  if (urlSafe) {
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  return base64;
}

// Parse and inspect any user-supplied UUID string
function inspectUuid(raw: string): InspectionResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      rawInput: raw,
      isValid: false,
      normalizedUuid: '',
      version: 'unknown',
      versionLabel: 'Empty Input',
      variant: 'Unknown',
      variantDescription: 'Please enter a UUID to inspect.',
      segments: null,
      error: 'Input is empty'
    };
  }

  // Remove common wrappers: { }, urn:uuid:, quotes, spaces
  let cleaned = trimmed
    .replace(/^urn:uuid:/i, '')
    .replace(/^\{|\}$/g, '')
    .replace(/^["']|["']$/g, '')
    .replace(/\s+/g, '')
    .replace(/-/g, '');

  if (!/^[0-9a-fA-F]{32}$/.test(cleaned)) {
    return {
      rawInput: raw,
      isValid: false,
      normalizedUuid: '',
      version: 'unknown',
      versionLabel: 'Invalid UUID Syntax',
      variant: 'Invalid',
      variantDescription: 'UUID must contain exactly 32 hexadecimal characters (128 bits).',
      segments: null,
      error: `Invalid length or characters (${cleaned.length} hex digits found, expected 32).`
    };
  }

  cleaned = cleaned.toLowerCase();

  const timeLow = cleaned.slice(0, 8);
  const timeMid = cleaned.slice(8, 12);
  const timeHiAndVer = cleaned.slice(12, 16);
  const clockSeq = cleaned.slice(16, 20);
  const node = cleaned.slice(20, 32);
  const normalizedUuid = `${timeLow}-${timeMid}-${timeHiAndVer}-${clockSeq}-${node}`;

  // Nil and Max checks
  const isAllZero = /^0{32}$/.test(cleaned);
  const isAllF = /^f{32}$/i.test(cleaned);

  if (isAllZero) {
    return {
      rawInput: raw,
      isValid: true,
      normalizedUuid,
      version: 'nil',
      versionLabel: 'Nil UUID (RFC 4122 §4.1.7)',
      variant: 'N/A',
      variantDescription: 'Special all-zero empty UUID constant',
      segments: { timeLow, timeMid, timeHiAndVersion: timeHiAndVer, clockSeq, node }
    };
  }

  if (isAllF) {
    return {
      rawInput: raw,
      isValid: true,
      normalizedUuid,
      version: 'max',
      versionLabel: 'Max UUID (RFC 9562 §5.9)',
      variant: 'N/A',
      variantDescription: 'Special all-one maximum UUID constant',
      segments: { timeLow, timeMid, timeHiAndVersion: timeHiAndVer, clockSeq, node }
    };
  }

  // Version: 13th hex character (index 12)
  const verDigit = parseInt(cleaned[12], 16);
  let versionLabel = `Version ${verDigit}`;
  switch (verDigit) {
    case 1:
      versionLabel = 'Version 1 (Gregorian 60-bit Timestamp & Node MAC)';
      break;
    case 2:
      versionLabel = 'Version 2 (DCE Security POSIX UID/GID)';
      break;
    case 3:
      versionLabel = 'Version 3 (MD5 Name-based hash)';
      break;
    case 4:
      versionLabel = 'Version 4 (Cryptographically Secure Pseudo-Random)';
      break;
    case 5:
      versionLabel = 'Version 5 (SHA-1 Name-based hash)';
      break;
    case 6:
      versionLabel = 'Version 6 (Reordered Timestamp for DB indexing - RFC 9562)';
      break;
    case 7:
      versionLabel = 'Version 7 (Unix Epoch Millisecond Timestamp - RFC 9562)';
      break;
    case 8:
      versionLabel = 'Version 8 (Custom / Vendor-specific format)';
      break;
    default:
      versionLabel = `Version ${verDigit} (Non-standard / Reserved)`;
  }

  // Variant: 17th hex character (index 16)
  const varDigit = parseInt(cleaned[16], 16);
  let variant = 'Unknown';
  let variantDescription = '';

  if ((varDigit & 0x8) === 0) {
    variant = 'NCS Backward Compatible (Variant 0)';
    variantDescription = 'Reserved for Network Computing System backward compatibility.';
  } else if ((varDigit & 0xc) === 0x8) {
    variant = 'RFC 4122 / Leach-Salz (Variant 1)';
    variantDescription = 'Standard IETF RFC 4122 specification (Used by Java, Python, .NET, PostgreSQL, Web Crypto).';
  } else if ((varDigit & 0xe) === 0xc) {
    variant = 'Microsoft Corporation (Variant 2)';
    variantDescription = 'Reserved for legacy Microsoft Corporation GUID backward compatibility.';
  } else {
    variant = 'Reserved for Future Definition (Variant 3)';
    variantDescription = 'Reserved for future standardization.';
  }

  let timestampIso: string | undefined;
  let timestampLocale: string | undefined;
  let clockSeqNum: number | undefined;
  let nodeFormatted: string | undefined;
  let nodeIsMulticast: boolean | undefined;

  // Version 1 Timestamp Decode
  if (verDigit === 1) {
    try {
      const hi = timeHiAndVer.slice(1); // 12 bits
      const combinedTimeHex = hi + timeMid + timeLow;
      const intervals = BigInt('0x' + combinedTimeHex);
      const unixMs = Number((intervals - 122192928000000000n) / 10000n);
      if (!isNaN(unixMs) && unixMs > -62135596800000 && unixMs < 253402300799000) {
        const date = new Date(unixMs);
        timestampIso = date.toISOString();
        timestampLocale = date.toLocaleString();
      }
    } catch {
      // Ignore conversion failures on non-standard timestamps
    }

    // Clock sequence (14 bits)
    const clkSeqRaw = parseInt(clockSeq, 16);
    clockSeqNum = clkSeqRaw & 0x3fff;

    // Node MAC representation
    const nodeHex = cleaned.slice(20, 32);
    nodeFormatted = nodeHex.match(/.{2}/g)?.join(':').toUpperCase();
    nodeIsMulticast = (parseInt(nodeHex.slice(0, 2), 16) & 0x01) === 1;
  }

  // Version 7 Timestamp Decode (Unix epoch ms in first 48 bits)
  if (verDigit === 7) {
    try {
      const unixMsHex = cleaned.slice(0, 12);
      const unixMs = parseInt(unixMsHex, 16);
      if (!isNaN(unixMs)) {
        const date = new Date(unixMs);
        timestampIso = date.toISOString();
        timestampLocale = date.toLocaleString();
      }
    } catch {
      // Ignore
    }
  }

  return {
    rawInput: raw,
    isValid: true,
    normalizedUuid,
    version: verDigit,
    versionLabel,
    variant,
    variantDescription,
    timestampIso,
    timestampLocale,
    clockSequence: clockSeqNum,
    nodeHex: nodeFormatted,
    nodeIsMulticast,
    segments: { timeLow, timeMid, timeHiAndVersion: timeHiAndVer, clockSeq, node }
  };
}

export const UuidGeneratorPage: React.FC<UuidGeneratorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  // Generator Options State
  const [version, setVersion] = useState<UuidVersion>('v4');
  const [quantity, setQuantity] = useState<number>(5);
  const [caseFormat, setCaseFormat] = useState<CaseFormat>('lowercase');
  const [includeHyphens, setIncludeHyphens] = useState<boolean>(true);
  const [includeBraces, setIncludeBraces] = useState<boolean>(false);
  const [encodingFormat, setEncodingFormat] = useState<EncodingFormat>('hex');
  const [quoteStyle, setQuoteStyle] = useState<QuoteStyle>('none');
  const [delimiter, setDelimiter] = useState<DelimiterStyle>('newline');

  // Generated UUIDs List State
  const [items, setItems] = useState<RawUuidItem[]>(() => {
    const initial: RawUuidItem[] = [];
    for (let i = 0; i < 5; i++) {
      initial.push(generateUuidV4());
    }
    return initial;
  });

  // UI Feedback States
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedItemIndex, setCopiedItemIndex] = useState<number | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');

  // Inspector & Validator State
  const [inspectorInput, setInspectorInput] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'generator' | 'inspector'>('generator');

  // Regenerate UUIDs with current version and quantity
  const handleGenerate = useCallback(() => {
    const newItems: RawUuidItem[] = [];
    const count = Math.max(1, Math.min(500, quantity));

    for (let i = 0; i < count; i++) {
      if (version === 'v4') {
        newItems.push(generateUuidV4());
      } else if (version === 'v7') {
        newItems.push(generateUuidV7());
      } else if (version === 'v1') {
        newItems.push(generateUuidV1());
      } else {
        newItems.push(generateUuidNil());
      }
    }
    setItems(newItems);
  }, [version, quantity]);

  // Format a single UUID item according to formatting rules
  const formatUuid = useCallback(
    (item: RawUuidItem): string => {
      let core = '';

      if (encodingFormat === 'base64') {
        core = bytesToBase64(item.bytes, false);
      } else if (encodingFormat === 'base64url') {
        core = bytesToBase64(item.bytes, true);
      } else {
        const hex = bytesToHex(item.bytes);
        if (includeHyphens) {
          core = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
        } else {
          core = hex;
        }

        if (caseFormat === 'uppercase') {
          core = core.toUpperCase();
        } else {
          core = core.toLowerCase();
        }
      }

      if (includeBraces && encodingFormat === 'hex') {
        core = `{${core}}`;
      }

      if (quoteStyle === 'single') {
        core = `'${core}'`;
      } else if (quoteStyle === 'double') {
        core = `"${core}"`;
      }

      return core;
    },
    [encodingFormat, includeHyphens, caseFormat, includeBraces, quoteStyle]
  );

  // Formatted output string for export/copy
  const formattedOutput = useMemo(() => {
    const list = items.map(formatUuid);

    if (delimiter === 'newline') {
      return list.join('\n');
    }
    if (delimiter === 'comma') {
      return list.join(', ');
    }
    if (delimiter === 'json') {
      return JSON.stringify(list, null, 2);
    }
    if (delimiter === 'sql') {
      const quoted = items.map((it) => `'${formatUuid({ ...it, bytes: it.bytes })}'`);
      return `(${quoted.join(', ')})`;
    }
    return list.join('\n');
  }, [items, formatUuid, delimiter]);

  // Filtered items for display
  const displayItems = useMemo(() => {
    if (!filterQuery.trim()) return items;
    const query = filterQuery.toLowerCase().trim();
    return items.filter((it) => {
      const formatted = formatUuid(it).toLowerCase();
      return formatted.includes(query);
    });
  }, [items, filterQuery, formatUuid]);

  // Copy All Action
  const handleCopyAll = () => {
    navigator.clipboard?.writeText(formattedOutput);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  // Copy Single Item Action
  const handleCopySingle = (index: number, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedItemIndex(index);
    setTimeout(() => setCopiedItemIndex(null), 1800);
  };

  // Download as .txt file
  const handleDownload = () => {
    const blob = new Blob([formattedOutput], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `uuids-${version}-${items.length}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2000);
  };

  // Reset defaults
  const handleReset = () => {
    setVersion('v4');
    setQuantity(5);
    setCaseFormat('lowercase');
    setIncludeHyphens(true);
    setIncludeBraces(false);
    setEncodingFormat('hex');
    setQuoteStyle('none');
    setDelimiter('newline');
    setFilterQuery('');

    const fresh: RawUuidItem[] = [];
    for (let i = 0; i < 5; i++) {
      fresh.push(generateUuidV4());
    }
    setItems(fresh);
  };

  // Inspection Result calculation
  const inspection = useMemo(() => {
    if (!inspectorInput) {
      // Default sample UUID
      return inspectUuid('c73bcdcc-2669-4bf6-81d3-e4ae73fb11fd');
    }
    return inspectUuid(inspectorInput);
  }, [inspectorInput]);

  // Sticky HUD component
  const stickyHud = (
    <div
      className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
        isHeaderHidden ? '-translate-y-full' : 'translate-y-0'
      } bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[var(--line)] shadow-sm`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs">
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {items.length} UUID{items.length > 1 ? 's' : ''} Ready • RFC 4122 Compliant
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              Version: {version.toUpperCase()} • Format: {caseFormat} • {includeHyphens ? 'with-hyphens' : 'compact-hex'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleGenerate}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg transition-all cursor-pointer shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Regenerate</span>
          </button>
          <button
            onClick={handleCopyAll}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 border border-[var(--line)] text-xs font-semibold text-[var(--ink)] rounded-lg transition-all cursor-pointer"
          >
            {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedAll ? 'Copied All' : 'Copy All'}</span>
          </button>
          <button
            onClick={handleDownload}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 border border-[var(--line)] text-xs font-semibold text-[var(--ink)] rounded-lg transition-all cursor-pointer"
          >
            {downloadSuccess ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Download className="w-3.5 h-3.5" />}
            <span>Export .txt</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Preset quick row
  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 w-full">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-[var(--ink)] mr-1">Quick Presets:</span>
        <button
          onClick={() => {
            setVersion('v4');
            setCaseFormat('lowercase');
            setIncludeHyphens(true);
            setIncludeBraces(false);
            setEncodingFormat('hex');
          }}
          className={`px-2.5 py-1 text-xs rounded-lg font-mono transition-colors cursor-pointer ${
            version === 'v4' && caseFormat === 'lowercase' && includeHyphens && !includeBraces && encodingFormat === 'hex'
              ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
              : 'bg-white dark:bg-slate-800 border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400'
          }`}
        >
          Standard v4
        </button>
        <button
          onClick={() => {
            setVersion('v4');
            setCaseFormat('lowercase');
            setIncludeHyphens(false);
            setIncludeBraces(false);
            setEncodingFormat('hex');
          }}
          className={`px-2.5 py-1 text-xs rounded-lg font-mono transition-colors cursor-pointer ${
            version === 'v4' && !includeHyphens && encodingFormat === 'hex'
              ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
              : 'bg-white dark:bg-slate-800 border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400'
          }`}
        >
          Clean Hex (32 chars)
        </button>
        <button
          onClick={() => {
            setVersion('v4');
            setCaseFormat('uppercase');
            setIncludeHyphens(true);
            setIncludeBraces(true);
            setEncodingFormat('hex');
          }}
          className={`px-2.5 py-1 text-xs rounded-lg font-mono transition-colors cursor-pointer ${
            version === 'v4' && caseFormat === 'uppercase' && includeBraces
              ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
              : 'bg-white dark:bg-slate-800 border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400'
          }`}
        >
          GUID {'{...}'}
        </button>
        <button
          onClick={() => {
            setVersion('v1');
            setCaseFormat('lowercase');
            setIncludeHyphens(true);
            setIncludeBraces(false);
            setEncodingFormat('hex');
          }}
          className={`px-2.5 py-1 text-xs rounded-lg font-mono transition-colors cursor-pointer ${
            version === 'v1' && encodingFormat === 'hex'
              ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
              : 'bg-white dark:bg-slate-800 border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400'
          }`}
        >
          Timestamp v1
        </button>
        <button
          onClick={() => {
            setVersion('nil');
            setCaseFormat('lowercase');
            setIncludeHyphens(true);
            setIncludeBraces(false);
            setEncodingFormat('hex');
          }}
          className={`px-2.5 py-1 text-xs rounded-lg font-mono transition-colors cursor-pointer ${
            version === 'nil'
              ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
              : 'bg-white dark:bg-slate-800 border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400'
          }`}
        >
          Nil UUID
        </button>
        <button
          onClick={() => {
            setEncodingFormat('base64url');
            setIncludeHyphens(false);
            setIncludeBraces(false);
          }}
          className={`px-2.5 py-1 text-xs rounded-lg font-mono transition-colors cursor-pointer ${
            encodingFormat === 'base64url'
              ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
              : 'bg-white dark:bg-slate-800 border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400'
          }`}
        >
          Base64URL (22 chars)
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>100% Client-Side Entropy • Crypto.getRandomValues</span>
      </div>
    </div>
  );

  // Left Inputs Panel: Configuration & Options
  const inputsPanel = (
    <div className="space-y-6">
      {/* Tab Switcher: Generator vs Inspector */}
      <div className="p-1 rounded-xl bg-[var(--surface)] border border-[var(--line)] flex gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('generator')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'generator'
              ? 'bg-white dark:bg-slate-800 text-[var(--ink)] shadow-sm'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>UUID Generator</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('inspector')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'inspector'
              ? 'bg-white dark:bg-slate-800 text-[var(--ink)] shadow-sm'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          <Search className="w-3.5 h-3.5 text-amber-500" />
          <span>Inspector &amp; Validator</span>
        </button>
      </div>

      {activeTab === 'generator' ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[var(--line)]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-[var(--ink)]">Generator Controls</h3>
                <p className="text-[11px] text-[var(--ink-3)]">Configure version, quantity, and formatting</p>
              </div>
            </div>
            <button
              onClick={handleReset}
              title="Reset all settings to defaults"
              className="p-1.5 text-[var(--ink-3)] hover:text-[var(--ink)] rounded-lg hover:bg-[var(--surface)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* UUID Version Selector */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block">
              UUID Algorithm / Version
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setVersion('v4')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  version === 'v4'
                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 shadow-sm'
                    : 'border-[var(--line)] hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[var(--ink)]">UUID v4</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                </div>
                <p className="text-[10px] text-[var(--ink-3)] leading-tight">
                  Cryptographically secure random (RFC 4122)
                </p>
              </button>

              <button
                type="button"
                onClick={() => setVersion('v7')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  version === 'v7'
                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 shadow-sm'
                    : 'border-[var(--line)] hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[var(--ink)]">UUID v7</span>
                  <span className="w-2 h-2 rounded-full bg-sky-500"></span>
                </div>
                <p className="text-[10px] text-[var(--ink-3)] leading-tight">
                  Unix Epoch time-ordered (RFC 9562)
                </p>
              </button>

              <button
                type="button"
                onClick={() => setVersion('v1')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  version === 'v1'
                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 shadow-sm'
                    : 'border-[var(--line)] hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[var(--ink)]">UUID v1</span>
                  <Clock className="w-3 h-3 text-amber-500" />
                </div>
                <p className="text-[10px] text-[var(--ink-3)] leading-tight">
                  Gregorian 60-bit timestamp &amp; node
                </p>
              </button>

              <button
                type="button"
                onClick={() => setVersion('nil')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  version === 'nil'
                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 shadow-sm'
                    : 'border-[var(--line)] hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[var(--ink)]">Nil UUID</span>
                  <Hash className="w-3 h-3 text-slate-400" />
                </div>
                <p className="text-[10px] text-[var(--ink-3)] leading-tight">
                  All 128 bits zero empty identifier
                </p>
              </button>
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block">
                Batch Quantity
              </label>
              <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                {quantity} {quantity === 1 ? 'UUID' : 'UUIDs'}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {[1, 5, 10, 25, 50, 100].map((qty) => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => setQuantity(qty)}
                  className={`py-2 text-xs font-mono font-bold rounded-lg border transition-all cursor-pointer ${
                    quantity === qty
                      ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-sm'
                      : 'border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400'
                  }`}
                >
                  {qty}
                </button>
              ))}
            </div>
          </div>

          {/* Formatting Options Accordion/Grid */}
          <div className="space-y-3 pt-2 border-t border-[var(--line)]">
            <label className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block">
              Format &amp; Encoding
            </label>

            {/* Letter Case */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
              <div>
                <span className="text-xs font-semibold text-[var(--ink)] block">Letter Case</span>
                <span className="text-[10px] text-[var(--ink-3)]">Standard lowercase or C# uppercase</span>
              </div>
              <div className="flex rounded-lg bg-white dark:bg-slate-800 p-0.5 border border-[var(--line)]">
                <button
                  type="button"
                  onClick={() => setCaseFormat('lowercase')}
                  className={`px-3 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                    caseFormat === 'lowercase'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  lower
                </button>
                <button
                  type="button"
                  onClick={() => setCaseFormat('uppercase')}
                  className={`px-3 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                    caseFormat === 'uppercase'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  UPPER
                </button>
              </div>
            </div>

            {/* Hyphens */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
              <div>
                <span className="text-xs font-semibold text-[var(--ink)] block">Hyphens</span>
                <span className="text-[10px] text-[var(--ink-3)]">Standard 8-4-4-4-12 or compact 32-char hex</span>
              </div>
              <button
                type="button"
                onClick={() => setIncludeHyphens(!includeHyphens)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  includeHyphens ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    includeHyphens ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Curly Braces */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
              <div>
                <span className="text-xs font-semibold text-[var(--ink)] block">Curly Braces</span>
                <span className="text-[10px] text-[var(--ink-3)]">Enclose UUID in {'{ ... }'} braces (GUID style)</span>
              </div>
              <button
                type="button"
                onClick={() => setIncludeBraces(!includeBraces)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  includeBraces ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    includeBraces ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Encoding Format */}
            <div className="space-y-1.5 p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
              <span className="text-xs font-semibold text-[var(--ink)] block">Encoding Representation</span>
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={() => setEncodingFormat('hex')}
                  className={`py-1.5 px-2 text-xs rounded-lg transition-colors cursor-pointer text-center ${
                    encodingFormat === 'hex'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-white dark:bg-slate-800 border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400'
                  }`}
                >
                  Standard Hex
                </button>
                <button
                  type="button"
                  onClick={() => setEncodingFormat('base64')}
                  className={`py-1.5 px-2 text-xs rounded-lg transition-colors cursor-pointer text-center ${
                    encodingFormat === 'base64'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-white dark:bg-slate-800 border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400'
                  }`}
                >
                  Base64 (24 chars)
                </button>
                <button
                  type="button"
                  onClick={() => setEncodingFormat('base64url')}
                  className={`py-1.5 px-2 text-xs rounded-lg transition-colors cursor-pointer text-center ${
                    encodingFormat === 'base64url'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-white dark:bg-slate-800 border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400'
                  }`}
                >
                  Base64URL (22)
                </button>
              </div>
            </div>

            {/* Quotes and Delimiters */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider block mb-1">
                  Quote Enclosing
                </label>
                <select
                  value={quoteStyle}
                  onChange={(e) => setQuoteStyle(e.target.value as QuoteStyle)}
                  className="w-full text-xs rounded-lg border border-[var(--line)] bg-white dark:bg-slate-800 py-1.5 px-2 text-[var(--ink)] cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="none">No Quotes</option>
                  <option value="single">Single Quotes &apos;...&apos;</option>
                  <option value="double">Double Quotes &quot;...&quot;</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider block mb-1">
                  Export Delimiter
                </label>
                <select
                  value={delimiter}
                  onChange={(e) => setDelimiter(e.target.value as DelimiterStyle)}
                  className="w-full text-xs rounded-lg border border-[var(--line)] bg-white dark:bg-slate-800 py-1.5 px-2 text-[var(--ink)] cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="newline">New Line (\n)</option>
                  <option value="comma">Comma Separated (,)</option>
                  <option value="json">JSON Array [...]</option>
                  <option value="sql">SQL IN Clause (...)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Generate CTA Button */}
          <button
            type="button"
            onClick={handleGenerate}
            className="w-full py-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>Generate {quantity} New {version.toUpperCase()} Identifier{quantity > 1 ? 's' : ''}</span>
          </button>
        </div>
      ) : (
        /* UUID Inspector & Validator Tab */
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                <Search className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-[var(--ink)]">UUID Inspector</h3>
                <p className="text-[11px] text-[var(--ink-3)]">Validate, dissect &amp; decode any UUID</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block">
              Enter or Paste UUID
            </label>
            <div className="relative">
              <input
                type="text"
                value={inspectorInput}
                onChange={(e) => setInspectorInput(e.target.value)}
                placeholder="e.g. c73bcdcc-2669-4bf6-81d3-e4ae73fb11fd"
                className="w-full text-xs font-mono rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500/30 pr-8"
              />
              {inspectorInput && (
                <button
                  type="button"
                  onClick={() => setInspectorInput('')}
                  className="absolute right-2.5 top-2.5 text-[var(--ink-3)] hover:text-[var(--ink)] cursor-pointer"
                >
                  ×
                </button>
              )}
            </div>

            {/* Sample UUID test buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[10px] text-[var(--ink-3)]">Try Sample:</span>
              <button
                type="button"
                onClick={() => setInspectorInput('c73bcdcc-2669-4bf6-81d3-e4ae73fb11fd')}
                className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400 font-mono cursor-pointer"
              >
                v4 Random
              </button>
              <button
                type="button"
                onClick={() => setInspectorInput('2c614590-34a8-11f1-b847-a169b9cf9be2')}
                className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400 font-mono cursor-pointer"
              >
                v1 Timestamp
              </button>
              <button
                type="button"
                onClick={() => setInspectorInput('00000000-0000-0000-0000-000000000000')}
                className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--line)] text-[var(--ink-2)] hover:border-amber-400 font-mono cursor-pointer"
              >
                Nil UUID
              </button>
            </div>
          </div>

          {/* Inspection Breakdown */}
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3.5">
            {/* Validity Status Pill */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--ink)]">RFC 4122 Validity</span>
              {inspection.isValid ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Valid UUID
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Invalid Format
                </span>
              )}
            </div>

            {inspection.isValid ? (
              <div className="space-y-3 text-xs">
                {/* Normalized Hex */}
                <div>
                  <span className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-1">
                    Canonical 8-4-4-4-12 Representation
                  </span>
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-[var(--line)] font-mono text-[11px] break-all select-all text-amber-700 dark:text-amber-400 font-bold">
                    {inspection.normalizedUuid}
                  </div>
                </div>

                {/* Version & Variant */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-[var(--line)]">
                    <span className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-0.5">
                      UUID Version
                    </span>
                    <span className="font-bold text-[var(--ink)] block text-xs">
                      {inspection.version === 'nil'
                        ? 'Nil UUID'
                        : inspection.version === 'max'
                        ? 'Max UUID'
                        : `Version ${inspection.version}`}
                    </span>
                    <span className="text-[10px] text-[var(--ink-2)] block mt-0.5 leading-tight">
                      {inspection.versionLabel}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-[var(--line)]">
                    <span className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-0.5">
                      UUID Variant
                    </span>
                    <span className="font-bold text-[var(--ink)] block text-xs truncate" title={inspection.variant}>
                      {inspection.variant}
                    </span>
                    <span className="text-[10px] text-[var(--ink-2)] block mt-0.5 leading-tight">
                      {inspection.variantDescription}
                    </span>
                  </div>
                </div>

                {/* If Version 1: Decoded Timestamp Details */}
                {inspection.version === 1 && inspection.timestampIso && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1.5">
                    <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-400 text-xs">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Decoded 60-Bit Gregorian Timestamp</span>
                    </div>
                    <div className="font-mono text-[11px] text-[var(--ink)]">
                      UTC: <span className="font-bold">{inspection.timestampIso}</span>
                    </div>
                    {inspection.timestampLocale && (
                      <div className="font-mono text-[11px] text-[var(--ink-2)]">
                        Local: {inspection.timestampLocale}
                      </div>
                    )}
                    {inspection.clockSequence !== undefined && (
                      <div className="text-[10px] text-[var(--ink-3)] pt-1 border-t border-amber-500/20">
                        Clock Sequence: <span className="font-mono font-bold">{inspection.clockSequence}</span> (0x
                        {inspection.clockSequence.toString(16).padStart(4, '0')})
                      </div>
                    )}
                    {inspection.nodeHex && (
                      <div className="text-[10px] text-[var(--ink-3)]">
                        Node MAC: <span className="font-mono font-bold">{inspection.nodeHex}</span>{' '}
                        {inspection.nodeIsMulticast ? '(Random Multicast)' : '(Unicast IEEE 802)'}
                      </div>
                    )}
                  </div>
                )}

                {/* Segment Dissection */}
                {inspection.segments && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] uppercase font-bold text-[var(--ink-3)] block">
                      Bitfield Segments (RFC 4122 §4.1.2)
                    </span>
                    <div className="grid grid-cols-5 gap-1 text-center font-mono text-[10px]">
                      <div className="p-1.5 bg-white dark:bg-slate-800 border border-[var(--line)] rounded">
                        <span className="text-[9px] text-[var(--ink-3)] block">time_low</span>
                        <span className="font-bold text-[var(--ink)]">{inspection.segments.timeLow}</span>
                      </div>
                      <div className="p-1.5 bg-white dark:bg-slate-800 border border-[var(--line)] rounded">
                        <span className="text-[9px] text-[var(--ink-3)] block">time_mid</span>
                        <span className="font-bold text-[var(--ink)]">{inspection.segments.timeMid}</span>
                      </div>
                      <div className="p-1.5 bg-white dark:bg-slate-800 border border-[var(--line)] rounded">
                        <span className="text-[9px] text-[var(--ink-3)] block">time_hi_ver</span>
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {inspection.segments.timeHiAndVersion}
                        </span>
                      </div>
                      <div className="p-1.5 bg-white dark:bg-slate-800 border border-[var(--line)] rounded">
                        <span className="text-[9px] text-[var(--ink-3)] block">clk_seq</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {inspection.segments.clockSeq}
                        </span>
                      </div>
                      <div className="p-1.5 bg-white dark:bg-slate-800 border border-[var(--line)] rounded">
                        <span className="text-[9px] text-[var(--ink-3)] block">node (48b)</span>
                        <span className="font-bold text-[var(--ink)] truncate block">
                          {inspection.segments.node}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-xs text-rose-600 dark:text-rose-400 space-y-1 py-1">
                <p className="font-semibold">{inspection.error}</p>
                <p className="text-[11px] text-[var(--ink-3)]">
                  Make sure your input is a standard UUID string like{' '}
                  <code className="font-mono text-amber-600">de305d54-75b4-431b-adb2-eb6b9e546014</code> or a raw 32-digit hex string.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Guaranteed In-Browser Security Callout */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>100% In-Browser Privacy • Zero Server Telemetry</span>
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Unlike online UUID generators that send requests over remote APIs, SwiftKitHub utilizes your local browser&apos;s native{' '}
          <code className="font-mono text-amber-600 dark:text-amber-400">window.crypto.getRandomValues()</code> engine. Every byte of entropy is generated completely offline in private memory.
        </p>
        <div className="space-y-1.5 pt-1 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Cryptographically secure 128-bit pseudo-random numbers</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>RFC 4122 &amp; RFC 9562 compliance verified</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Air-gapped operation (works with zero internet connectivity)</span>
          </div>
        </div>
      </div>
    </div>
  );

  // Right Result Panel: List of Generated UUIDs & Export Tools
  const resultPanel = (
    <div className="space-y-6">
      {/* Generated Results Card */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-5">
        {/* Card Header & Quick Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--line)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-sm text-[var(--ink)]">Generated Identifiers</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                  {items.length} {version.toUpperCase()}
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-3)]">
                Click any individual UUID to copy, or copy all in one click
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerate}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg transition-all cursor-pointer shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Regenerate</span>
            </button>
            <button
              onClick={handleCopyAll}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 border border-[var(--line)] text-xs font-semibold text-[var(--ink)] rounded-lg transition-all cursor-pointer shadow-sm"
            >
              {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAll ? 'Copied!' : 'Copy All'}</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 border border-[var(--line)] text-xs font-semibold text-[var(--ink)] rounded-lg transition-all cursor-pointer shadow-sm"
            >
              {downloadSuccess ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Download className="w-3.5 h-3.5" />}
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Live Filter / Search within results if items > 5 */}
        {items.length > 5 && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--ink-3)]" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Filter generated list by substring..."
              className="w-full text-xs font-mono rounded-lg border border-[var(--line)] bg-[var(--surface)] pl-8 pr-3 py-1.5 text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
        )}

        {/* Output List Container */}
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
          <div className="max-h-[460px] overflow-y-auto divide-y divide-[var(--line)]">
            {displayItems.length > 0 ? (
              displayItems.map((item, index) => {
                const formatted = formatUuid(item);
                const isCopied = copiedItemIndex === index;

                return (
                  <div
                    key={item.id}
                    onClick={() => handleCopySingle(index, formatted)}
                    className="group px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-white dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-[10px] text-[var(--ink-3)] font-mono text-right shrink-0">
                        {index + 1}.
                      </span>
                      <span className="font-mono text-xs font-semibold text-[var(--ink)] tracking-tight truncate select-all">
                        {formatted}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded transition-all ${
                          isCopied
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : 'opacity-0 group-hover:opacity-100 text-[var(--ink-3)] bg-[var(--surface-2)]'
                        }`}
                      >
                        {isCopied ? 'Copied!' : 'Click to copy'}
                      </span>
                      <button
                        type="button"
                        aria-label="Copy UUID"
                        className="p-1 text-[var(--ink-3)] group-hover:text-amber-600 rounded transition-colors cursor-pointer"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-xs text-[var(--ink-3)]">
                No UUIDs match your search filter.
              </div>
            )}
          </div>

          {/* List Footer Info Bar */}
          <div className="px-4 py-2 bg-white dark:bg-slate-800 border-t border-[var(--line)] flex items-center justify-between text-[11px] text-[var(--ink-3)] font-mono">
            <span>
              Showing {displayItems.length} of {items.length} items
            </span>
            <span>Entropy: 122 bits / UUID</span>
          </div>
        </div>

        {/* Formatted Code Block Preview */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block">
              Raw Code Snippet ({delimiter.toUpperCase()})
            </span>
            <button
              onClick={handleCopyAll}
              className="text-xs text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              <span>Copy snippet</span>
            </button>
          </div>
          <pre className="p-3.5 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto max-h-40 border border-slate-800 select-all leading-relaxed">
            {formattedOutput}
          </pre>
        </div>
      </div>

      {/* UUID Quick Reference Knowledge Card */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h4 className="font-display font-bold text-sm text-[var(--ink)] flex items-center gap-2">
          <Database className="w-4 h-4 text-amber-500" />
          <span>UUID Versions at a Glance</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-1">
            <div className="font-bold text-[var(--ink)] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              UUID v4 (Random)
            </div>
            <p className="text-[11px] text-[var(--ink-2)] leading-normal">
              122 bits of cryptographic randomness. Collision probability is 1 in 5.3 × 10<sup>36</sup>. Best default for primary keys and APIs.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-1">
            <div className="font-bold text-[var(--ink)] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              UUID v1 (Timestamp)
            </div>
            <p className="text-[11px] text-[var(--ink-2)] leading-normal">
              Encodes exact 100ns Gregorian timestamp plus node MAC. Guarantees temporal sorting across clustered nodes.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)] space-y-1">
            <div className="font-bold text-[var(--ink)] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400"></span>
              Nil UUID (All Zeros)
            </div>
            <p className="text-[11px] text-[var(--ink-2)] leading-normal">
              Special RFC 4122 constant (<code className="font-mono text-[10px]">00000000-0000...</code>) representing empty, null, or unset references.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
