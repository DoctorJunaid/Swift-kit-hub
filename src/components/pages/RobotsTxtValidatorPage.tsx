import React, { useState, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const ROBOTS_TXT_TAKEAWAYS = [
  'RFC 9309 Protocol Conformance: Verifies syntax rules for User-agent, Allow, Disallow, Crawl-delay, and Sitemap directives.',
  'Crawl Budget Preservation: Detects accidental site-wide disallow rules that unintentionally block search engine crawlers.',
  'Wildcard & Prefix Logic: Validates pattern matching rules to ensure sensitive admin paths are isolated without indexing issues.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  FileText,
  Copy,
  Check,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  Search,
  ShieldCheck,
  ShieldAlert,
  Bot
} from 'lucide-react';

interface RobotsTxtValidatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface ValidationRule {
  line: number;
  text: string;
  type: 'User-agent' | 'Allow' | 'Disallow' | 'Sitemap' | 'Crawl-delay' | 'Comment' | 'Invalid' | 'Empty';
  error?: string;
}

export const RobotsTxtValidatorPage: React.FC<RobotsTxtValidatorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const [content, setContent] = useState<string>(
    "User-agent: *\nDisallow: /admin/\nDisallow: /checkout/\nAllow: /public/\n\nUser-agent: Googlebot\nDisallow: /no-google/\n\nSitemap: https://swiftkithub.com/sitemap.xml"
  );

  const [testUrl, setTestUrl] = useState<string>('https://swiftkithub.com/admin/settings');
  const [testUserAgent, setTestUserAgent] = useState<string>('Googlebot');
  const [rules, setRules] = useState<ValidationRule[]>([]);
  const [testResult, setTestResult] = useState<'Allowed' | 'Disallowed' | 'No Rule' | null>(null);
  const [matchedLine, setMatchedLine] = useState<number | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  // Helper for robots.txt wildcard matching
  const isPathMatch = (path: string, pattern: string) => {
    if (pattern === '/') return path.startsWith('/');

    let regexStr = pattern.replace(/([.+?^=!:${}()|[\]/\\])/g, "\\$1");
    regexStr = regexStr.replace(/\*/g, ".*");
    if (regexStr.endsWith('$')) {
      regexStr = regexStr.slice(0, -1) + '$';
    }

    try {
      const regex = new RegExp('^' + regexStr);
      return regex.test(path);
    } catch {
      return path.startsWith(pattern);
    }
  };

  // Validation & Parsing logic
  useEffect(() => {
    const lines = content.split('\n');
    const parsedRules: ValidationRule[] = lines.map((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return { line: index + 1, text: line, type: 'Empty' };
      if (trimmed.startsWith('#')) return { line: index + 1, text: line, type: 'Comment' };

      const colonIndex = trimmed.indexOf(':');
      if (colonIndex === -1) {
        return { line: index + 1, text: line, type: 'Invalid', error: 'Missing colon separator (:)' };
      }

      const directive = trimmed.substring(0, colonIndex).trim().toLowerCase();
      const value = trimmed.substring(colonIndex + 1).trim();

      if (!value && directive !== 'allow' && directive !== 'disallow') {
        return { line: index + 1, text: line, type: 'Invalid', error: 'Missing directive value' };
      }

      switch (directive) {
        case 'user-agent': return { line: index + 1, text: line, type: 'User-agent' };
        case 'allow': return { line: index + 1, text: line, type: 'Allow' };
        case 'disallow': return { line: index + 1, text: line, type: 'Disallow' };
        case 'sitemap':
          if (!value.startsWith('http://') && !value.startsWith('https://')) {
            return { line: index + 1, text: line, type: 'Sitemap', error: 'Sitemap must use an absolute URL' };
          }
          return { line: index + 1, text: line, type: 'Sitemap' };
        case 'crawl-delay':
          if (isNaN(Number(value))) {
            return { line: index + 1, text: line, type: 'Crawl-delay', error: 'Crawl-delay must be numeric seconds' };
          }
          return { line: index + 1, text: line, type: 'Crawl-delay' };
        default:
          return { line: index + 1, text: line, type: 'Invalid', error: `Unknown directive: ${directive}` };
      }
    });
    setRules(parsedRules);
  }, [content]);

  // URL Testing Logic
  useEffect(() => {
    if (!testUrl.trim()) {
      setTestResult(null);
      setMatchedLine(null);
      return;
    }

    try {
      let pathToTest = testUrl;
      if (testUrl.startsWith('http')) {
        const urlObj = new URL(testUrl);
        pathToTest = urlObj.pathname + urlObj.search;
      }
      if (!pathToTest.startsWith('/')) {
        pathToTest = '/' + pathToTest;
      }

      let isTargetGroup = false;
      let matchedAllowLength = -1;
      let matchedDisallowLength = -1;
      let winningLine = -1;

      let hasSpecificGroup = false;
      for (const rule of rules) {
        if (rule.type === 'User-agent') {
          const agent = rule.text.substring(rule.text.indexOf(':') + 1).trim().toLowerCase();
          if (agent !== '*' && testUserAgent.toLowerCase().includes(agent)) {
            hasSpecificGroup = true;
            break;
          }
        }
      }

      for (const rule of rules) {
        if (rule.type === 'User-agent') {
          const agent = rule.text.substring(rule.text.indexOf(':') + 1).trim().toLowerCase();
          if (hasSpecificGroup) {
            isTargetGroup = testUserAgent.toLowerCase().includes(agent);
          } else {
            isTargetGroup = (agent === '*');
          }
          continue;
        }

        if (!isTargetGroup || rule.type === 'Invalid') continue;

        if (rule.type === 'Allow' || rule.type === 'Disallow') {
          const pattern = rule.text.substring(rule.text.indexOf(':') + 1).trim();
          if (!pattern && rule.type === 'Disallow') continue;

          if (pattern && isPathMatch(pathToTest, pattern)) {
            if (rule.type === 'Allow') {
              if (pattern.length > matchedAllowLength) {
                matchedAllowLength = pattern.length;
                if (matchedAllowLength >= matchedDisallowLength) {
                  winningLine = rule.line;
                }
              }
            } else if (rule.type === 'Disallow') {
              if (pattern.length > matchedDisallowLength) {
                matchedDisallowLength = pattern.length;
                if (matchedDisallowLength > matchedAllowLength) {
                  winningLine = rule.line;
                }
              }
            }
          }
        }
      }

      if (matchedAllowLength === -1 && matchedDisallowLength === -1) {
        setTestResult('Allowed');
        setMatchedLine(null);
      } else if (matchedAllowLength >= matchedDisallowLength) {
        setTestResult('Allowed');
        setMatchedLine(winningLine);
      } else {
        setTestResult('Disallowed');
        setMatchedLine(winningLine);
      }
    } catch {
      setTestResult(null);
      setMatchedLine(null);
    }
  }, [testUrl, testUserAgent, rules]);

  const handleCopy = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (typeof window === 'undefined') return;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'robots.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setContent("User-agent: *\nDisallow: /admin/\nDisallow: /checkout/\nAllow: /public/\n\nUser-agent: Googlebot\nDisallow: /no-google/\n\nSitemap: https://swiftkithub.com/sitemap.xml");
    setTestUrl('https://swiftkithub.com/admin/settings');
    setTestUserAgent('Googlebot');
  };

  const handleShareLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const errors = rules.filter(r => r.type === 'Invalid' || r.error);
  const allowCount = rules.filter(r => r.type === 'Allow').length;
  const disallowCount = rules.filter(r => r.type === 'Disallow').length;
  const totalDirectives = rules.filter(r => r.type !== 'Empty' && r.type !== 'Comment').length;

  // Sticky HUD for Mobile
  const stickyHud = (
    <div
      style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
      className={`lg:hidden sticky z-40 w-full bg-[#111113]/95 text-white border-b border-white/10 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isHudVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col text-left shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#A88BFA] font-bold leading-none mb-1">
              ROBOTS.TXT STATUS
            </span>
            <span className="font-mono text-xs font-bold text-white tracking-tight">
              {testResult ? `${testUserAgent}: ${testResult.toUpperCase()}` : `${totalDirectives} DIRECTIVES`}
            </span>
          </div>
        </div>
        <button
          onClick={handleCopy}
          className="px-3 py-1.5 bg-[#6929EC] hover:bg-[#5B21D6] text-white font-mono text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0 shadow-xs"
        >
          {isCopied ? 'COPIED' : 'COPY FILE'}
        </button>
      </div>
    </div>
  );

  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono font-bold text-[var(--ink-2)] uppercase tracking-wider">
          Presets:
        </span>
        <button
          type="button"
          onClick={() => setContent("User-agent: *\nDisallow: /admin/\nDisallow: /api/\nDisallow: /checkout/\nAllow: /\n\nSitemap: https://swiftkithub.com/sitemap.xml")}
          className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[var(--surface-2)] hover:bg-[var(--line)] text-[var(--ink)] border border-[var(--line)] transition-all cursor-pointer"
        >
          Standard E-Commerce
        </button>
        <button
          type="button"
          onClick={() => setContent("User-agent: *\nDisallow:\n\nSitemap: https://swiftkithub.com/sitemap.xml")}
          className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[var(--surface-2)] hover:bg-[var(--line)] text-[var(--ink)] border border-[var(--line)] transition-all cursor-pointer"
        >
          Allow All Public
        </button>
        <button
          type="button"
          onClick={() => setContent("User-agent: *\nDisallow: /")}
          className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[var(--surface-2)] hover:bg-[var(--line)] text-[var(--ink)] border border-[var(--line)] transition-all cursor-pointer"
        >
          Disallow All (Staging)
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="px-3 py-1.5 text-xs font-mono font-bold text-white bg-[#6929EC] hover:bg-[#5B21D6] rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {isCopied ? 'Copied' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="px-3 py-1.5 text-xs font-mono font-bold text-[var(--ink)] bg-[var(--surface-2)] hover:bg-[var(--line)] border border-[var(--line)] rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Download .txt
        </button>
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            ROBOTS.TXT EDITOR &amp; PARSER
          </span>
          <span className="text-[11px] font-mono text-[var(--ink-3)]">
            {totalDirectives} Directives • {errors.length === 0 ? '✓ Valid' : `${errors.length} Issues`}
          </span>
        </div>

        <div className="relative font-mono text-xs rounded-xl border border-[var(--line)] bg-[var(--surface-2)] overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-10 bg-[var(--surface)] border-r border-[var(--line)] flex flex-col items-end py-3 px-1.5 text-[var(--ink-3)] select-none z-0">
            {rules.map((r, i) => (
              <div
                key={i}
                className={`h-5 flex items-center justify-end w-full leading-5 ${
                  matchedLine === r.line ? 'text-[#FFC21A] font-bold' : ''
                } ${r.error ? 'text-[#F04438] font-bold' : ''}`}
              >
                {r.line}
              </div>
            ))}
            {rules.length === 0 && <div className="h-5">1</div>}
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            spellCheck={false}
            className="w-full min-h-[360px] bg-transparent border-0 pl-13 pr-4 py-3 focus:outline-none text-[var(--ink)] leading-5 resize-y relative z-10"
            placeholder="User-agent: *\nDisallow: /admin/"
          />
        </div>

        {errors.length > 0 && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-[#F04438] text-xs font-mono space-y-1">
            <div className="flex items-center gap-1.5 font-bold mb-1">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Syntax Errors Detected:</span>
            </div>
            {errors.map((err, idx) => (
              <div key={idx} className="pl-5 leading-relaxed">• Line {err.line}: {err.error}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            LIVE CRAWLER SIMULATOR
          </span>
          <span className="text-[11px] font-mono text-[var(--ink-3)]">RFC 9309 Compliant</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <KpiTile
            label="TOTAL RULES"
            value={totalDirectives.toString()}
            color="blue"
          />
          <KpiTile
            label="ALLOW RULES"
            value={allowCount.toString()}
            color="emerald"
          />
          <KpiTile
            label="DISALLOW RULES"
            value={disallowCount.toString()}
            color="amber"
          />
          <KpiTile
            label="SYNTAX STATUS"
            value={errors.length === 0 ? "PASSED" : "FAILED"}
            color={errors.length === 0 ? "emerald" : "rose"}
          />
        </div>

        {/* URL Test Box */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-2)] border border-[var(--line)] space-y-4">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-[#FFC21A]" />
            Test Crawler Path Authorization
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-mono text-[var(--ink-2)] mb-1">User-Agent to Test</label>
              <select
                value={testUserAgent}
                onChange={(e) => setTestUserAgent(e.target.value)}
                className="w-full bg-[var(--surface)] border border-[var(--line)] rounded-xl px-3 py-2 text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[#FFC21A]"
              >
                <option value="Googlebot">Googlebot (Google Web Search)</option>
                <option value="Bingbot">Bingbot (Microsoft Bing)</option>
                <option value="*">* (Default All Crawlers)</option>
                <option value="GPTBot">GPTBot (OpenAI Web Crawler)</option>
                <option value="Twitterbot">Twitterbot (X / Twitter Preview)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-[var(--ink-2)] mb-1">URL Path to Check</label>
              <input
                type="text"
                value={testUrl}
                onChange={(e) => setTestUrl(e.target.value)}
                placeholder="/admin/settings or https://example.com/page"
                className="w-full bg-[var(--surface)] border border-[var(--line)] rounded-xl px-3 py-2 text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[#FFC21A]"
              />
            </div>
          </div>

          {/* Test Verdict Card */}
          {testResult && (
            <div className={`p-4 rounded-xl border flex items-center justify-between ${
              testResult === 'Allowed'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-red-500/10 border-red-500/30 text-[#F04438]'
            }`}>
              <div className="flex items-center gap-2.5">
                {testResult === 'Allowed' ? (
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                ) : (
                  <ShieldAlert className="w-5 h-5 shrink-0" />
                )}
                <div>
                  <div className="font-mono text-sm font-bold">
                    {testUserAgent}: {testResult.toUpperCase()}
                  </div>
                  <div className="text-[11px] font-mono opacity-80">
                    {matchedLine ? `Matched Directive on Line #${matchedLine}` : 'Default allow (No disallow matched)'}
                  </div>
                </div>
              </div>

              <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-md uppercase ${
                testResult === 'Allowed' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
              }`}>
                {testResult}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      stickyHud={stickyHud}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={handleShareLink}
      copiedLink={copiedLink}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={<div />}
      recommendedRail={<RecommendedToolsRail />}
      showModeToggle={false}
      guideSection={
        <GuideAccordion
          title="Robots Exclusion Protocol (REP / RFC 9309) Guide"
          takeaways={ROBOTS_TXT_TAKEAWAYS}
        >
          <div className="space-y-6 text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">1. The Longest Match Rule</h3>
              <p>Under official RFC 9309 REP standards, when both an <code>Allow</code> and a <code>Disallow</code> pattern match the same URL, the crawler honors whichever directive has the longest character match. If character lengths are identical, <code>Allow</code> wins.</p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">2. Wildcards (*) and Line Endings ($)</h3>
              <p>The asterisk (<code>*</code>) matches any sequence of characters. The dollar sign (<code>$</code>) marks the exact end of a URL path, which is especially useful for blocking file extensions (e.g., <code>Disallow: /*.pdf$</code>).</p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">3. Robots.txt Placement</h3>
              <p>Robots.txt must be hosted strictly at the website root: <code>https://yourdomain.com/robots.txt</code>. Files placed in subfolders (e.g. <code>/blog/robots.txt</code>) are ignored by search crawlers.</p>
            </div>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
