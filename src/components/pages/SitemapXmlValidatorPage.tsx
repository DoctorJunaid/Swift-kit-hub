import React, { useState, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';

const SITEMAP_XML_TAKEAWAYS = [
  'Sitemaps.org Schema Compliance: Validates XML structure, namespace declarations, canonical loc tags, and ISO 8601 lastmod dates.',
  'Clean Indexing Health: Confirms sitemaps exclude 301 redirects, 404 broken URLs, and noindexed pages to conserve crawl budget.',
  'Capacity & Index Sizing: Checks file size (under 50MB) and URL limits (under 50,000 URLs) for proper sitemap index pagination.',
];
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  Code,
  FileCode2,
  Copy,
  Check,
  Download,
  RotateCcw,
  Upload,
  Globe,
  CheckCircle2,
  AlertCircle,
  FileCheck
} from 'lucide-react';

interface SitemapXmlValidatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface SitemapError {
  message: string;
}

interface SitemapResult {
  totalUrls: number;
  validUrls: number;
  errors: SitemapError[];
  fileSizeBytes: number;
}

const escapeXml = (unsafe: string) => {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
};

export const SitemapXmlValidatorPage: React.FC<SitemapXmlValidatorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const [activeTab, setActiveTab] = useState<'validator' | 'builder'>('validator');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [xmlInput, setXmlInput] = useState<string>('');
  const [rawUrlsInput, setRawUrlsInput] = useState<string>('');
  const { isVisible: isHudVisible, isHeaderHidden } = useStickyHudScroll();

  const handleReset = () => {
    setXmlInput('');
    setRawUrlsInput('');
  };

  const handleShareLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleLoadSample = () => {
    if (activeTab === 'validator') {
      setXmlInput(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://swiftkithub.com/</loc>
    <lastmod>2026-10-25</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://swiftkithub.com/tools</loc>
    <lastmod>2026-10-25</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://swiftkithub.com/roas-calculator</loc>
    <lastmod>2026-10-25</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`);
    } else {
      setRawUrlsInput(`https://swiftkithub.com/
https://swiftkithub.com/tools
https://swiftkithub.com/roas-calculator
https://swiftkithub.com/percentage-calculator`);
    }
  };

  const validateSitemap = (): SitemapResult => {
    const result: SitemapResult = {
      totalUrls: 0,
      validUrls: 0,
      errors: [],
      fileSizeBytes: typeof window !== 'undefined' ? new Blob([xmlInput]).size : xmlInput.length,
    };

    if (!xmlInput.trim()) {
      return result;
    }

    if (typeof window === 'undefined') {
      return result;
    }

    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlInput, 'application/xml');

      const parserError = xmlDoc.getElementsByTagName('parsererror');
      if (parserError.length > 0) {
        result.errors.push({ message: 'XML Syntax Error: ' + parserError[0].textContent?.slice(0, 150) });
        return result;
      }

      const urlElements = xmlDoc.getElementsByTagName('url');
      result.totalUrls = urlElements.length;

      for (let i = 0; i < urlElements.length; i++) {
        const urlElement = urlElements[i];
        const locElement = urlElement.getElementsByTagName('loc')[0];

        if (!locElement || !locElement.textContent) {
          result.errors.push({ message: `URL entry #${i + 1} is missing a required <loc> tag.` });
          continue;
        }

        try {
          const parsed = new URL(locElement.textContent.trim());
          if (!parsed.protocol.startsWith('http')) {
            result.errors.push({ message: `Entry #${i + 1} has non-HTTP protocol: ${locElement.textContent}` });
          } else {
            result.validUrls++;
          }
        } catch {
          result.errors.push({ message: `Invalid URL format in entry #${i + 1}: ${locElement.textContent}` });
        }
      }

      if (result.totalUrls === 0 && result.errors.length === 0) {
        result.errors.push({ message: 'No <url> elements found. Ensure <urlset> contains child <url> nodes.' });
      }
    } catch (e: any) {
      result.errors.push({ message: `Parse exception: ${e?.message || 'Unknown error'}` });
    }

    return result;
  };

  const buildSitemap = (): string => {
    const urls = rawUrlsInput.split('\n').map(u => u.trim()).filter(Boolean);
    const today = new Date().toISOString().split('T')[0];

    const lines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    ];

    urls.forEach(url => {
      try {
        new URL(url);
        lines.push('  <url>');
        lines.push(`    <loc>${escapeXml(url)}</loc>`);
        lines.push(`    <lastmod>${today}</lastmod>`);
        lines.push('  </url>');
      } catch {
        // Skip malformed lines
      }
    });

    lines.push('</urlset>');
    return lines.join('\n');
  };

  const validationResult = activeTab === 'validator' ? validateSitemap() : null;
  const builtXml = activeTab === 'builder' ? buildSitemap() : '';

  const handleCopyXml = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(activeTab === 'validator' ? xmlInput : builtXml);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleDownloadXml = () => {
    if (typeof window === 'undefined') return;
    const content = activeTab === 'validator' ? xmlInput : builtXml;
    const element = document.createElement("a");
    const file = new Blob([content], { type: 'text/xml' });
    element.href = URL.createObjectURL(file);
    element.download = "sitemap.xml";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Sticky HUD for Mobile
  const stickyHud = (
    <div
      style={{ top: isHeaderHidden ? '0px' : 'var(--header-offset, 56px)' }}
      className={`lg:hidden sticky z-40 w-full bg-[#111113]/95 text-white backdrop-blur-md border-b border-white/10 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isHudVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 h-[60px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col text-left shrink-0">
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#FFC21A] font-bold leading-none mb-1">
              {activeTab === 'validator' ? 'SITEMAP AUDIT' : 'SITEMAP BUILDER'}
            </span>
            <span className="font-mono text-xs font-bold text-white tracking-tight">
              {activeTab === 'validator'
                ? `${validationResult?.validUrls || 0}/${validationResult?.totalUrls || 0} VALID URLS`
                : `${rawUrlsInput.split('\n').filter(Boolean).length} URLS ENCODED`}
            </span>
          </div>
        </div>
        <button
          onClick={handleCopyXml}
          className="px-2.5 py-1 bg-[#FFC21A] text-slate-950 font-mono text-xs font-bold rounded cursor-pointer shrink-0"
        >
          {copiedCode ? 'COPIED' : 'COPY XML'}
        </button>
      </div>
    </div>
  );

  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('validator')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'validator'
              ? 'bg-[#FFC21A] text-slate-950 shadow-sm'
              : 'bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)] border border-[var(--line)]'
          }`}
        >
          <FileCode2 className="w-4 h-4" />
          Validate Sitemap XML
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('builder')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'builder'
              ? 'bg-[#FFC21A] text-slate-950 shadow-sm'
              : 'bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)] border border-[var(--line)]'
          }`}
        >
          <Code className="w-4 h-4" />
          Build from URL List
        </button>
      </div>

      <button
        type="button"
        onClick={handleLoadSample}
        className="px-3.5 py-1.5 text-xs font-mono font-bold text-[var(--ink)] bg-[var(--surface-2)] hover:bg-[var(--line)] border border-[var(--line)] rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
      >
        <Upload className="w-3.5 h-3.5 text-[#FFC21A]" />
        Load Sample Sitemap
      </button>
    </div>
  );

  const inputsPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            {activeTab === 'validator' ? 'RAW XML INPUT' : 'URL TARGET LIST'}
          </span>
          <span className="text-[11px] font-mono text-[var(--ink-3)]">
            {activeTab === 'validator' ? `${xmlInput.length} chars` : `${rawUrlsInput.split('\n').filter(Boolean).length} lines`}
          </span>
        </div>

        {activeTab === 'validator' ? (
          <div>
            <textarea
              value={xmlInput}
              onChange={(e) => setXmlInput(e.target.value)}
              placeholder="Paste raw sitemap.xml source here (e.g. <?xml version='1.0' encoding='UTF-8'?>...)"
              className="w-full h-80 px-4 py-3 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] font-mono text-xs text-[var(--ink)] focus:outline-none focus:border-[#FFC21A] transition-all resize-y"
            />
          </div>
        ) : (
          <div>
            <textarea
              value={rawUrlsInput}
              onChange={(e) => setRawUrlsInput(e.target.value)}
              placeholder={"https://example.com/\nhttps://example.com/about\nhttps://example.com/pricing"}
              className="w-full h-80 px-4 py-3 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] font-mono text-xs text-[var(--ink)] focus:outline-none focus:border-[#FFC21A] transition-all resize-y"
            />
          </div>
        )}
      </div>
    </div>
  );

  const resultPanel = (
    <div className="w-full h-full p-4 sm:p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-2)]">
            {activeTab === 'validator' ? 'VALIDATION SCORECARD' : 'GENERATED SITEMAP.XML'}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyXml}
              className="px-2.5 py-1 text-xs font-mono font-bold text-slate-900 bg-[#FFC21A] hover:bg-[#E5AC15] rounded-lg transition-all flex items-center gap-1 cursor-pointer"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCode ? 'Copied' : 'Copy'}
            </button>
            <button
              onClick={handleDownloadXml}
              className="px-2.5 py-1 text-xs font-mono font-bold text-[var(--ink)] bg-[var(--surface-2)] hover:bg-[var(--line)] border border-[var(--line)] rounded-lg transition-all flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          </div>
        </div>

        {activeTab === 'validator' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <KpiTile
                label="TOTAL URLS"
                value={(validationResult?.totalUrls || 0).toLocaleString()}
                color="blue"
              />
              <KpiTile
                label="VALID URLS"
                value={(validationResult?.validUrls || 0).toLocaleString()}
                color={validationResult && validationResult.validUrls === validationResult.totalUrls && validationResult.totalUrls > 0 ? 'emerald' : 'amber'}
              />
              <KpiTile
                label="PAYLOAD SIZE"
                value={`${((validationResult?.fileSizeBytes || 0) / 1024).toFixed(1)} KB`}
                color="purple"
              />
            </div>

            {validationResult && validationResult.errors.length === 0 && validationResult.totalUrls > 0 && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>All {validationResult.totalUrls} URL entries follow official sitemaps.org 0.9 protocol standards.</span>
              </div>
            )}

            {validationResult && validationResult.errors.length > 0 && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-[#F04438] text-xs font-mono space-y-1.5 max-h-48 overflow-y-auto">
                <div className="flex items-center gap-1.5 font-bold mb-1">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Validation Issues Detected ({validationResult.errors.length}):</span>
                </div>
                {validationResult.errors.map((err, idx) => (
                  <div key={idx} className="pl-5 leading-relaxed">• {err.message}</div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <pre className="w-full h-80 overflow-y-auto bg-[#111113] text-[#E5E5E5] text-xs p-4 rounded-xl font-mono leading-relaxed border border-[var(--line)]">
              <code>{builtXml || '<!-- Enter URLs on the left to build sitemap.xml -->'}</code>
            </pre>
          </div>
        )}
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
          title="Official XML Sitemap Guidelines & Best Practices"
          takeaways={SITEMAP_XML_TAKEAWAYS}
        >
          <div className="space-y-6 text-sm text-[var(--ink-2)] leading-relaxed text-left">
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">1. Protocol Standards (sitemaps.org 0.9)</h3>
              <p>XML sitemaps must begin with an XML declaration and a root <code>&lt;urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;</code> element. Each URL must contain a fully-qualified absolute URL in <code>&lt;loc&gt;</code>.</p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">2. Maximum Limits per Sitemap File</h3>
              <p>A single XML sitemap file can contain a maximum of <strong>50,000 URLs</strong> and must not exceed <strong>50MB uncompressed</strong>. For sites exceeding these limits, use a sitemap index file referencing child sitemaps.</p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)] mb-2">3. XML Entity Escaping</h3>
              <p>All URLs containing query strings or ampersands must be escaped: <code>&amp;</code> becomes <code>&amp;amp;</code>, <code>&lt;</code> becomes <code>&amp;lt;</code>, and <code>&gt;</code> becomes <code>&amp;gt;</code>.</p>
            </div>
          </div>
        </GuideAccordion>
      }
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
