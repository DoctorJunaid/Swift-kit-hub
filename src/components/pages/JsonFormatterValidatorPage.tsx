import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const JSON_FORMATTER_TAKEAWAYS = [
  'RFC 8259 Standard Syntax Validation: Instant linting and error detection pinpointing exact line and character positions of syntax breaks.',
  'Configurable Code Indentation: Switch effortlessly between 2-space, 4-space, tab indentation, or compact single-line production minification.',
  'Air-Gapped Confidentiality: Sensitive API tokens, credentials, and production payloads are validated 100% offline without remote network calls.',
];
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  Code2,
  FileJson,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Download,
  Trash2,
  Sparkles,
  RefreshCw,
  ChevronRight,
  ChevronDown,
  Eye,
  FileText,
  ShieldCheck,
  Zap,
  ArrowRight,
  Search,
  Layers,
  Minimize2,
  Maximize2,
  Terminal,
  Info,
  HelpCircle,
  Upload,
  Filter,
  ListTree,
  Wrench,
  FileCheck2,
  SlidersHorizontal,
  FolderTree
} from 'lucide-react';

interface JsonFormatterValidatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

// Sample JSON collections
const SAMPLE_PRESETS: Record<string, { label: string; description: string; data: string }> = {
  ecommerce: {
    label: 'Shopify Product Schema',
    description: 'E-commerce product with SKU variants, pricing, inventory, and packaging metadata',
    data: JSON.stringify(
      {
        id: 84920491,
        title: 'Air-Gapped Titanium EDC Keyholder',
        handle: 'titanium-edc-keyholder',
        status: 'active',
        vendor: 'Apex Foundry',
        product_type: 'Hardware',
        created_at: '2026-03-15T09:20:00Z',
        tags: ['edc', 'titanium', 'accessories', 'featured'],
        price: 64.99,
        compare_at_price: 79.99,
        available_for_sale: true,
        inventory_quantity: 142,
        variants: [
          {
            id: 9283741,
            sku: 'TITAN-RAW-01',
            title: 'Raw Stonewashed',
            price: 64.99,
            weight_grams: 48,
            in_stock: true
          },
          {
            id: 9283742,
            sku: 'TITAN-BLK-02',
            title: 'DLC Matte Black',
            price: 74.99,
            weight_grams: 48,
            in_stock: true
          }
        ],
        shipping: {
          dimensions: { width: 8.5, height: 2.2, depth: 1.4, unit: 'cm' },
          domestic_free: true,
          tariff_code: '7326.90.8688'
        }
      },
      null,
      2
    )
  },
  stripe: {
    label: 'Stripe Payment Intent',
    description: 'Financial transaction payload with charges, status, and metadata',
    data: JSON.stringify(
      {
        id: 'pi_3MtwBwLkdIwHu7ix28a3tqPa',
        object: 'payment_intent',
        amount: 10999,
        amount_received: 10999,
        currency: 'usd',
        status: 'succeeded',
        client_secret: 'pi_3MtwBwLkdIwHu7ix28a3tqPa_secret_test',
        payment_method_types: ['card', 'link'],
        charges: {
          total_count: 1,
          data: [
            {
              id: 'ch_3MtwBwLkdIwHu7ix28a3tqPa',
              paid: true,
              refunded: false,
              receipt_url: 'https://pay.stripe.com/receipts/acct_123/ch_3Mtw/rcpt_xyz'
            }
          ]
        },
        metadata: {
          order_id: 'ORD-2026-8912',
          customer_tier: 'VIP',
          fulfillment_origin: 'US-WEST-1'
        }
      },
      null,
      2
    )
  },
  config: {
    label: 'Cloud Infrastructure Config',
    description: 'DevOps environment configuration with feature flags, limits, and cluster settings',
    data: JSON.stringify(
      {
        version: '2026.4.1',
        environment: 'production',
        cluster: {
          region: 'us-east-1',
          auto_scale: true,
          min_nodes: 3,
          max_nodes: 24,
          target_cpu_percent: 75
        },
        features: {
          enable_quantum_tls: true,
          edge_caching_ttl_sec: 86400,
          rate_limit_per_minute: 10000,
          experimental_brotli_level: 11
        },
        allowed_origins: [
          'https://swiftkithub.com',
          'https://api.swiftkithub.com',
          'https://cdn.swiftkithub.com'
        ]
      },
      null,
      2
    )
  },
  geojson: {
    label: 'GeoJSON Location Data',
    description: 'Geographic spatial points and properties standard format',
    data: JSON.stringify(
      {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [-122.4194, 37.7749]
            },
            properties: {
              name: 'San Francisco Edge Gateway',
              station_id: 'SFO-01',
              latency_p99_ms: 12.4,
              active: true
            }
          },
          {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [-74.006, 40.7128]
            },
            properties: {
              name: 'New York Metro Ingest Point',
              station_id: 'NYC-01',
              latency_p99_ms: 8.9,
              active: true
            }
          }
        ]
      },
      null,
      2
    )
  }
};

// Recursive helper to sort object keys alphabetically
function sortKeysRecursively(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortKeysRecursively);
  }
  if (value !== null && typeof value === 'object') {
    const sortedObj: Record<string, unknown> = {};
    const keys = Object.keys(value as Record<string, unknown>).sort((a, b) => a.localeCompare(b));
    for (const key of keys) {
      sortedObj[key] = sortKeysRecursively((value as Record<string, unknown>)[key]);
    }
    return sortedObj;
  }
  return value;
}

// Calculate JSON structural statistics
interface JsonStats {
  byteSize: number;
  charCount: number;
  minifiedBytes: number;
  minifiedCharCount: number;
  compressionSavingsPercent: number;
  keyCount: number;
  maxDepth: number;
  objectCount: number;
  arrayCount: number;
  primitiveCount: number;
}

function computeJsonStats(data: unknown, originalText: string): JsonStats {
  const encoder = new TextEncoder();
  const byteSize = encoder.encode(originalText).length;
  const charCount = originalText.length;

  let minifiedText = '';
  try {
    minifiedText = JSON.stringify(data);
  } catch {
    minifiedText = originalText;
  }
  const minifiedBytes = encoder.encode(minifiedText).length;
  const minifiedCharCount = minifiedText.length;
  const compressionSavingsPercent =
    byteSize > 0 && minifiedBytes < byteSize
      ? Number((((byteSize - minifiedBytes) / byteSize) * 100).toFixed(1))
      : 0;

  let keyCount = 0;
  let objectCount = 0;
  let arrayCount = 0;
  let primitiveCount = 0;
  let maxDepth = 0;

  function traverse(item: unknown, currentDepth: number) {
    if (currentDepth > maxDepth) {
      maxDepth = currentDepth;
    }

    if (Array.isArray(item)) {
      arrayCount++;
      for (const el of item) {
        traverse(el, currentDepth + 1);
      }
    } else if (item !== null && typeof item === 'object') {
      objectCount++;
      const keys = Object.keys(item as Record<string, unknown>);
      keyCount += keys.length;
      for (const k of keys) {
        traverse((item as Record<string, unknown>)[k], currentDepth + 1);
      }
    } else {
      primitiveCount++;
    }
  }

  traverse(data, 1);

  return {
    byteSize,
    charCount,
    minifiedBytes,
    minifiedCharCount,
    compressionSavingsPercent,
    keyCount,
    maxDepth,
    objectCount,
    arrayCount,
    primitiveCount
  };
}

// Parse error analysis details
interface DetailedJsonError {
  message: string;
  line: number;
  column: number;
  contextSnippet: {
    lines: Array<{ lineNum: number; content: string; isErrorLine: boolean }>;
    errorCol: number;
  };
  humanHint: string;
  possibleFix: 'trailing_comma' | 'single_quotes' | 'unquoted_key' | 'comments' | 'other';
}

function parseJsonWithDiagnostics(text: string): {
  isValid: boolean;
  parsed: unknown | null;
  error: DetailedJsonError | null;
} {
  if (!text.trim()) {
    return {
      isValid: false,
      parsed: null,
      error: {
        message: 'Empty JSON payload. Please enter or paste JSON to validate.',
        line: 1,
        column: 1,
        contextSnippet: {
          lines: [{ lineNum: 1, content: '(empty document)', isErrorLine: true }],
          errorCol: 1
        },
        humanHint: 'Type or paste valid JSON data into the editor to get started.',
        possibleFix: 'other'
      }
    };
  }

  try {
    const parsed = JSON.parse(text);
    return { isValid: true, parsed, error: null };
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const textLines = text.split('\n');

    let line = 1;
    let column = 1;

    // Pattern 1: position X (e.g. Chrome / V8 "in JSON at position 128")
    const posMatch = rawMsg.match(/position\s+(\d+)/i);
    if (posMatch) {
      const pos = parseInt(posMatch[1], 10);
      const safePos = Math.min(pos, text.length);
      const preText = text.slice(0, safePos);
      const splitLines = preText.split('\n');
      line = splitLines.length;
      column = splitLines[splitLines.length - 1].length + 1;
    } else {
      // Pattern 2: line X column Y (Firefox / Safari)
      const lineColMatch = rawMsg.match(/line\s+(\d+)\s+column\s+(\d+)/i);
      if (lineColMatch) {
        line = parseInt(lineColMatch[1], 10);
        column = parseInt(lineColMatch[2], 10);
      } else {
        // Pattern 3: at X:Y
        const atMatch = rawMsg.match(/at\s+(\d+):(\d+)/i);
        if (atMatch) {
          line = parseInt(atMatch[1], 10);
          column = parseInt(atMatch[2], 10);
        }
      }
    }

    // Bound check
    line = Math.max(1, Math.min(line, textLines.length));
    const targetLineContent = textLines[line - 1] ?? '';
    column = Math.max(1, Math.min(column, targetLineContent.length + 1));

    // Extract context lines (1 before, target, 1 after)
    const contextLines: Array<{ lineNum: number; content: string; isErrorLine: boolean }> = [];
    const startLineIdx = Math.max(0, line - 2);
    const endLineIdx = Math.min(textLines.length - 1, line);

    for (let i = startLineIdx; i <= endLineIdx; i++) {
      contextLines.push({
        lineNum: i + 1,
        content: textLines[i],
        isErrorLine: i + 1 === line
      });
    }

    // Determine smart human hint and fix type
    let humanHint = 'Check syntax around line ' + line + ', column ' + column + '.';
    let possibleFix: DetailedJsonError['possibleFix'] = 'other';

    // 1. Comments
    if (/\/\/|\/\*/.test(text)) {
      humanHint = 'RFC 8259 JSON does not permit comments (// or /* */). Remove comments or use the Auto-Fix tool.';
      possibleFix = 'comments';
    }
    // 2. Trailing comma
    else if (/,\s*[}\]]/.test(text)) {
      humanHint = 'Trailing comma detected immediately before a closing brace "}" or bracket "]". JSON prohibits trailing commas.';
      possibleFix = 'trailing_comma';
    }
    // 3. Single quotes
    else if (/'[^']*'\s*:|:\s*'[^']*'/.test(text) || (targetLineContent && targetLineContent.includes("'"))) {
      humanHint = 'Single quotes detected. JSON strictly requires double quotes (") for all keys and string values.';
      possibleFix = 'single_quotes';
    }
    // 4. Unquoted key
    else if (/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/.test(text)) {
      humanHint = 'Unquoted object property key detected. In valid JSON, all object keys must be enclosed in double quotes.';
      possibleFix = 'unquoted_key';
    } else if (rawMsg.toLowerCase().includes('end of json') || rawMsg.toLowerCase().includes('unexpected end')) {
      humanHint = 'Unexpected end of input. You may have forgotten to close an opened curly brace "}" or bracket "]".';
    }

    return {
      isValid: false,
      parsed: null,
      error: {
        message: rawMsg,
        line,
        column,
        contextSnippet: {
          lines: contextLines,
          errorCol: column
        },
        humanHint,
        possibleFix
      }
    };
  }
}

// Auto-repair function for common mistakes
function autoRepairJsonString(raw: string): string {
  let cleaned = raw;
  // 1. Strip single line comments
  cleaned = cleaned.replace(/\/\/.*$/gm, '');
  // 2. Strip multi-line comments
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');
  // 3. Fix unquoted keys: { name: "val" } -> { "name": "val" }
  cleaned = cleaned.replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":');
  // 4. Replace single quotes around keys/values with double quotes
  cleaned = cleaned.replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, '"$1"');
  // 5. Remove trailing commas before closing braces/brackets
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');
  return cleaned;
}

// Interactive JSON Tree View Item
interface TreeNodeProps {
  name?: string;
  value: unknown;
  path: string;
  depth: number;
  searchFilter: string;
  onCopyValue: (text: string) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({
  name,
  value,
  path,
  depth,
  searchFilter,
  onCopyValue
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(depth <= 2);
  const [copiedNode, setCopiedNode] = useState(false);

  const isArray = Array.isArray(value);
  const isObject = value !== null && typeof value === 'object' && !isArray;
  const isPrimitive = !isArray && !isObject;

  // Filter visibility check
  const matchesSearch = useMemo(() => {
    if (!searchFilter.trim()) return true;
    const term = searchFilter.toLowerCase();
    if (name && name.toLowerCase().includes(term)) return true;
    if (isPrimitive && String(value).toLowerCase().includes(term)) return true;
    return false;
  }, [name, value, isPrimitive, searchFilter]);

  const handleCopyNode = (e: React.MouseEvent) => {
    e.stopPropagation();
    const str = typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value);
    onCopyValue(str);
    setCopiedNode(true);
    setTimeout(() => setCopiedNode(false), 1500);
  };

  const renderPrimitiveBadge = (val: unknown) => {
    if (val === null) {
      return <span className="font-mono text-rose-500 font-bold">null</span>;
    }
    if (typeof val === 'boolean') {
      return <span className="font-mono text-purple-600 font-bold">{String(val)}</span>;
    }
    if (typeof val === 'number') {
      return <span className="font-mono text-amber-600 font-bold">{val}</span>;
    }
    if (typeof val === 'string') {
      return (
        <span className="font-mono text-emerald-700 break-all">
          &quot;{val}&quot;
        </span>
      );
    }
    return <span className="font-mono text-slate-600">{String(val)}</span>;
  };

  if (isPrimitive) {
    if (searchFilter && !matchesSearch) return null;

    return (
      <div className="flex items-center gap-2 py-0.5 px-1.5 rounded hover:bg-slate-100 group font-mono text-xs text-left transition-colors">
        <span className="w-4 shrink-0 text-slate-300">•</span>
        {name !== undefined && (
          <span className="font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
            &quot;{name}&quot;:
          </span>
        )}
        <div className="flex-1 min-w-0">{renderPrimitiveBadge(value)}</div>
        <button
          type="button"
          onClick={handleCopyNode}
          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-700 p-1 rounded transition-opacity cursor-pointer shrink-0"
          title="Copy node value"
        >
          {copiedNode ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
        </button>
      </div>
    );
  }

  // Complex Objects or Arrays
  const entries = isArray
    ? (value as unknown[]).map((item, idx) => ({ key: String(idx), val: item }))
    : Object.entries(value as Record<string, unknown>).map(([k, v]) => ({ key: k, val: v }));

  const itemCount = entries.length;

  return (
    <div className="py-0.5 text-left font-mono text-xs">
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-1.5 py-1 px-1.5 rounded hover:bg-slate-100 cursor-pointer select-none group transition-colors"
      >
        <button
          type="button"
          aria-label={isExpanded ? 'Collapse' : 'Expand'}
          className="w-4 h-4 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-transform cursor-pointer shrink-0"
        >
          {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </button>

        {name !== undefined && (
          <span className="font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
            &quot;{name}&quot;:
          </span>
        )}

        <span className="text-[11px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider bg-slate-200/80 text-slate-700">
          {isArray ? `Array [${itemCount}]` : `Object {${itemCount}}`}
        </span>

        {!isExpanded && (
          <span className="text-slate-400 text-[11px] italic truncate">
            {isArray ? '[...]' : '{...}'}
          </span>
        )}

        <div className="flex-1" />

        <button
          type="button"
          onClick={handleCopyNode}
          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-700 p-1 rounded transition-opacity cursor-pointer shrink-0"
          title="Copy subtree JSON"
        >
          {copiedNode ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
        </button>
      </div>

      {isExpanded && entries.length > 0 && (
        <div className="pl-4 ml-2 border-l border-slate-200/90 space-y-0.5 mt-0.5">
          {entries.map(({ key, val }) => (
            <TreeNode
              key={key}
              name={isArray ? undefined : key}
              value={val}
              path={`${path}.${key}`}
              depth={depth + 1}
              searchFilter={searchFilter}
              onCopyValue={onCopyValue}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const JsonFormatterValidatorPage: React.FC<JsonFormatterValidatorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  // Core Editor States
  const [rawInput, setRawInput] = useState<string>(SAMPLE_PRESETS.ecommerce.data);
  const [indentOption, setIndentOption] = useState<'2' | '4' | 'tab'>('2');
  const [sortKeys, setSortKeys] = useState<boolean>(false);
  const [outputViewMode, setOutputViewMode] = useState<'raw' | 'tree'>('raw');
  const [treeSearchQuery, setTreeSearchQuery] = useState<string>('');

  // Tab & Notification States
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<'inspector' | 'lint' | 'bandwidth'>('inspector');
  const [copiedOutput, setCopiedOutput] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // File upload ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Helper toast notification
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  }, []);

  // Validation & Parse Diagnostics
  const validationResult = useMemo(() => {
    return parseJsonWithDiagnostics(rawInput);
  }, [rawInput]);

  // Formatted Output computation
  const formattedOutput = useMemo(() => {
    if (!validationResult.isValid || validationResult.parsed === null) {
      return '';
    }
    const targetObj = sortKeys
      ? sortKeysRecursively(validationResult.parsed)
      : validationResult.parsed;
    const spaceVal = indentOption === 'tab' ? '\t' : indentOption === '4' ? 4 : 2;
    return JSON.stringify(targetObj, null, spaceVal);
  }, [validationResult, sortKeys, indentOption]);

  // Live Statistics computation
  const statistics = useMemo(() => {
    if (!validationResult.isValid || validationResult.parsed === null) {
      return null;
    }
    return computeJsonStats(validationResult.parsed, rawInput);
  }, [validationResult, rawInput]);

  // Handlers
  const handleFormat = useCallback(() => {
    if (!validationResult.isValid || validationResult.parsed === null) {
      showToast('Cannot format invalid JSON. Check syntax errors.');
      return;
    }
    const spaceVal = indentOption === 'tab' ? '\t' : indentOption === '4' ? 4 : 2;
    const targetObj = sortKeys
      ? sortKeysRecursively(validationResult.parsed)
      : validationResult.parsed;
    const formatted = JSON.stringify(targetObj, null, spaceVal);
    setRawInput(formatted);
    showToast('JSON beautified successfully.');
  }, [validationResult, indentOption, sortKeys, showToast]);

  const handleMinify = useCallback(() => {
    if (!validationResult.isValid || validationResult.parsed === null) {
      showToast('Cannot minify invalid JSON. Check syntax errors.');
      return;
    }
    const minified = JSON.stringify(validationResult.parsed);
    setRawInput(minified);
    showToast('JSON minified to single line.');
  }, [validationResult, showToast]);

  const handleSortToggle = useCallback(() => {
    const nextVal = !sortKeys;
    setSortKeys(nextVal);
    if (validationResult.isValid && validationResult.parsed !== null) {
      const spaceVal = indentOption === 'tab' ? '\t' : indentOption === '4' ? 4 : 2;
      const targetObj = nextVal
        ? sortKeysRecursively(validationResult.parsed)
        : validationResult.parsed;
      setRawInput(JSON.stringify(targetObj, null, spaceVal));
      showToast(nextVal ? 'Keys sorted alphabetically.' : 'Original key ordering restored.');
    }
  }, [sortKeys, validationResult, indentOption, showToast]);

  const handleAutoFix = useCallback(() => {
    const fixed = autoRepairJsonString(rawInput);
    setRawInput(fixed);
    try {
      JSON.parse(fixed);
      showToast('Common errors automatically corrected & validated!');
    } catch {
      showToast('Applied fixes. Please review remaining syntax anomalies.');
    }
  }, [rawInput, showToast]);

  const handleClear = useCallback(() => {
    setRawInput('');
    showToast('Editor cleared.');
  }, [showToast]);

  const handleReset = useCallback(() => {
    setRawInput(SAMPLE_PRESETS.ecommerce.data);
    setIndentOption('2');
    setSortKeys(false);
    setOutputViewMode('raw');
    setTreeSearchQuery('');
    showToast('Reset to default Shopify schema preset.');
  }, [showToast]);

  const handleCopyFormatted = useCallback(() => {
    const textToCopy = formattedOutput || rawInput;
    if (!textToCopy) return;
    navigator.clipboard?.writeText(textToCopy);
    setCopiedOutput(true);
    showToast('JSON copied to clipboard!');
    setTimeout(() => setCopiedOutput(false), 2000);
  }, [formattedOutput, rawInput, showToast]);

  const handleCopyLink = useCallback(() => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    showToast('Scenario URL copied!');
    setTimeout(() => setCopiedLink(false), 2000);
  }, [showToast]);

  const handleDownload = useCallback(() => {
    const textToDownload = formattedOutput || rawInput;
    if (!textToDownload) return;
    const blob = new Blob([textToDownload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `formatted-data-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Download initiated: formatted-data.json');
  }, [formattedOutput, rawInput, showToast]);

  const handleFileUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result;
        if (typeof text === 'string') {
          setRawInput(text);
          showToast(`Loaded ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
        }
      };
      reader.readAsText(file);
      // Reset input so same file can be loaded again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [showToast]
  );

  // Tab key interception for comfortable code editing in textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const spaceInsert = indentOption === 'tab' ? '\t' : indentOption === '4' ? '    ' : '  ';
      const updated = rawInput.substring(0, start) + spaceInsert + rawInput.substring(end);
      setRawInput(updated);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + spaceInsert.length;
        }
      });
    }
  };

  // Preset Row: Quick Sample Selector & Privacy Badge
  const presetRow = (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full pb-2">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
        <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider shrink-0 flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 text-amber-500" />
          Samples:
        </span>
        {Object.entries(SAMPLE_PRESETS).map(([key, preset]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setRawInput(preset.data);
              showToast(`Loaded: ${preset.label}`);
            }}
            className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium border border-[var(--line)] bg-white hover:bg-slate-50 hover:border-slate-400 text-[var(--ink)] whitespace-nowrap transition-all cursor-pointer shadow-sm active:scale-95"
            title={preset.description}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium shrink-0 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span className="text-emerald-800 text-[11px] font-bold">100% In-Browser Privacy • Zero Cloud Logs</span>
      </div>
    </div>
  );

  // Left Column: Inputs Panel
  const inputsPanel = (
    <div className="flex flex-col gap-4 h-full">
      {/* Main Textarea Card */}
      <div className="rounded-[24px] bg-white border border-[var(--line)] shadow-card p-5 sm:p-6 flex flex-col flex-1">
        {/* Card Header & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-[var(--line)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#111113] text-[#FFC21A] flex items-center justify-center shrink-0">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)] leading-none">JSON Input &amp; Editor</h2>
              <span className="text-[11px] text-[var(--ink-3)] font-mono">
                {rawInput.split('\n').length} lines • {rawInput.length} chars
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".json,.txt,application/json,text/plain"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line)] bg-white hover:bg-slate-50 text-[var(--ink-2)] text-xs font-semibold cursor-pointer transition-colors"
              title="Upload .json or .txt file"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Upload</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line)] bg-white hover:bg-rose-50 hover:text-rose-600 text-[var(--ink-2)] text-xs font-semibold cursor-pointer transition-colors"
              title="Clear input"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          </div>
        </div>

        {/* Validation Status Indicator */}
        <div className="pt-3 pb-2">
          {validationResult.isValid ? (
            <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 text-xs">
              <div className="flex items-center gap-2 font-bold font-mono">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Valid RFC 8259 JSON</span>
              </div>
              <span className="text-[11px] font-mono text-emerald-700 bg-white/70 px-2 py-0.5 rounded-md font-semibold">
                Depth {statistics?.maxDepth || 1} • {statistics?.keyCount || 0} Keys
              </span>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-900 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold font-mono text-rose-700">
                      Syntax Error at Line {validationResult.error?.line}, Col {validationResult.error?.column}
                    </span>
                    <button
                      type="button"
                      onClick={handleAutoFix}
                      className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-[11px] rounded-md transition-all cursor-pointer shrink-0 inline-flex items-center gap-1"
                    >
                      <Wrench className="w-3 h-3" />
                      <span>Auto-Fix</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-rose-800 font-mono leading-relaxed">
                    {validationResult.error?.humanHint}
                  </p>
                </div>
              </div>

              {/* Error Context Code Snippet */}
              {validationResult.error?.contextSnippet && (
                <div className="p-3 bg-slate-900 rounded-xl text-slate-100 font-mono text-xs overflow-x-auto shadow-inner">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider mb-1 font-bold">
                    Syntax Error Location Context:
                  </div>
                  {validationResult.error.contextSnippet.lines.map((ln) => (
                    <div key={ln.lineNum} className="flex items-baseline">
                      <span className={`w-10 select-none shrink-0 ${ln.isErrorLine ? 'text-rose-400 font-bold' : 'text-slate-500'}`}>
                        {ln.lineNum} |
                      </span>
                      <span className={ln.isErrorLine ? 'text-rose-300 font-semibold' : 'text-slate-300'}>
                        {ln.content || ' '}
                      </span>
                    </div>
                  ))}
                  {/* Caret pointer for column */}
                  <div className="flex items-baseline select-none">
                    <span className="w-10 shrink-0 text-transparent">00 |</span>
                    <span className="text-amber-400 font-bold">
                      {' '.repeat(Math.max(0, (validationResult.error.column || 1) - 1))}^
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Textarea Editor */}
        <div className="relative flex-1 min-h-[360px] sm:min-h-[420px] flex flex-col mt-2">
          <textarea
            ref={textareaRef}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste your JSON payload or type here..."
            spellCheck={false}
            className="w-full flex-1 p-3.5 rounded-2xl bg-[var(--surface-2)] text-[var(--ink)] font-mono text-xs sm:text-[13px] leading-relaxed border border-[var(--line)] focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-y transition-all"
          />
        </div>

        {/* Formatting Toolbar */}
        <div className="pt-4 mt-2 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
              Indent:
            </span>
            <div className="inline-flex rounded-lg border border-[var(--line)] bg-[var(--surface-2)] p-0.5 text-xs font-mono">
              <button
                type="button"
                onClick={() => setIndentOption('2')}
                className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                  indentOption === '2' ? 'bg-white font-bold text-[var(--ink)] shadow-sm' : 'text-[var(--ink-2)]'
                }`}
              >
                2 Spaces
              </button>
              <button
                type="button"
                onClick={() => setIndentOption('4')}
                className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                  indentOption === '4' ? 'bg-white font-bold text-[var(--ink)] shadow-sm' : 'text-[var(--ink-2)]'
                }`}
              >
                4 Spaces
              </button>
              <button
                type="button"
                onClick={() => setIndentOption('tab')}
                className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                  indentOption === 'tab' ? 'bg-white font-bold text-[var(--ink)] shadow-sm' : 'text-[var(--ink-2)]'
                }`}
              >
                Tabs
              </button>
            </div>

            <button
              type="button"
              onClick={handleSortToggle}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                sortKeys
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-900 font-bold'
                  : 'bg-white border-[var(--line)] text-[var(--ink-2)] hover:bg-slate-50'
              }`}
              title="Alphabetize all object keys recursively"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600" />
              <span>Sort Keys (A-Z)</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleMinify}
              disabled={!validationResult.isValid}
              className="px-3 py-1.5 rounded-lg border border-[var(--line)] bg-white hover:bg-slate-50 active:scale-95 text-[var(--ink)] font-semibold text-xs transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1"
              title="Strip spaces and tabs to single line"
            >
              <Minimize2 className="w-3.5 h-3.5 text-slate-600" />
              <span>Minify</span>
            </button>

            <button
              type="button"
              onClick={handleFormat}
              disabled={!validationResult.isValid}
              className="px-4 py-1.5 rounded-lg bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 shadow-sm"
              title="Beautify and format JSON"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Beautify</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Right Column: Results & Interactive Tree Panel
  const resultPanel = (
    <div className="flex flex-col gap-4 h-full">
      {/* Metrics Banner */}
      {statistics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3.5 rounded-2xl bg-white border border-[var(--line)] shadow-sm">
            <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block">
              Raw Size
            </span>
            <div className="text-base font-extrabold text-[var(--ink)] font-mono mt-0.5">
              {(statistics.byteSize / 1024).toFixed(2)} KB
            </div>
            <span className="text-[10px] text-[var(--ink-3)] font-mono">
              {statistics.charCount.toLocaleString()} chars
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-[var(--line)] shadow-sm">
            <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block">
              Minified Size
            </span>
            <div className="text-base font-extrabold text-[var(--ink)] font-mono mt-0.5">
              {(statistics.minifiedBytes / 1024).toFixed(2)} KB
            </div>
            <span className="text-[10px] text-emerald-700 font-bold font-mono">
              -{statistics.compressionSavingsPercent}% savings
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-[var(--line)] shadow-sm">
            <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block">
              Structure
            </span>
            <div className="text-base font-extrabold text-[var(--ink)] font-mono mt-0.5">
              {statistics.keyCount} Keys
            </div>
            <span className="text-[10px] text-[var(--ink-3)] font-mono">
              Max Depth: {statistics.maxDepth}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-[var(--line)] shadow-sm">
            <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block">
              Nodes
            </span>
            <div className="text-base font-extrabold text-[var(--ink)] font-mono mt-0.5">
              {statistics.objectCount + statistics.arrayCount}
            </div>
            <span className="text-[10px] text-[var(--ink-3)] font-mono">
              {statistics.objectCount} obj • {statistics.arrayCount} arr
            </span>
          </div>
        </div>
      )}

      {/* Main Output & Viewer Card */}
      <div className="rounded-[24px] bg-white border border-[var(--line)] shadow-card p-5 sm:p-6 flex flex-col flex-1">
        {/* Output Header with Raw vs Tree view toggles and actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--line)]">
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-1 text-xs font-mono font-bold">
              <button
                type="button"
                onClick={() => setOutputViewMode('raw')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  outputViewMode === 'raw'
                    ? 'bg-[#111113] text-[#FFC21A] shadow-sm'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Formatted Code</span>
              </button>

              <button
                type="button"
                onClick={() => setOutputViewMode('tree')}
                disabled={!validationResult.isValid}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  outputViewMode === 'tree'
                    ? 'bg-[#111113] text-[#FFC21A] shadow-sm'
                    : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                }`}
              >
                <FolderTree className="w-3.5 h-3.5" />
                <span>Interactive Tree</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyFormatted}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--line)] bg-white hover:bg-slate-50 text-[var(--ink)] text-xs font-semibold cursor-pointer transition-colors shadow-sm"
              title="Copy formatted JSON to clipboard"
            >
              {copiedOutput ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-600" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 text-xs font-bold cursor-pointer transition-all shadow-sm"
              title="Download as .json file"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .json</span>
            </button>
          </div>
        </div>

        {/* Output Content Area */}
        <div className="flex-1 mt-4 flex flex-col min-h-[380px] sm:min-h-[460px]">
          {validationResult.isValid && validationResult.parsed !== null ? (
            outputViewMode === 'raw' ? (
              <div className="relative flex-1 flex flex-col rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 overflow-hidden shadow-inner">
                <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900/80 text-[11px] font-mono text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
                    <span className="ml-2 font-semibold text-slate-300">payload.json</span>
                  </div>
                  <span>{indentOption === 'tab' ? 'Tab Indented' : `${indentOption} Space Indented`}</span>
                </div>

                <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed selection:bg-amber-500/30">
                  <pre className="text-emerald-400 font-mono whitespace-pre text-left">
                    {formattedOutput}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col rounded-2xl bg-[var(--surface-2)] border border-[var(--line)] overflow-hidden p-4">
                {/* Tree Filter Search Input */}
                <div className="relative mb-3">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={treeSearchQuery}
                    onChange={(e) => setTreeSearchQuery(e.target.value)}
                    placeholder="Filter keys or values in tree..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-[var(--line)] text-xs font-mono focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  {treeSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setTreeSearchQuery('')}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 text-xs cursor-pointer font-bold"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* Tree Explorer Container */}
                <div className="flex-1 overflow-auto pr-1">
                  <TreeNode
                    value={
                      sortKeys
                        ? sortKeysRecursively(validationResult.parsed)
                        : validationResult.parsed
                    }
                    path="root"
                    depth={1}
                    searchFilter={treeSearchQuery}
                    onCopyValue={(t) => {
                      navigator.clipboard?.writeText(t);
                      showToast('Node copied to clipboard.');
                    }}
                  />
                </div>
              </div>
            )
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 rounded-2xl bg-[var(--surface-2)] border border-dashed border-[var(--line)] text-center text-slate-500">
              <FileJson className="w-12 h-12 text-slate-300 mb-3" />
              <h3 className="font-bold text-sm text-slate-700 mb-1">
                Awaiting Valid JSON Payload
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mb-4">
                Fix the syntax highlight errors on the left panel or choose one of our verified e-commerce schema samples above.
              </p>
              <button
                type="button"
                onClick={() => {
                  setRawInput(SAMPLE_PRESETS.ecommerce.data);
                  showToast('Loaded Shopify Product Schema sample.');
                }}
                className="px-3.5 py-1.5 rounded-lg bg-white border border-[var(--line)] hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] shadow-sm cursor-pointer"
              >
                Load Sample JSON
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Analysis Tabs: Deep Dive into JSON Structure & Rules
  const analysisTabs = (
    <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-5 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--line)]">
        <div>
          <h3 className="text-base font-bold text-[var(--ink)]">Payload Inspection &amp; RFC 8259 Compliance</h3>
          <p className="text-xs text-[var(--ink-2)]">Deep-dive structural audit, transport bandwidth impact, and standard JSON linting.</p>
        </div>

        <div className="inline-flex rounded-xl bg-[var(--surface-2)] p-1 border border-[var(--line)] text-xs font-mono font-bold">
          <button
            type="button"
            onClick={() => setActiveAnalysisTab('inspector')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeAnalysisTab === 'inspector'
                ? 'bg-[#111113] text-[#FFC21A]'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Structure &amp; Types
          </button>
          <button
            type="button"
            onClick={() => setActiveAnalysisTab('lint')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeAnalysisTab === 'lint'
                ? 'bg-[#111113] text-[#FFC21A]'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Lint Rules (RFC 8259)
          </button>
          <button
            type="button"
            onClick={() => setActiveAnalysisTab('bandwidth')}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeAnalysisTab === 'bandwidth'
                ? 'bg-[#111113] text-[#FFC21A]'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            Network Bandwidth
          </button>
        </div>
      </div>

      {activeAnalysisTab === 'inspector' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block mb-1">
                Root Type
              </span>
              <div className="font-mono text-sm font-bold text-[var(--ink)]">
                {Array.isArray(validationResult.parsed)
                  ? 'Array [] (Collection)'
                  : validationResult.parsed !== null && typeof validationResult.parsed === 'object'
                  ? 'Object {} (Key-Value Entity)'
                  : validationResult.isValid
                  ? typeof validationResult.parsed
                  : 'Invalid / Incomplete'}
              </div>
              <p className="text-[11px] text-[var(--ink-2)] mt-1">
                Top-level container specification.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block mb-1">
                Nesting Depth
              </span>
              <div className="font-mono text-sm font-bold text-[var(--ink)]">
                {statistics ? `${statistics.maxDepth} Levels Deep` : 'N/A'}
              </div>
              <p className="text-[11px] text-[var(--ink-2)] mt-1">
                {statistics && statistics.maxDepth > 6
                  ? 'High nesting: consider flattening to prevent stack overflow in deep parsers.'
                  : 'Healthy nesting hierarchy for production REST APIs.'}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider block mb-1">
                Total Primitive Leaves
              </span>
              <div className="font-mono text-sm font-bold text-[var(--ink)]">
                {statistics ? `${statistics.primitiveCount} values` : 'N/A'}
              </div>
              <p className="text-[11px] text-[var(--ink-2)] mt-1">
                Leaf nodes containing strings, numbers, booleans, and nulls.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--line)]">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-[var(--surface-2)] border-b border-[var(--line)] text-[var(--ink-2)] font-bold">
                <tr>
                  <th className="p-3">Data Metric</th>
                  <th className="p-3">Current Value</th>
                  <th className="p-3">Optimal API Recommendation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                <tr>
                  <td className="p-3 font-semibold text-[var(--ink)]">Total Property Keys</td>
                  <td className="p-3 font-bold text-amber-600">{statistics?.keyCount ?? 0}</td>
                  <td className="p-3 text-[var(--ink-2)]">Index keys with short descriptive camelCase or snake_case</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-[var(--ink)]">Nested Objects</td>
                  <td className="p-3 font-bold text-slate-800">{statistics?.objectCount ?? 0}</td>
                  <td className="p-3 text-[var(--ink-2)]">Normalize relational entities when count exceeds 25</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-[var(--ink)]">Array Collections</td>
                  <td className="p-3 font-bold text-blue-600">{statistics?.arrayCount ?? 0}</td>
                  <td className="p-3 text-[var(--ink-2)]">Paginate API collections returning &gt;100 items</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-[var(--ink)]">UTF-8 Payload Footprint</td>
                  <td className="p-3 font-bold text-emerald-700">
                    {statistics ? `${statistics.byteSize} bytes` : '0 bytes'}
                  </td>
                  <td className="p-3 text-[var(--ink-2)]">Target &lt;50 KB per uncached mobile network request</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeAnalysisTab === 'lint' && (
        <div className="space-y-3 font-mono text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[var(--ink)]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Strict Double Quotes (RFC 8259 §7)</span>
              </div>
              <p className="text-[var(--ink-2)] text-[11px] leading-relaxed">
                Single quotes (&apos;) are prohibited in JSON. Both keys and string values must strictly use double quotation marks (&quot;).
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[var(--ink)]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Zero Trailing Commas (RFC 8259 §4)</span>
              </div>
              <p className="text-[var(--ink-2)] text-[11px] leading-relaxed">
                Trailing commas after final array items or object properties cause immediate parse crashes in standard JSON parsers.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[var(--ink)]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Comments Strictly Banned</span>
              </div>
              <p className="text-[var(--ink-2)] text-[11px] leading-relaxed">
                Unlike JavaScript or JSON5, canonical JSON does not permit // or /* */ comments. Use dedicated metadata keys instead.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)] space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[var(--ink)]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Valid Numeric Representations</span>
              </div>
              <p className="text-[var(--ink-2)] text-[11px] leading-relaxed">
                Leading zeros (e.g. 05), hexadecimal (0x1F), NaN, and Infinity are invalid in JSON. Numbers must be base-10 decimals.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeAnalysisTab === 'bandwidth' && (
        <div className="space-y-4">
          <p className="text-xs text-[var(--ink-2)]">
            Theoretical mobile transfer speeds for this exact JSON payload across global connection tiers:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="font-bold text-[var(--ink)] block mb-1">Slow 3G (400 Kbps)</span>
              <div className="text-base font-extrabold text-amber-600">
                {statistics
                  ? `${((statistics.minifiedBytes * 8) / (400 * 1024) * 1000).toFixed(1)} ms`
                  : 'N/A'}
              </div>
              <span className="text-[10px] text-[var(--ink-3)]">Minified single-packet delivery</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="font-bold text-[var(--ink)] block mb-1">Standard 4G LTE (25 Mbps)</span>
              <div className="text-base font-extrabold text-emerald-700">
                {statistics
                  ? `${Math.max(0.2, (statistics.minifiedBytes * 8) / (25 * 1024 * 1024) * 1000).toFixed(2)} ms`
                  : 'N/A'}
              </div>
              <span className="text-[10px] text-[var(--ink-3)]">Sub-millisecond transfer</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--line)]">
              <span className="font-bold text-[var(--ink)] block mb-1">Brotli 11 Compression</span>
              <div className="text-base font-extrabold text-blue-600">
                {statistics
                  ? `~${Math.round(statistics.minifiedBytes * 0.35)} bytes`
                  : 'N/A'}
              </div>
              <span className="text-[10px] text-[var(--ink-3)]">Approx. 65% HTTP GZIP/Brotli ratio</span>
            </div>
          </div>
        </div>
      )}

      {/* Security & In-Browser Guarantee */}
      <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-900 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold block">100% In-Browser Privacy &amp; Air-Gapped Security</span>
          <p className="text-[11px] text-emerald-800 leading-relaxed mt-0.5">
            Your JSON payloads, API secrets, customer records, and credentials never leave your browser. SwiftKitHub performs all formatting, key sorting, and validation inside your client-side JavaScript engine. Zero network requests, zero telemetry, zero server-side logging.
          </p>
        </div>
      </div>
    </div>
  );

  // Sticky Mobile HUD
  const stickyHud = (
    <div
      className={`lg:hidden fixed z-40 left-0 right-0 p-3 bg-white/95 backdrop-blur-md border-b border-[var(--line)] shadow-md transition-all duration-300 ${
        isHeaderHidden ? 'top-0' : 'top-14'
      }`}
    >
      <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          {validationResult.isValid ? (
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 font-bold font-mono text-[11px] inline-flex items-center gap-1 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Valid JSON
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-700 font-bold font-mono text-[11px] inline-flex items-center gap-1 shrink-0">
              <AlertCircle className="w-3.5 h-3.5" />
              Syntax Error
            </span>
          )}

          {statistics && (
            <span className="text-[11px] font-mono text-[var(--ink-2)] truncate">
              {(statistics.byteSize / 1024).toFixed(1)} KB ({statistics.compressionSavingsPercent}% save)
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleFormat}
            disabled={!validationResult.isValid}
            className="px-2.5 py-1 rounded-md bg-[#FFC21A] text-slate-950 font-bold text-xs cursor-pointer disabled:opacity-40"
          >
            Format
          </button>
          <button
            type="button"
            onClick={handleCopyFormatted}
            className="p-1 rounded-md border border-[var(--line)] text-slate-700 hover:bg-slate-100 cursor-pointer"
            title="Copy JSON"
          >
            {copiedOutput ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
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
          title="The 2026 Developer Guide to JSON Formatting, Validation, and Tree Parsing"
          takeaways={JSON_FORMATTER_TAKEAWAYS}
        >
          <div className="space-y-4 text-xs sm:text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <p>
              JavaScript Object Notation (JSON) is the universal lingua franca of modern web architecture, powering RESTful APIs, GraphQL payloads, serverless event queues, and state serialization. Standardized under <strong>RFC 8259</strong> and <strong>ECMA-404</strong>, JSON provides a lightweight, text-based interchangeable data format that remains language-independent while maintaining strict syntax rules.
            </p>

            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">Why JSON Validation Fails in Production</h4>
            <p>
              Unlike relaxed JavaScript syntax or human-friendly formats like YAML and JSON5, standard JSON parsers like <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-amber-700">JSON.parse()</code> crash immediately upon encountering minor deviations:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs">
              <li><strong>Trailing Commas:</strong> Adding a comma after the final item in an array or object (<code className="font-mono">[1, 2, 3,]</code>) is illegal.</li>
              <li><strong>Quotation Standards:</strong> JSON requires double quotation marks (<code className="font-mono">&quot;key&quot;</code>). Single quotes (<code className="font-mono">&apos;key&apos;</code>) are rejected.</li>
              <li><strong>Unquoted Keys:</strong> Keys must be enclosed in quotes, preventing syntax like <code className="font-mono">&#123; user: true &#125;</code>.</li>
              <li><strong>Comments:</strong> Comments (<code className="font-mono">//</code> or <code className="font-mono">/* */</code>) are intentionally excluded from the standard to eliminate parsing ambiguity.</li>
            </ul>

            <h4 className="font-bold text-[var(--ink)] text-sm pt-2">Payload Optimization: Minification vs. Pretty-Print</h4>
            <p>
              While multi-space indentation improves human readability during development, minification strips all unnecessary whitespace and carriage returns, shrinking network transfer size by 20% to 50% prior to GZIP or Brotli compression.
            </p>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
export default JsonFormatterValidatorPage;
