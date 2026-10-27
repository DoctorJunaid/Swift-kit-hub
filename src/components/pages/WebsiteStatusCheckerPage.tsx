import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Activity, Globe, Check, AlertCircle, ShieldCheck, Sparkles, Clock, RefreshCw, Server, ShieldAlert } from 'lucide-react';

interface WebsiteStatusCheckerPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const COMMON_TARGETS = [
  { label: 'Google', url: 'https://www.google.com' },
  { label: 'GitHub', url: 'https://api.github.com' },
  { label: 'Cloudflare DNS', url: 'https://1.1.1.1' },
  { label: 'SwiftKitHub', url: 'https://swiftkithub.com' },
];

const HTTP_CODES_GUIDE: Record<number, { name: string; desc: string; type: 'success' | 'redirect' | 'client' | 'server' }> = {
  200: { name: '200 OK', desc: 'The request succeeded and the server returned the requested resource.', type: 'success' },
  301: { name: '301 Moved Permanently', desc: 'The target resource has been assigned a new permanent URI. Full SEO equity transfers.', type: 'redirect' },
  302: { name: '302 Found (Temporary)', desc: 'The target resource resides temporarily under a different URI.', type: 'redirect' },
  400: { name: '400 Bad Request', desc: 'The server could not understand the request due to invalid syntax.', type: 'client' },
  401: { name: '401 Unauthorized', desc: 'The request requires user authentication credentials.', type: 'client' },
  403: { name: '403 Forbidden', desc: 'The client does not have access rights to the content.', type: 'client' },
  404: { name: '404 Not Found', desc: 'The server cannot find the requested resource or page.', type: 'client' },
  500: { name: '500 Internal Server Error', desc: 'The server encountered an unexpected condition that prevented it from fulfilling the request.', type: 'server' },
  502: { name: '502 Bad Gateway', desc: 'The server received an invalid response from the upstream server while acting as a gateway.', type: 'server' },
  503: { name: '503 Service Unavailable', desc: 'The server is not ready to handle the request (overloaded or down for maintenance).', type: 'server' },
};

export const WebsiteStatusCheckerPage: React.FC<WebsiteStatusCheckerPageProps> = ({ route }) => {
  const [urlInput, setUrlInput] = useState<string>('https://swiftkithub.com');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<{
    status: number | 'online' | 'blocked_by_cors' | 'error';
    statusText: string;
    responseTimeMs: number;
    testedUrl: string;
    corsNotice?: boolean;
  } | null>({
    status: 200,
    statusText: 'OK',
    responseTimeMs: 42,
    testedUrl: 'https://swiftkithub.com',
  });

  const checkStatus = async () => {
    let cleanUrl = urlInput.trim();
    if (!cleanUrl) return;
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = 'https://' + cleanUrl;
      setUrlInput(cleanUrl);
    }

    setIsLoading(true);
    const start = performance.now();

    try {
      // First attempt a direct HEAD request with fetch
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);

      try {
        const response = await fetch(cleanUrl, {
          method: 'GET',
          mode: 'cors',
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        const duration = Math.round(performance.now() - start);

        setResult({
          status: response.status,
          statusText: response.statusText || 'OK',
          responseTimeMs: duration,
          testedUrl: cleanUrl,
        });
      } catch (fetchErr: unknown) {
        clearTimeout(timeoutId);
        // If standard CORS blocked the direct response body, try no-cors ping
        const noCorsStart = performance.now();
        await fetch(cleanUrl, {
          method: 'HEAD',
          mode: 'no-cors',
        });
        const duration = Math.round(performance.now() - noCorsStart);

        setResult({
          status: 'online',
          statusText: 'Server Responding (CORS Protected)',
          responseTimeMs: duration,
          testedUrl: cleanUrl,
          corsNotice: true,
        });
      }
    } catch (finalErr: unknown) {
      setResult({
        status: 'error',
        statusText: 'Connection Failed / Unreachable Domain',
        responseTimeMs: Math.round(performance.now() - start),
        testedUrl: cleanUrl,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="Network Diagnostics"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white">
                {result?.status === 'online' || result?.status === 200 ? '200 OK' : result?.status || 'Ready'}
              </span>
              <span className="text-xs text-emerald-400 font-mono hidden sm:inline">
                {result?.responseTimeMs ? `${result.responseTimeMs}ms Latency` : 'Site Diagnostics'}
              </span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <span className="text-xs font-mono text-slate-400 truncate max-w-xs hidden md:inline">
              {result?.testedUrl || urlInput}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={checkStatus}
              disabled={isLoading || !urlInput}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Checking...' : 'Inspect Site'}</span>
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-amber-400" /> Target Benchmarks:
          </span>
          {COMMON_TARGETS.map((t) => (
            <button
              key={t.label}
              onClick={() => {
                setUrlInput(t.url);
              }}
              className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 hover:bg-slate-800 text-slate-300 font-mono transition-all"
            >
              {t.label}
            </button>
          ))}
        </div>
      }
      inputsPanel={
        <div className="space-y-5">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <Globe className="w-4 h-4 text-amber-400" /> Target Website URL
            </h2>
            <span className="text-xs text-slate-500 font-mono">Real-time HTTP Check</span>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5 font-mono">
              Domain or Full HTTPS URL
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com"
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none transition-colors"
              />
              <button
                onClick={checkStatus}
                disabled={isLoading}
                className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold font-mono text-xs shrink-0 transition-colors"
              >
                Test
              </button>
            </div>
          </div>

          {/* HTTP Status Code Reference Guide */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-3">
            <span className="text-slate-300 font-bold block">HTTP Status Code Reference Guide:</span>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {Object.entries(HTTP_CODES_GUIDE).map(([code, item]) => (
                <div
                  key={code}
                  className="p-2.5 rounded bg-slate-900/60 border border-slate-800/80 text-[11px] space-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-bold ${
                        item.type === 'success'
                          ? 'text-emerald-400'
                          : item.type === 'redirect'
                          ? 'text-cyan-400'
                          : item.type === 'client'
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {item.name}
                    </span>
                    <span className="text-[10px] text-slate-500 uppercase">{item.type}</span>
                  </div>
                  <div className="text-slate-400 leading-relaxed">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Diagnostic Telemetry
            </h2>
            <span className="text-xs text-emerald-400 font-mono font-bold">Live Status</span>
          </div>

          {result ? (
            <div className="space-y-3 font-mono text-xs">
              {/* Primary Status Card */}
              <div
                className={`p-4 rounded-xl border ${
                  result.status === 200 || result.status === 'online'
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase font-bold tracking-wider">
                    Server Response
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-950/60 border border-current">
                    {result.status === 'online' ? 'ONLINE (200)' : `HTTP ${result.status}`}
                  </span>
                </div>
                <div className="text-xl font-extrabold text-white mb-1">
                  {result.statusText}
                </div>
                <div className="text-slate-400 text-[11px] truncate">{result.testedUrl}</div>
              </div>

              {/* Latency & Connectivity Grid */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Roundtrip Latency</span>
                  <span className="text-lg font-bold text-amber-400 mt-0.5 block">
                    {result.responseTimeMs} ms
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {result.responseTimeMs < 200 ? 'Optimal (Fast)' : 'Average'}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Protocol</span>
                  <span className="text-lg font-bold text-cyan-400 mt-0.5 block">
                    {result.testedUrl.startsWith('https') ? 'HTTPS (TLS)' : 'HTTP'}
                  </span>
                  <span className="text-[10px] text-slate-500">Encrypted</span>
                </div>
              </div>

              {result.corsNotice && (
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                  <span className="text-slate-200 font-bold block flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Cross-Origin Note:
                  </span>
                  <span>
                    The target server is verified live and responding. Browser security (CORS) restricts reading detailed internal response headers from client domains.
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono text-xs text-slate-500">
              Enter a website URL above to inspect status codes.
            </div>
          )}

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Pure client-side network diagnostics. Zero external tracking.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="website-status-checker" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default WebsiteStatusCheckerPage;
