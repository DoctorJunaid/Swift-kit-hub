import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  AlignLeft,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  BookOpen,
  Volume2,
  Gauge,
  TrendingUp,
  Share2,
  Trash2,
  ArrowUpDown,
  Search,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Clock
} from 'lucide-react';

interface WordCounterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const COMMON_STOP_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i',
  'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
  'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
  'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
  'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me'
]);

function countSyllablesInWord(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;

  let syllables = clean
    .replace(/(?:[^laeiouy]|ed|es|e)$/, '')
    .replace(/^y/, '')
    .match(/[aeiouy]{1,2}/g)?.length || 0;

  return Math.max(1, syllables);
}

export const WordCounterPage: React.FC<WordCounterPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  const [text, setText] = useState<string>(
    `SwiftKitHub is an air-gapped, zero-latency suite of digital marketing, e-commerce, and document tools. Designed for high performance, every tool runs 100% inside your browser's local memory heap without server tracking, cloud uploads, or paywalls. 

Whether you are calculating Return on Ad Spend (ROAS), optimizing product margins, compressing high-resolution photography, or signing commercial contracts, SwiftKitHub gives you immediate answers with institutional precision.`
  );

  const [filterStopWords, setFilterStopWords] = useState<boolean>(true);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  // Text Statistics Engine
  const stats = useMemo(() => {
    const raw = text;
    const trimmed = raw.trim();

    // Characters
    const charsWithSpaces = raw.length;
    const charsNoSpaces = raw.replace(/\s/g, '').length;

    // Words
    const wordTokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = wordTokens.length;

    // Sentences
    const sentenceMatches = raw.match(/[^.!?]+[.!?]+(\s|$)/g);
    const sentenceCount = sentenceMatches ? sentenceMatches.length : (trimmed ? 1 : 0);

    // Paragraphs
    const paragraphs = raw.split(/\n+/).map(p => p.trim()).filter(Boolean);
    const paragraphCount = paragraphs.length;

    // Reading & Speaking Time
    // Standard silent reading: 225 wpm
    const readingTimeSec = Math.round((wordCount / 225) * 60);
    const readingTimeFormatted =
      readingTimeSec < 60
        ? `${readingTimeSec}s`
        : `${Math.floor(readingTimeSec / 60)}m ${readingTimeSec % 60}s`;

    // Standard speaking / speech: 130 wpm
    const speakingTimeSec = Math.round((wordCount / 130) * 60);
    const speakingTimeFormatted =
      speakingTimeSec < 60
        ? `${speakingTimeSec}s`
        : `${Math.floor(speakingTimeSec / 60)}m ${speakingTimeSec % 60}s`;

    // Syllables and Reading Ease (Flesch Reading Ease)
    let totalSyllables = 0;
    wordTokens.forEach(w => {
      totalSyllables += countSyllablesInWord(w);
    });

    let fleschScore = 100;
    let gradeLevel = '5th Grade';
    let readabilityLabel = 'Very Easy';

    if (wordCount > 0 && sentenceCount > 0) {
      const wordsPerSentence = wordCount / sentenceCount;
      const syllablesPerWord = totalSyllables / wordCount;

      const rawScore = 206.835 - (1.015 * wordsPerSentence) - (84.6 * syllablesPerWord);
      fleschScore = Math.max(0, Math.min(100, Math.round(rawScore)));

      const rawGrade = (0.39 * wordsPerSentence) + (11.8 * syllablesPerWord) - 15.59;
      const roundedGrade = Math.max(1, Math.min(18, Math.round(rawGrade)));

      if (fleschScore >= 90) {
        readabilityLabel = 'Very Easy';
        gradeLevel = '5th Grade';
      } else if (fleschScore >= 80) {
        readabilityLabel = 'Easy';
        gradeLevel = '6th Grade';
      } else if (fleschScore >= 70) {
        readabilityLabel = 'Fairly Easy';
        gradeLevel = '7th Grade';
      } else if (fleschScore >= 60) {
        readabilityLabel = 'Standard';
        gradeLevel = '8th–9th Grade';
      } else if (fleschScore >= 50) {
        readabilityLabel = 'Fairly Difficult';
        gradeLevel = '10th–12th Grade';
      } else if (fleschScore >= 30) {
        readabilityLabel = 'Difficult';
        gradeLevel = 'College Undergraduate';
      } else {
        readabilityLabel = 'Very Confusing';
        gradeLevel = 'College Graduate';
      }
    }

    // Keyword Density (Top 8 n-grams)
    const frequencyMap: Record<string, number> = {};
    wordTokens.forEach(rawWord => {
      const w = rawWord.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (w.length > 1) {
        if (!filterStopWords || !COMMON_STOP_WORDS.has(w)) {
          frequencyMap[w] = (frequencyMap[w] || 0) + 1;
        }
      }
    });

    const keywordList = Object.entries(frequencyMap)
      .map(([word, count]) => ({
        word,
        count,
        density: wordCount > 0 ? ((count / wordCount) * 100).toFixed(1) : '0.0'
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return {
      wordCount,
      charsWithSpaces,
      charsNoSpaces,
      sentenceCount,
      paragraphCount,
      readingTimeFormatted,
      speakingTimeFormatted,
      fleschScore,
      gradeLevel,
      readabilityLabel,
      keywordList
    };
  }, [text, filterStopWords]);

  // Text Case Transformations
  const handleTransformCase = (type: 'upper' | 'lower' | 'title' | 'sentence' | 'clean-spaces') => {
    if (!text) return;
    switch (type) {
      case 'upper':
        setText(text.toUpperCase());
        break;
      case 'lower':
        setText(text.toLowerCase());
        break;
      case 'title':
        setText(
          text.replace(
            /\w\S*/g,
            (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
          )
        );
        break;
      case 'sentence':
        setText(
          text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase())
        );
        break;
      case 'clean-spaces':
        setText(
          text
            .split('\n')
            .map((line) => line.replace(/[ \t]+/g, ' ').trim())
            .join('\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim()
        );
        break;
    }
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleClear = () => {
    setText('');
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
            <AlignLeft className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {stats.wordCount.toLocaleString()} Words • {stats.charsWithSpaces.toLocaleString()} Chars
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              {stats.readingTimeFormatted} Read • Flesch {stats.fleschScore}/100 ({stats.readabilityLabel})
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="h-8 px-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedText ? 'Copied' : 'Copy Text'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Inputs Panel (Left)
  const inputsPanel = (
    <div className="space-y-6">
      {/* Editor Container */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
            <AlignLeft className="w-4 h-4 text-amber-500" />
            Live Text Editor &amp; Writing Workspace
          </h2>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClear}
              className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1 font-medium cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
        </div>

        {/* Text Area */}
        <textarea
          rows={12}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text here to analyze words, reading levels, and social media character limits in real-time..."
          className="w-full p-4 text-sm leading-relaxed rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500 resize-y font-sans"
        />

        {/* Quick Transformation Toolbar */}
        <div className="space-y-2 pt-1">
          <div className="text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider">
            Quick Text Transformations
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'sentence', label: 'Sentence case' },
              { id: 'title', label: 'Title Case' },
              { id: 'upper', label: 'UPPERCASE' },
              { id: 'lower', label: 'lowercase' },
              { id: 'clean-spaces', label: 'Clean Extra Spaces' }
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => handleTransformCase(btn.id as any)}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink-2)] font-medium transition-all cursor-pointer"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Social Media Character Limits Tracker */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-amber-500" />
          Social Media Character Limit Trackers
        </h2>

        <div className="space-y-3 pt-1">
          {[
            { platform: 'X (Twitter) Post', max: 280, count: stats.charsWithSpaces },
            { platform: 'Instagram Caption', max: 2200, count: stats.charsWithSpaces },
            { platform: 'LinkedIn Feed Post', max: 3000, count: stats.charsWithSpaces },
            { platform: 'Meta Ad Primary Headline', max: 40, count: stats.charsWithSpaces },
            { platform: 'Google Search Title Tag', max: 60, count: stats.charsWithSpaces },
            { platform: 'Google Meta Description', max: 160, count: stats.charsWithSpaces }
          ].map((item) => {
            const pct = Math.min(100, Math.round((item.count / item.max) * 100));
            const isOver = item.count > item.max;

            return (
              <div key={item.platform} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-[var(--ink)]">{item.platform}</span>
                  <span className={`font-mono ${isOver ? 'text-rose-600 font-bold' : 'text-[var(--ink-3)]'}`}>
                    {item.count} / {item.max} ({item.max - item.count} left)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full transition-all duration-300 rounded-full ${
                      isOver ? 'bg-rose-500' : pct > 85 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // Result Panel (Right)
  const resultPanel = (
    <div className="space-y-6">
      {/* 6 Key Performance Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { label: 'Words', value: stats.wordCount.toLocaleString(), note: 'Clean word count' },
          { label: 'Characters', value: stats.charsWithSpaces.toLocaleString(), note: 'With spaces' },
          { label: 'No Spaces', value: stats.charsNoSpaces.toLocaleString(), note: 'Visible glyphs' },
          { label: 'Sentences', value: stats.sentenceCount.toLocaleString(), note: 'Grammar blocks' },
          { label: 'Paragraphs', value: stats.paragraphCount.toLocaleString(), note: 'Line breaks' },
          { label: 'Reading Time', value: stats.readingTimeFormatted, note: '@ 225 words/min' }
        ].map((tile) => (
          <div
            key={tile.label}
            className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-card flex flex-col justify-between"
          >
            <div className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
              {tile.label}
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono text-[var(--ink)] my-1">
              {tile.value}
            </div>
            <div className="text-[10px] text-[var(--ink-3)]">{tile.note}</div>
          </div>
        ))}
      </div>

      {/* Readability & Flesch Score Analysis */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-bold text-[var(--ink)]">Readability &amp; Grade Level</span>
          </div>
          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
            Flesch {stats.fleschScore} / 100
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
            <div className="text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
              Audience Readability
            </div>
            <div className="text-sm font-bold text-[var(--ink)] mt-0.5">
              {stats.readabilityLabel}
            </div>
            <div className="text-[10px] text-[var(--ink-3)] mt-0.5">
              Flesch Reading Ease
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--line)]">
            <div className="text-[10px] font-bold text-[var(--ink-3)] uppercase tracking-wider">
              US School Grade Level
            </div>
            <div className="text-sm font-bold text-[var(--ink)] mt-0.5">
              {stats.gradeLevel}
            </div>
            <div className="text-[10px] text-[var(--ink-3)] mt-0.5">
              Flesch-Kincaid Metric
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--ink-2)] pt-1">
          <span className="flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-slate-500" />
            Estimated Speaking Time:
          </span>
          <span className="font-mono font-bold text-[var(--ink)]">
            {stats.speakingTimeFormatted} (@ 130 wpm)
          </span>
        </div>
      </div>

      {/* Keyword Frequency & Density Table */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-bold text-[var(--ink)]">Top Keyword Density</span>
          </div>

          <label className="flex items-center gap-1.5 text-xs text-[var(--ink-2)] cursor-pointer">
            <input
              type="checkbox"
              checked={filterStopWords}
              onChange={(e) => setFilterStopWords(e.target.checked)}
              className="rounded border-[var(--line)] text-amber-500 focus:ring-amber-500"
            />
            <span>Filter Common Words</span>
          </label>
        </div>

        {stats.keywordList.length > 0 ? (
          <div className="divide-y divide-[var(--line)]">
            {stats.keywordList.map((kw, i) => (
              <div key={kw.word} className="py-2 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-medium text-[var(--ink)]">
                  <span className="w-4 text-[10px] text-[var(--ink-3)] font-mono">{i + 1}.</span>
                  <span>{kw.word}</span>
                </div>
                <div className="flex items-center gap-3 font-mono">
                  <span className="text-[var(--ink-3)]">{kw.count}×</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400 w-12 text-right">
                    {kw.density}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4 text-xs text-[var(--ink-3)]">
            Enter more text to reveal top keyword frequencies.
          </div>
        )}
      </div>

      {/* Guaranteed Privacy Callout */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Privacy • Zero Server Logging
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Unlike online word counters that send your private essays, articles, legal drafts, and marketing copy to remote tracking servers, SwiftKitHub processes every character and metric entirely in your device&apos;s local memory.
        </p>
        <div className="space-y-1.5 pt-1 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Air-gapped execution (works completely offline)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Real-time Flesch Reading Ease &amp; School Grade Level</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Instant social media character limit tracking</span>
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
      onReset={handleClear}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Writing Metrics:</span>
            <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-lg font-mono">
              {stats.wordCount.toLocaleString()} Words • {stats.charsWithSpaces.toLocaleString()} Chars
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% Private In-Browser Text Analysis • Zero Cloud Logging</span>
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
