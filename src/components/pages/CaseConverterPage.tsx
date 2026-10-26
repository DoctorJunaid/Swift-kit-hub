import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Type, Copy, Check, Trash2, ArrowRightLeft, ShieldCheck, Sparkles, FileText, Hash } from 'lucide-react';

interface CaseConverterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const SAMPLE_TEXT = "SwiftKitHub is a lightning fast collection of privacy-first developer and marketing tools.";

function toTitleCase(str: string): string {
  const minorWords = new Set(['and', 'as', 'at', 'but', 'by', 'en', 'for', 'if', 'in', 'of', 'on', 'or', 'the', 'to', 'via', 'vs']);
  return str.replace(/\w\S*/g, (txt, offset) => {
    const lower = txt.toLowerCase();
    if (offset !== 0 && minorWords.has(lower)) {
      return lower;
    }
    return txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase();
  });
}

function toSentenceCase(str: string): string {
  return str.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
}

function toCamelCase(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^[A-Z]/, (c) => c.toLowerCase());
}

function toPascalCase(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^[a-z]/, (c) => c.toUpperCase());
}

function toSnakeCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

function toKebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function toConstantCase(str: string): string {
  return toSnakeCase(str).toUpperCase();
}

function toDotCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1.$2')
    .replace(/[^a-zA-Z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .toLowerCase();
}

function toAlternatingCase(str: string): string {
  return str
    .split('')
    .map((c, i) => (i % 2 === 0 ? c.toLowerCase() : c.toUpperCase()))
    .join('');
}

export const CaseConverterPage: React.FC<CaseConverterPageProps> = ({ route }) => {
  const [inputText, setInputText] = useState<string>(SAMPLE_TEXT);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const stats = useMemo(() => {
    const trimmed = inputText.trim();
    const chars = inputText.length;
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const lines = inputText ? inputText.split(/\r\n|\r|\n/).length : 0;
    return { chars, words, lines };
  }, [inputText]);

  const convertedOutputs = useMemo(() => {
    if (!inputText) {
      return {
        upper: '',
        lower: '',
        title: '',
        sentence: '',
        camel: '',
        pascal: '',
        snake: '',
        kebab: '',
        constant: '',
        dot: '',
        alternating: '',
      };
    }
    return {
      upper: inputText.toUpperCase(),
      lower: inputText.toLowerCase(),
      title: toTitleCase(inputText),
      sentence: toSentenceCase(inputText),
      camel: toCamelCase(inputText),
      pascal: toPascalCase(inputText),
      snake: toSnakeCase(inputText),
      kebab: toKebabCase(inputText),
      constant: toConstantCase(inputText),
      dot: toDotCase(inputText),
      alternating: toAlternatingCase(inputText),
    };
  }, [inputText]);

  const copyToClipboard = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleApplyTransform = (text: string) => {
    setInputText(text);
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="Text & Typography"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Type className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white">{stats.words}</span>
              <span className="text-xs text-slate-400 font-mono">Words</span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <div className="hidden sm:flex items-baseline gap-1.5">
              <span className="text-sm font-semibold font-mono text-amber-400">{stats.chars}</span>
              <span className="text-xs text-slate-400">Characters</span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden md:block" />
            <div className="hidden md:flex items-baseline gap-1.5">
              <span className="text-sm font-semibold font-mono text-cyan-400">{stats.lines}</span>
              <span className="text-xs text-slate-400">Lines</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(inputText, 'main')}
              disabled={!inputText}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copiedKey === 'main' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'main' ? 'Copied' : 'Copy Input'}
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" /> Direct Mutate:
          </span>
          <button
            onClick={() => handleApplyTransform(convertedOutputs.upper)}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono"
          >
            UPPERCASE
          </button>
          <button
            onClick={() => handleApplyTransform(convertedOutputs.lower)}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono"
          >
            lowercase
          </button>
          <button
            onClick={() => handleApplyTransform(convertedOutputs.title)}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono"
          >
            Title Case
          </button>
          <button
            onClick={() => handleApplyTransform(convertedOutputs.sentence)}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono"
          >
            Sentence case
          </button>
          <button
            onClick={() => handleApplyTransform(convertedOutputs.camel)}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono"
          >
            camelCase
          </button>
          <button
            onClick={() => handleApplyTransform(convertedOutputs.kebab)}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono"
          >
            kebab-case
          </button>
        </div>
      }
      inputsPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" /> Source Text Input
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setInputText('')}
                className="text-xs text-slate-400 hover:text-rose-400 font-mono flex items-center gap-1 transition-colors"
                title="Clear text"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
          </div>

          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={10}
            placeholder="Type, paste, or compose your text here to transform cases instantly..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl p-4 text-white font-mono text-sm outline-none transition-colors resize-y leading-relaxed"
          />

          <div className="flex items-center justify-between text-xs font-mono text-slate-400 bg-slate-950/60 p-3 rounded-lg border border-slate-800/60">
            <span className="flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-amber-400" />
              <span>Characters: <strong className="text-white">{stats.chars}</strong></span>
              <span className="mx-1">•</span>
              <span>Words: <strong className="text-white">{stats.words}</strong></span>
              <span className="mx-1">•</span>
              <span>Lines: <strong className="text-white">{stats.lines}</strong></span>
            </span>
            <span className="text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% In-Memory
            </span>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Converted Formats Matrix
            </h2>
            <span className="text-xs text-slate-500 font-mono">Click to Copy</span>
          </div>

          <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
            {[
              { label: 'Title Case', key: 'title', val: convertedOutputs.title, desc: 'Headlines, book titles, emails' },
              { label: 'Sentence case', key: 'sentence', val: convertedOutputs.sentence, desc: 'Standard conversational English' },
              { label: 'UPPERCASE', key: 'upper', val: convertedOutputs.upper, desc: 'Acronyms, warnings, emphasis' },
              { label: 'lowercase', key: 'lower', val: convertedOutputs.lower, desc: 'URLs, tags, emails' },
              { label: 'camelCase', key: 'camel', val: convertedOutputs.camel, desc: 'JavaScript, TypeScript variables' },
              { label: 'PascalCase', key: 'pascal', val: convertedOutputs.pascal, desc: 'React components, C# classes' },
              { label: 'snake_case', key: 'snake', val: convertedOutputs.snake, desc: 'Python, database column names' },
              { label: 'kebab-case', key: 'kebab', val: convertedOutputs.kebab, desc: 'CSS classes, web URL slugs' },
              { label: 'CONSTANT_CASE', key: 'constant', val: convertedOutputs.constant, desc: 'Global constants, environment vars' },
              { label: 'dot.case', key: 'dot', val: convertedOutputs.dot, desc: 'Configuration keys, dot notations' },
              { label: 'aLtErNaTiNg cAsE', key: 'alternating', val: convertedOutputs.alternating, desc: 'Meme text, sarcasm styling' },
            ].map(({ label, key, val, desc }) => (
              <div
                key={key}
                className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-amber-400">{label}</span>
                    <span className="text-[10px] text-slate-500 hidden sm:inline">({desc})</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(val, key)}
                    className="p-1 px-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono text-[11px] flex items-center gap-1 transition-colors"
                  >
                    {copiedKey === key ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-slate-400" /> Copy
                      </>
                    )}
                  </button>
                </div>
                <div className="text-xs text-slate-200 font-mono break-all bg-slate-900/60 p-2 rounded border border-slate-800/40 select-all">
                  {val || <span className="text-slate-600 italic">Enter text above to preview</span>}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Zero server latency. Supports full multi-paragraph and Unicode strings.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="case-converter" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default CaseConverterPage;
