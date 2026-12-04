import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Code, Copy, Check, ShieldCheck, Sparkles, BookOpen, Layers, Play, RefreshCw, AlertCircle } from 'lucide-react';

interface RegexTesterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const PRESETS = [
  { label: 'Email Address', pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$', flags: 'gm', text: 'Reach out to support@swiftkithub.com or john.doe12@enterprise.co.uk today!' },
  { label: 'URL / Web Address', pattern: 'https?:\\/\\/(?:www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b(?:[-a-zA-Z0-9()@:%_\\+.~#?&\\/=]*)', flags: 'gm', text: 'Visit https://swiftkithub.com or check out http://localhost:5173/tools for updates.' },
  { label: 'IPv4 Address', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', flags: 'g', text: 'Local loopback is 127.0.0.1 and DNS resolver is 8.8.8.8 or 1.1.1.1.' },
  { label: 'Hex Color Codes', pattern: '#(?:[0-9a-fA-F]{3}){1,2}\\b', flags: 'g', text: 'Primary accent is #FFC21A, slate background is #020617, and border is #1E293B.' },
  { label: 'Date (YYYY-MM-DD)', pattern: '\\b\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])\\b', flags: 'g', text: 'Created on 2026-10-26 and scheduled to deploy on 2026-11-01.' },
];

export const RegexTesterPage: React.FC<RegexTesterPageProps> = ({ route }) => {
  const [pattern, setPattern] = useState<string>('([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})');
  const [flags, setFlags] = useState<{ g: boolean; i: boolean; m: boolean; s: boolean }>({
    g: true,
    i: true,
    m: false,
    s: false,
  });
  const [testString, setTestString] = useState<string>(
    'Contact team@swiftkithub.com or billing-help@subdomain.example.org for direct developer support.'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const flagString = useMemo(() => {
    let str = '';
    if (flags.g) str += 'g';
    if (flags.i) str += 'i';
    if (flags.m) str += 'm';
    if (flags.s) str += 's';
    return str;
  }, [flags]);

  const evaluation = useMemo(() => {
    if (!pattern) {
      return { valid: true, matches: [], highlightedHtml: testString, error: null };
    }

    try {
      const regex = new RegExp(pattern, flagString);
      const matches: { index: number; fullMatch: string; groups: string[] }[] = [];

      if (flags.g) {
        let match: RegExpExecArray | null;
        let count = 0;
        while ((match = regex.exec(testString)) !== null && count < 200) {
          matches.push({
            index: match.index,
            fullMatch: match[0],
            groups: match.slice(1),
          });
          if (match[0].length === 0) {
            regex.lastIndex++;
          }
          count++;
        }
      } else {
        const match = regex.exec(testString);
        if (match) {
          matches.push({
            index: match.index,
            fullMatch: match[0],
            groups: match.slice(1),
          });
        }
      }

      // Generate highlighted HTML
      let html = '';
      let lastIdx = 0;
      // Sort matches by index
      const sorted = [...matches].sort((a, b) => a.index - b.index);

      for (const m of sorted) {
        if (m.index < lastIdx) continue;
        html += escapeHtml(testString.substring(lastIdx, m.index));
        html += `<mark class="bg-amber-400/30 text-amber-200 border border-amber-400/60 rounded px-1 py-0.5 font-bold">${escapeHtml(
          m.fullMatch
        )}</mark>`;
        lastIdx = m.index + m.fullMatch.length;
      }
      html += escapeHtml(testString.substring(lastIdx));

      return { valid: true, matches, highlightedHtml: html, error: null };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid Regular Expression syntax';
      return { valid: false, matches: [], highlightedHtml: escapeHtml(testString), error: msg };
    }
  }, [pattern, flagString, testString]);

  function escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleApplyPreset = (p: typeof PRESETS[0]) => {
    setPattern(p.pattern);
    setTestString(p.text);
    setFlags({
      g: p.flags.includes('g'),
      i: p.flags.includes('i'),
      m: p.flags.includes('m'),
      s: p.flags.includes('s'),
    });
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="Developer Engine"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Code className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white">
                {evaluation.matches.length}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {evaluation.matches.length === 1 ? 'Match Found' : 'Matches Found'}
              </span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <span className="text-xs font-mono text-amber-400 hidden sm:inline">
              /{pattern}/{flagString}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(`/${pattern}/${flagString}`, 'hud')}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copiedKey === 'hud' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'hud' ? 'Copied' : 'Copy Regex'}
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Play className="w-3.5 h-3.5 text-amber-400" /> Pattern Presets:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => handleApplyPreset(p)}
              className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>
      }
      inputsPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <Code className="w-4 h-4 text-amber-400" /> Expression & Flags
            </h2>
            <div className="flex items-center gap-3 font-mono text-xs">
              {(['g', 'i', 'm', 's'] as const).map((flag) => (
                <label key={flag} className="flex items-center gap-1 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={flags[flag]}
                    onChange={(e) => setFlags({ ...flags, [flag]: e.target.checked })}
                    className="rounded border-slate-700 bg-slate-900 text-amber-400 focus:ring-0"
                  />
                  <span>/{flag}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono">
              Regular Expression Pattern
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-500 font-mono text-sm">/</span>
              <input
                type="text"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Enter regex pattern without slashes (e.g. \b[A-Z0-9._%+-]+@...)"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg pl-6 pr-12 py-2 text-white font-mono text-sm outline-none transition-colors"
              />
              <span className="absolute right-3 top-2.5 text-slate-400 font-mono text-sm">
                /{flagString}
              </span>
            </div>
            {evaluation.error && (
              <div className="mt-2 p-2 rounded bg-rose-950/40 border border-rose-500/40 flex items-center gap-2 text-xs font-mono text-rose-300">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{evaluation.error}</span>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono">
              Test String
            </label>
            <textarea
              value={testString}
              onChange={(e) => setTestString(e.target.value)}
              rows={8}
              placeholder="Paste or type sample string here to test against regex..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl p-3 text-white font-mono text-xs outline-none transition-colors resize-y leading-relaxed"
            />
          </div>

          {/* Quick Syntax Cheat Sheet */}
          <div className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800 font-mono text-[11px] text-slate-400 space-y-1.5">
            <span className="text-slate-200 font-bold flex items-center gap-1.5 mb-1">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" /> Syntax Cheat Sheet:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div><code>\d</code> : Any digit [0-9]</div>
              <div><code>\w</code> : Word char [a-zA-Z0-9_]</div>
              <div><code>\s</code> : Whitespace character</div>
              <div><code>[abc]</code> : Any of a, b, or c</div>
              <div><code>+</code> : 1 or more times</div>
              <div><code>*</code> : 0 or more times</div>
              <div><code>?</code> : Optional (0 or 1)</div>
              <div><code>^ / $</code> : Start / End of string</div>
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Interactive Match Results
            </h2>
            <span className="text-xs text-amber-400 font-mono font-bold">
              {evaluation.matches.length} Matches
            </span>
          </div>

          {/* Match Highlight View */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-500 uppercase block mb-2">
              Visual Highlight Preview
            </span>
            <div
              dangerouslySetInnerHTML={{ __html: evaluation.highlightedHtml }}
              className="font-mono text-xs text-slate-300 whitespace-pre-wrap break-all leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800/60 min-h-[90px]"
            />
          </div>

          {/* Detailed Match Table */}
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            <span className="text-xs font-mono text-slate-400 block">
              Capture Groups & Occurrences:
            </span>
            {evaluation.matches.length > 0 ? (
              evaluation.matches.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 font-mono text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-amber-400 font-bold">Match #{idx + 1}</span>
                    <span className="text-[10px] text-slate-500">Index: {m.index}</span>
                  </div>
                  <div className="text-slate-200 bg-slate-900/80 p-2 rounded border border-slate-800 break-all select-all">
                    {m.fullMatch}
                  </div>
                  {m.groups.length > 0 && (
                    <div className="pt-1 border-t border-slate-800/60 space-y-1">
                      {m.groups.map((g, gIdx) => (
                        <div key={gIdx} className="text-[11px] text-slate-400 flex items-baseline gap-2">
                          <span className="text-cyan-400 font-semibold shrink-0">Group {gIdx + 1}:</span>
                          <span className="text-slate-300 break-all">{g || '<empty>'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-center font-mono text-xs text-slate-500">
                No matching substrings found in test string.
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Pure client-side regular expression execution. Zero data logging.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="regex-tester" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default RegexTesterPage;
