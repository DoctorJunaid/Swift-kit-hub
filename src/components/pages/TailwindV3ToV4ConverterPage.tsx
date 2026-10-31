import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import {
  migrateTailwindV3ToV4,
  getSampleTailwindV3Config,
  TailwindMigrationResult,
} from '../../utils/tailwindMigratorEngine';
import {
  Code2,
  Copy,
  Check,
  Download,
  Sparkles,
  Palette,
  AlertTriangle,
  Info,
  CheckCircle2,
  Sliders,
  FileCode,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

interface TailwindV3ToV4ConverterPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const TailwindV3ToV4ConverterPage: React.FC<TailwindV3ToV4ConverterPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const [configInput, setConfigInput] = useState<string>(getSampleTailwindV3Config());
  const [useOklch, setUseOklch] = useState<boolean>(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'css' | 'swatches' | 'breaking-changes'>('css');

  // Real-time migration result
  const migrationResult: TailwindMigrationResult = useMemo(() => {
    return migrateTailwindV3ToV4(configInput, { useOklch });
  }, [configInput, useOklch]);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadCss = () => {
    const blob = new Blob([migrationResult.v4Css], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tailwind-v4-theme.css';
    a.click();
  };

  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] mb-6 shadow-xs">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)]">
          Presets:
        </span>
        <button
          type="button"
          onClick={() => setConfigInput(getSampleTailwindV3Config())}
          className="text-xs px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 font-bold transition-all flex items-center gap-1 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Full v3 Config with Custom Colors
        </button>
      </div>

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={useOklch}
            onChange={(e) => setUseOklch(e.target.checked)}
            className="accent-amber-500"
          />
          Convert Palettes to OKLCH (v4 Standard)
        </label>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-[11px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Zero Data Uploaded
        </span>
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      {/* Editor Header */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[var(--ink)] block uppercase tracking-wider">
            Tailwind v3 Config (`tailwind.config.js / ts`):
          </label>
          <button
            type="button"
            onClick={() => setConfigInput('')}
            className="text-xs text-rose-600 hover:text-rose-700 font-bold cursor-pointer"
          >
            Clear
          </button>
        </div>

        <textarea
          rows={18}
          value={configInput}
          onChange={(e) => setConfigInput(e.target.value)}
          placeholder="Paste module.exports = { theme: { ... } } or JSON config..."
          className="w-full text-xs font-mono p-4 rounded-xl border border-slate-200 bg-slate-950 text-emerald-400 leading-relaxed shadow-inner"
        />
      </div>

      {/* Migration Stats */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card">
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Color Tokens</span>
            <span className="font-mono font-bold text-slate-900">{migrationResult.colorTokens.length}</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">CSS Variables</span>
            <span className="font-mono font-bold text-slate-900">{migrationResult.themeCount}</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">v4 Warnings</span>
            <span className="font-mono font-bold text-amber-600">{migrationResult.warnings.length}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* View Tabs */}
      <div className="flex border-b border-[var(--line)] gap-2 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('css')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'css'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          Tailwind v4 CSS (@theme)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('swatches')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'swatches'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          Color Swatches & OKLCH ({migrationResult.colorTokens.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('breaking-changes')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'breaking-changes'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          Breaking Changes & Guide ({migrationResult.warnings.length})
        </button>
      </div>

      {activeTab === 'css' ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
            <div>
              <h4 className="text-sm font-bold text-[var(--ink)]">Generated Tailwind v4 Stylesheet</h4>
              <p className="text-xs text-[var(--ink-2)]">CSS-first configuration with @theme directive</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyToClipboard(migrationResult.v4Css, 'css')}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'css' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'css' ? 'Copied!' : 'Copy CSS'}
              </button>
              <button
                type="button"
                onClick={handleDownloadCss}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download .css
              </button>
            </div>
          </div>

          <pre className="p-4 rounded-2xl bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed max-h-[500px] overflow-y-auto whitespace-pre-wrap shadow-inner border border-slate-800">
            {migrationResult.v4Css}
          </pre>
        </div>
      ) : activeTab === 'swatches' ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
            <h4 className="text-sm font-bold text-[var(--ink)]">Converted Color Tokens & OKLCH Values</h4>
            <span className="text-xs text-slate-500 font-mono">
              Mode: {useOklch ? 'High-Gamut OKLCH' : 'Preserved Hex'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {migrationResult.colorTokens.map((token, i) => (
              <div
                key={i}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3"
              >
                <div
                  className="w-12 h-12 rounded-lg border border-black/10 shrink-0 shadow-inner"
                  style={{ backgroundColor: token.hex }}
                />

                <div className="flex-1 min-w-0">
                  <div className="font-bold text-xs text-slate-900 truncate">{token.name}</div>
                  <div className="text-[10px] font-mono text-slate-500 truncate mt-0.5">
                    {token.cssVariable}
                  </div>
                  <div className="text-[10px] font-mono font-semibold text-emerald-700 truncate">
                    {useOklch ? token.oklch : token.hex}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => copyToClipboard(useOklch ? token.oklch : token.hex, `tok-${i}`)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 cursor-pointer"
                  title="Copy color value"
                >
                  {copiedKey === `tok-${i}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Breaking Changes & Guide */
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <h4 className="text-sm font-bold text-[var(--ink)]">Tailwind v3 to v4 Breaking Changes Checklist</h4>

          <div className="space-y-3">
            {migrationResult.warnings.map((w, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-950 flex items-start gap-3"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold">{w.message}</div>
                  <div className="text-[11px] mt-0.5 opacity-90 leading-relaxed">{w.detail}</div>
                </div>
              </div>
            ))}

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-2">
              <h5 className="font-bold text-slate-900">How to Apply in Your Project:</h5>
              <ol className="list-decimal pl-4 space-y-1 text-slate-700 leading-relaxed">
                <li>Install Tailwind v4: <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">npm install tailwindcss@next @tailwindcss/vite</code></li>
                <li>Replace your existing CSS root file with the generated <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">@theme</code> output.</li>
                <li>Delete your legacy <code className="bg-slate-200 px-1 py-0.5 rounded font-mono">tailwind.config.js</code> file to allow zero-config compilation.</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={() => setConfigInput(getSampleTailwindV3Config())}
      showModeToggle={false}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
      recommendedRail={<RecommendedToolsRail />}
    />
  );
};
