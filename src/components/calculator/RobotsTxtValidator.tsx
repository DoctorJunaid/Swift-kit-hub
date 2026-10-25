import React, { useState, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { Copy, RefreshCw, CheckCircle2, XCircle, Download, FileText, AlertCircle, Search, HelpCircle } from 'lucide-react';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { CATEGORIES } from '../../config/categories';

interface RobotsTxtValidatorProps {
  route: RouteDefinition;
}

interface ValidationRule {
  line: number;
  text: string;
  type: 'User-agent' | 'Allow' | 'Disallow' | 'Sitemap' | 'Crawl-delay' | 'Comment' | 'Invalid' | 'Empty';
  error?: string;
}

export const RobotsTxtValidator: React.FC<RobotsTxtValidatorProps> = ({ route }) => {
  const [content, setContent] = useState<string>(
    "User-agent: *\nDisallow: /admin/\nDisallow: /private/\nAllow: /public/\n\nUser-agent: Googlebot\nDisallow: /no-google/\n\nSitemap: https://example.com/sitemap.xml"
  );

  const [testUrl, setTestUrl] = useState<string>('https://example.com/admin/login');
  const [testUserAgent, setTestUserAgent] = useState<string>('Googlebot');

  const [rules, setRules] = useState<ValidationRule[]>([]);
  const [testResult, setTestResult] = useState<'Allowed' | 'Disallowed' | 'No Rule' | null>(null);
  const [matchedLine, setMatchedLine] = useState<number | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // Validation & Parsing logic
  useEffect(() => {
    const lines = content.split('\n');
    const parsedRules: ValidationRule[] = lines.map((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return { line: index + 1, text: line, type: 'Empty' };
      if (trimmed.startsWith('#')) return { line: index + 1, text: line, type: 'Comment' };

      const colonIndex = trimmed.indexOf(':');
      if (colonIndex === -1) {
        return { line: index + 1, text: line, type: 'Invalid', error: 'Missing colon (:)' };
      }

      const directive = trimmed.substring(0, colonIndex).trim().toLowerCase();
      const value = trimmed.substring(colonIndex + 1).trim();

      if (!value && directive !== 'allow' && directive !== 'disallow') {
          return { line: index + 1, text: line, type: 'Invalid', error: 'Missing value after colon' };
      }

      switch (directive) {
        case 'user-agent': return { line: index + 1, text: line, type: 'User-agent' };
        case 'allow': return { line: index + 1, text: line, type: 'Allow' };
        case 'disallow': return { line: index + 1, text: line, type: 'Disallow' };
        case 'sitemap':
          if (!value.startsWith('http://') && !value.startsWith('https://')) {
            return { line: index + 1, text: line, type: 'Sitemap', error: 'Sitemap must be absolute URL' };
          }
          return { line: index + 1, text: line, type: 'Sitemap' };
        case 'crawl-delay':
          if (isNaN(Number(value))) {
             return { line: index + 1, text: line, type: 'Crawl-delay', error: 'Crawl-delay must be numeric' };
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
      // Extract path from URL if it's an absolute URL, otherwise use as-is
      let pathToTest = testUrl;
      if (testUrl.startsWith('http')) {
        const urlObj = new URL(testUrl);
        pathToTest = urlObj.pathname + urlObj.search;
      }
      if (!pathToTest.startsWith('/')) {
        pathToTest = '/' + pathToTest;
      }

      let currentUserAgentGroup = '';
      let isTargetGroup = false;
      let matchedAllowLength = -1;
      let matchedDisallowLength = -1;
      let winningLine = -1;

      // 1. Find if there's a specific user agent group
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
          currentUserAgentGroup = agent;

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

          // Empty allow/disallow -> Disallow: "" means allow all. Allow: "" means nothing.
          if (!pattern && rule.type === 'Disallow') continue;

          if (pattern && isPathMatch(pathToTest, pattern)) {
             if (rule.type === 'Allow') {
                 if (pattern.length > matchedAllowLength) {
                     matchedAllowLength = pattern.length;
                     // Only update winning line if it wins over disallow (longest match wins, allow wins tie)
                     if (matchedAllowLength >= matchedDisallowLength) {
                         winningLine = rule.line;
                     }
                 }
             } else if (rule.type === 'Disallow') {
                 if (pattern.length > matchedDisallowLength) {
                     matchedDisallowLength = pattern.length;
                     // Disallow wins only if it's strictly longer than allow
                     if (matchedDisallowLength > matchedAllowLength) {
                         winningLine = rule.line;
                     }
                 }
             }
          }
        }
      }

      if (matchedAllowLength === -1 && matchedDisallowLength === -1) {
          setTestResult('Allowed'); // Default is allow
          setMatchedLine(null);
      } else if (matchedAllowLength >= matchedDisallowLength) {
          setTestResult('Allowed');
          setMatchedLine(winningLine);
      } else {
          setTestResult('Disallowed');
          setMatchedLine(winningLine);
      }

    } catch (e) {
      setTestResult(null);
      setMatchedLine(null);
    }
  }, [testUrl, testUserAgent, rules]);

  // Helper for robots.txt wildcard matching
  const isPathMatch = (path: string, pattern: string) => {
    if (pattern === '/') return path.startsWith('/');

    // Escape regex chars except * and $
    let regexStr = pattern.replace(/([.+?^=!:${}()|\[\]\/\\])/g, "\\$1");
    // Replace * with .*
    regexStr = regexStr.replace(/\*/g, ".*");
    // Handle $ at the end
    if (regexStr.endsWith('$')) {
        regexStr = regexStr.slice(0, -1) + '$';
    } else {
        // If no $, it's a prefix match
    }

    try {
        const regex = new RegExp('^' + regexStr);
        return regex.test(path);
    } catch (e) {
        return path.startsWith(pattern); // Fallback
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'robots.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadSample = () => {
      setContent("User-agent: *\nDisallow: /admin/\nDisallow: /private/\nAllow: /public/\n\nUser-agent: Googlebot\nDisallow: /no-google/\n\nSitemap: https://example.com/sitemap.xml");
  };

  const parentCategory = CATEGORIES.find(c => c.id === 'seo-website') || CATEGORIES[0];
  const errors = rules.filter(r => r.type === 'Invalid' || r.error);

  return (
    <div className="w-full">
      <Breadcrumbs
        items={[
          { label: parentCategory.name, path: parentCategory.path },
          { label: route.targetKeyword || route.h1 },
        ]}
      />

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl md:text-4xl font-medium text-slate-900 tracking-tight leading-tight">
            Robots.txt Validator & Generator
          </h1>
          <p className="text-lg text-slate-500 font-light mt-3 max-w-3xl leading-relaxed">
            {route.subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Editor & Validation Rules */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-700 font-medium text-sm">
                <FileText className="w-4 h-4 text-[#0A7CC9]" />
                robots.txt Editor
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleLoadSample}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-xs transition-colors"
                >
                  Load Sample
                </button>
                <button
                  onClick={() => setContent('')}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3 h-3" /> Reset
                </button>
              </div>
            </div>

            <div className="relative font-mono text-sm">
              <div className="absolute left-0 top-0 bottom-0 w-12 bg-slate-50 border-r border-slate-200 flex flex-col items-end py-4 px-2 text-slate-400 select-none z-0">
                 {rules.map((r, i) => (
                     <div key={i} className={`h-6 flex items-center justify-end w-full ${matchedLine === r.line ? 'text-[#0A7CC9] font-bold' : ''} ${r.error ? 'text-red-500 font-bold' : ''}`}>
                         {r.line}
                     </div>
                 ))}
                 {/* Fill space if content empty */}
                 {rules.length === 0 && <div className="h-6">1</div>}
              </div>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                spellCheck={false}
                className="w-full min-h-[400px] bg-transparent border-0 pl-16 pr-4 py-4 focus:ring-0 text-slate-700 leading-6 resize-y relative z-10"
                placeholder="User-agent: *\nDisallow: /"
              />
            </div>

            <div className="bg-slate-50 px-5 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                 {errors.length === 0 ? (
                     <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">
                         <CheckCircle2 className="w-4 h-4" /> Valid Syntax
                     </span>
                 ) : (
                     <span className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 bg-red-50 px-2.5 py-1 rounded-md">
                         <AlertCircle className="w-4 h-4" /> {errors.length} Error{errors.length !== 1 ? 's' : ''} Found
                     </span>
                 )}
                 <span className="text-xs text-slate-500">{rules.filter(r => r.type !== 'Empty' && r.type !== 'Comment').length} Rules parsed</span>
              </div>
              <div className="flex items-center gap-3">
                 <button
                   onClick={handleCopy}
                   className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-xs"
                 >
                   {isCopied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                   {isCopied ? 'Copied' : 'Copy'}
                 </button>
                 <button
                   onClick={handleDownload}
                   className="inline-flex items-center gap-2 px-4 py-2 bg-[#0A7CC9] text-white text-sm font-medium rounded-lg hover:bg-[#075A9A] transition-colors shadow-sm"
                 >
                   <Download className="w-4 h-4" /> Download .txt
                 </button>
              </div>
            </div>
          </div>

          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-5">
               <h3 className="text-sm font-bold text-red-800 flex items-center gap-2 mb-3">
                  <AlertCircle className="w-4 h-4" /> Syntax Errors
               </h3>
               <ul className="space-y-2">
                 {errors.map((err, i) => (
                    <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                       <span className="font-mono bg-red-100 px-1.5 py-0.5 rounded text-xs mt-0.5">Line {err.line}</span>
                       <div>
                         <div className="font-medium">{err.error}</div>
                         <div className="opacity-70 font-mono text-xs mt-0.5">{err.text}</div>
                       </div>
                    </li>
                 ))}
               </ul>
            </div>
          )}
        </div>

        {/* URL Tester Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
             {/* Header accent */}
             <div className="absolute top-0 left-0 right-0 h-1 bg-[#0A7CC9]"></div>

             <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
                <Search className="w-5 h-5 text-[#0A7CC9]" /> URL Path Tester
             </h2>

             <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">User Agent</label>
                  <select
                    value={testUserAgent}
                    onChange={(e) => setTestUserAgent(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0A7CC9]/20 focus:border-[#0A7CC9] transition-all"
                  >
                     <option value="Googlebot">Googlebot (Google)</option>
                     <option value="Bingbot">Bingbot (Bing)</option>
                     <option value="YandexBot">YandexBot (Yandex)</option>
                     <option value="DuckDuckBot">DuckDuckBot (DuckDuckGo)</option>
                     <option value="Baiduspider">Baiduspider (Baidu)</option>
                     <option value="Applebot">Applebot (Apple)</option>
                     <option value="GPTBot">GPTBot (OpenAI)</option>
                     <option value="ClaudeBot">ClaudeBot (Anthropic)</option>
                     <option value="facebookexternalhit">Facebook (Meta)</option>
                     <option value="Twitterbot">Twitterbot (X)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">URL Path to Test</label>
                  <input
                    type="text"
                    value={testUrl}
                    onChange={(e) => setTestUrl(e.target.value)}
                    placeholder="e.g. /admin/login or https://..."
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0A7CC9]/20 focus:border-[#0A7CC9] transition-all"
                  />
                </div>
             </div>

             {testResult && testUrl.trim() !== '' && (
                 <div className="mt-6 pt-6 border-t border-slate-100">
                     <div className="text-sm text-slate-500 font-medium mb-3">Test Result:</div>
                     <div className={`flex items-center gap-3 p-4 rounded-xl border ${testResult === 'Allowed' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${testResult === 'Allowed' ? 'bg-emerald-100' : 'bg-red-100'}`}>
                            {testResult === 'Allowed' ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                         </div>
                         <div>
                            <div className="font-bold text-lg leading-tight">{testResult}</div>
                            <div className="text-xs mt-1 opacity-80">
                               for {testUserAgent}
                            </div>
                         </div>
                     </div>

                     {matchedLine !== null ? (
                         <div className="mt-4 text-sm text-slate-600 flex items-start gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <HelpCircle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                            <div>
                               Blocked/Allowed by rule on <span className="font-mono bg-slate-200 px-1 rounded font-medium text-slate-800">Line {matchedLine}</span>
                            </div>
                         </div>
                     ) : (
                         <div className="mt-4 text-sm text-slate-600 flex items-start gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <HelpCircle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                            <div>
                               No explicit rule matched. Allowed by default.
                            </div>
                         </div>
                     )}
                 </div>
             )}
          </div>

          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5">
             <h3 className="font-semibold text-slate-900 mb-2">Quick Reference</h3>
             <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                   <span className="font-mono text-xs bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded mt-0.5">User-agent: *</span>
                   <span>Applies rules to all search engine crawlers.</span>
                </li>
                <li className="flex items-start gap-2">
                   <span className="font-mono text-xs bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded mt-0.5">Disallow: /</span>
                   <span>Blocks crawling of the entire website.</span>
                </li>
                <li className="flex items-start gap-2">
                   <span className="font-mono text-xs bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded mt-0.5">Allow: /</span>
                   <span>Explicitly allows crawling (often overrides a broader disallow).</span>
                </li>
                <li className="flex items-start gap-2">
                   <span className="font-mono text-xs bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded mt-0.5">*</span>
                   <span>Wildcard matches any sequence of characters in a path.</span>
                </li>
             </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
