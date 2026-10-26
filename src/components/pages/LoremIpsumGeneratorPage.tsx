import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  FileText,
  Copy,
  Check,
  RefreshCw,
  Sliders,
  Code,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Layers
} from 'lucide-react';

interface LoremIpsumGeneratorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi',
  'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit',
  'voluptate', 'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt',
  'mollit', 'anim', 'id', 'est', 'laborum', 'perspiciatis', 'unde', 'omnis', 'iste', 'natus',
  'error', 'voluptatem', 'accusantium', 'doloremque', 'laudantium', 'totam', 'rem', 'aperiam',
  'eaque', 'ipsa', 'quae', 'ab', 'illo', 'inventore', 'veritatis', 'quasi', 'architecto',
  'beatae', 'vitae', 'dicta', 'sunt', 'explicabo', 'nemo', 'ipsam', 'voluptatem', 'quia',
  'voluptas', 'aspernatur', 'aut', 'odit', 'fugit'
];

export const LoremIpsumGeneratorPage: React.FC<LoremIpsumGeneratorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  const [count, setCount] = useState<number>(3);
  const [unit, setUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [startWithLorem, setStartWithLorem] = useState<boolean>(true);
  const [asHtml, setAsHtml] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const generatedText = useMemo(() => {
    const getRandomWord = () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];

    const generateSentence = (minWords = 8, maxWords = 16) => {
      const len = Math.floor(Math.random() * (maxWords - minWords + 1)) + minWords;
      const words: string[] = [];
      for (let i = 0; i < len; i++) {
        words.push(getRandomWord());
      }
      const sentence = words.join(' ');
      return sentence.charAt(0).toUpperCase() + sentence.slice(1) + '.';
    };

    const generateParagraph = (minSentences = 3, maxSentences = 6) => {
      const len = Math.floor(Math.random() * (maxSentences - minSentences + 1)) + minSentences;
      const sentences: string[] = [];
      for (let i = 0; i < len; i++) {
        sentences.push(generateSentence());
      }
      return sentences.join(' ');
    };

    if (unit === 'words') {
      const words: string[] = [];
      for (let i = 0; i < count; i++) {
        words.push(getRandomWord());
      }
      if (startWithLorem && words.length >= 2) {
        words[0] = 'lorem';
        words[1] = 'ipsum';
      }
      return words.join(' ');
    }

    if (unit === 'sentences') {
      const sentences: string[] = [];
      for (let i = 0; i < count; i++) {
        sentences.push(generateSentence());
      }
      if (startWithLorem && sentences.length > 0) {
        sentences[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
      }
      return asHtml ? sentences.map((s) => `<p>${s}</p>`).join('\n') : sentences.join(' ');
    }

    // Paragraphs
    const paragraphs: string[] = [];
    for (let i = 0; i < count; i++) {
      paragraphs.push(generateParagraph());
    }
    if (startWithLorem && paragraphs.length > 0) {
      paragraphs[0] =
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ' +
        paragraphs[0];
    }

    if (asHtml) {
      return paragraphs.map((p) => `<p>\n  ${p}\n</p>`).join('\n\n');
    }

    return paragraphs.join('\n\n');
  }, [count, unit, startWithLorem, asHtml, refreshKey]);

  const wordCount = useMemo(() => {
    return generatedText.trim().split(/\s+/).filter(Boolean).length;
  }, [generatedText]);

  const charCount = generatedText.length;

  const handleCopy = () => {
    navigator.clipboard?.writeText(generatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Sticky HUD
  const stickyHud = (
    <div
      className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
        isHeaderHidden ? '-translate-y-full' : 'translate-y-0'
      } bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[var(--line)] shadow-sm`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {count} {unit} • {wordCount} Words ({charCount} Characters)
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              Cicero Latin Corpus • 100% In-Browser Memory
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="h-8 px-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy Text</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Left Inputs Panel
  const inputsPanel = (
    <div className="space-y-6">
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-5">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-500" />
          Generation Settings
        </h2>

        {/* Unit Selector */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[var(--ink)]">Generation Unit</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'paragraphs', label: 'Paragraphs' },
              { id: 'sentences', label: 'Sentences' },
              { id: 'words', label: 'Words' }
            ].map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setUnit(u.id as any)}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  unit === u.id
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quantity Slider */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[var(--ink)]">Quantity</label>
            <span className="font-mono text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded border border-amber-200">
              {count} {unit}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={unit === 'words' ? 250 : 20}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Toggles */}
        <div className="space-y-3 pt-2 border-t border-[var(--line)]">
          <label className="flex items-center gap-2.5 text-xs text-[var(--ink)] font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={startWithLorem}
              onChange={(e) => setStartWithLorem(e.target.checked)}
              className="w-4 h-4 rounded text-amber-500 accent-amber-500"
            />
            <span>Start with &quot;Lorem ipsum dolor sit amet...&quot;</span>
          </label>

          <label className="flex items-center gap-2.5 text-xs text-[var(--ink)] font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={asHtml}
              onChange={(e) => setAsHtml(e.target.checked)}
              className="w-4 h-4 rounded text-amber-500 accent-amber-500"
            />
            <span>Wrap in semantic HTML tags (&lt;p&gt;...&lt;/p&gt;)</span>
          </label>
        </div>
      </div>
    </div>
  );

  // Right Result Panel
  const resultPanel = (
    <div className="space-y-6">
      {/* 2 Metric Scorecards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Total Words
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--ink)] my-1">
            {wordCount}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">Latin tokens</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between">
          <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
            Characters
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--ink)] my-1">
            {charCount}
          </div>
          <div className="text-[10px] text-[var(--ink-3)]">With whitespace</div>
        </div>
      </div>

      {/* Generated Text Box */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-amber-500" />
            Generated Placeholder Text
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setRefreshKey((k) => k + 1)}
              className="text-xs text-amber-600 font-bold flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Regenerate</span>
            </button>
            <button
              onClick={handleCopy}
              className="h-7 px-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer shadow-sm"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <textarea
          readOnly
          rows={10}
          value={generatedText}
          className="w-full p-4 font-mono text-xs leading-relaxed rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none resize-y"
        />
      </div>

      {/* Privacy Guarantee */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Memory • Zero Network Requests
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Generated entirely on the fly in your local device memory using classical Cicero Latin vocabulary.
        </p>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={() => {
        setCount(3);
        setUnit('paragraphs');
      }}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Quick Presets:</span>
            {[
              { count: 1, unit: 'paragraphs', label: '1 Paragraph' },
              { count: 3, unit: 'paragraphs', label: '3 Paragraphs' },
              { count: 5, unit: 'paragraphs', label: '5 Paragraphs' },
              { count: 50, unit: 'words', label: '50 Words' }
            ].map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCount(p.count);
                  setUnit(p.unit as any);
                }}
                className="px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink-2)] font-medium transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Zero Server Requests • Instant In-Memory Generation</span>
          </div>
        </div>
      }
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};