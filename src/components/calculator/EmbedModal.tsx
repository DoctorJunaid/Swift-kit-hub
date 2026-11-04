import React, { useState } from 'react';
import { Code2, Check, Copy, ExternalLink, X, Sliders, Globe, ShieldCheck } from 'lucide-react';

interface EmbedModalProps {
  isOpen: boolean;
  onClose: () => void;
  toolName: string;
  toolPath: string;
  currencySymbol?: string;
}

export const EmbedModal: React.FC<EmbedModalProps> = ({
  isOpen,
  onClose,
  toolName,
  toolPath,
}) => {
  const [copied, setCopied] = useState(false);
  const [widgetHeight, setWidgetHeight] = useState<'680' | '540' | '760'>('680');
  const [includeAttribution, setIncludeAttribution] = useState(true);
  const [borderStyle, setBorderStyle] = useState<'rounded' | 'flat'>('rounded');

  if (!isOpen) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://swiftkithub.com';
  const cleanPath = toolPath.startsWith('/') ? toolPath : `/${toolPath}`;
  const searchParams = typeof window !== 'undefined' ? window.location.search.replace(/^\?/, '').replace(/embed=[^&]*&?/, '').replace(/&$/, '') : '';
  const embedQuery = searchParams ? `embed=1&${searchParams}` : 'embed=1';
  const embedUrl = `${origin}${cleanPath}?${embedQuery}`;
  const canonicalUrl = `https://swiftkithub.com${cleanPath}`;

  const borderRadius = borderStyle === 'rounded' ? '16px' : '0px';
  const boxShadow = borderStyle === 'rounded' ? 'box-shadow:0 10px 25px -5px rgba(0,0,0,0.06);' : '';

  const iframeSnippet = `<div style="width:100%;max-width:760px;margin:1.5rem auto;">
  <iframe
    src="${embedUrl}"
    width="100%"
    height="${widgetHeight}"
    frameborder="0"
    style="border:1px solid #e2e8f0;border-radius:${borderRadius};${boxShadow}overflow:hidden;display:block;"
    loading="lazy"
    title="${toolName} - SwiftKitHub"
  ></iframe>${includeAttribution ? `
  <div style="font-size:12px;color:#64748b;text-align:right;margin-top:6px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    Powered by <a href="${canonicalUrl}" target="_blank" rel="noopener" style="color:#0284c7;font-weight:600;text-decoration:none;">SwiftKitHub ${toolName}</a>
  </div>` : ''}
</div>`;

  const handleCopy = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(iframeSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="relative w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden font-sans flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FFC21A] text-slate-950 flex items-center justify-center font-bold">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base leading-tight">
                Embed Calculator on Your Site
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Lightweight, responsive &amp; 100% interactive iframe snippet
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close embed modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Customization Options Bar */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-slate-500" /> Widget Dimensions &amp; Styling
              </span>
              <span className="text-[11px] font-normal text-slate-500">Auto-responsive width (100%)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {/* Height Options */}
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Widget Height
                </label>
                <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-lg border border-slate-200 text-xs font-mono">
                  {(['540', '680', '760'] as const).map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setWidgetHeight(h)}
                      className={`py-1 rounded text-center transition-all cursor-pointer ${
                        widgetHeight === h
                          ? 'bg-slate-900 text-[#FFC21A] font-bold shadow-xs'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {h}px
                    </button>
                  ))}
                </div>
              </div>

              {/* Border Corners */}
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Corner Radius
                </label>
                <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-lg border border-slate-200 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setBorderStyle('rounded')}
                    className={`py-1 rounded text-center transition-all cursor-pointer ${
                      borderStyle === 'rounded'
                        ? 'bg-slate-900 text-white font-bold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Rounded
                  </button>
                  <button
                    type="button"
                    onClick={() => setBorderStyle('flat')}
                    className={`py-1 rounded text-center transition-all cursor-pointer ${
                      borderStyle === 'flat'
                        ? 'bg-slate-900 text-white font-bold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Sharp
                  </button>
                </div>
              </div>

              {/* Attribution Toggle */}
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Attribution Link
                </label>
                <button
                  type="button"
                  onClick={() => setIncludeAttribution(!includeAttribution)}
                  className={`w-full py-1.5 px-2.5 rounded-lg border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                    includeAttribution
                      ? 'bg-blue-50/80 border-blue-200 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  <span>Powered by Link</span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${includeAttribution ? 'bg-blue-200/70 text-blue-900 font-bold' : 'bg-slate-100 text-slate-500'}`}>
                    {includeAttribution ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Code Snippet Preview Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Copy HTML Snippet
              </label>
              <span className="text-[11px] text-slate-400">Works in WordPress, Webflow, Ghost, Shopify &amp; Notion</span>
            </div>

            <div className="relative bg-slate-950 text-slate-200 p-4 rounded-xl border border-slate-800 font-mono text-[11px] leading-relaxed select-all overflow-x-auto shadow-inner">
              <pre className="whitespace-pre-wrap break-all">{iframeSnippet}</pre>
            </div>
          </div>

          {/* Quick Integration Guides */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs text-slate-600">
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/60">
              <span className="font-semibold block text-slate-800">WordPress</span>
              <span className="text-[11px] text-slate-500">Custom HTML block</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/60">
              <span className="font-semibold block text-slate-800">Webflow</span>
              <span className="text-[11px] text-slate-500">Embed element</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/60">
              <span className="font-semibold block text-slate-800">Shopify / Ghost</span>
              <span className="text-[11px] text-slate-500">HTML section / card</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/60">
              <span className="font-semibold block text-slate-800">React / Next.js</span>
              <span className="text-[11px] text-slate-500">Standard &lt;iframe /&gt;</span>
            </div>
          </div>

          {/* Backlink & Attribution Notice */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-900 text-xs">
            <Globe className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong>Free Forever License:</strong> You may embed this interactive calculator on commercial and non-commercial websites without fee. The lightweight <code>Powered by SwiftKitHub</code> attribution link helps support free updates and current 2026 fee schedule tables.
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <a
            href={embedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 font-medium"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Preview Widget Standalone
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-[#FFC21A] text-xs font-bold font-mono transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Embed Code'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
