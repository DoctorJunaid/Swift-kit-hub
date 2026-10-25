import React, { useState, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';

import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { useSitemapStore } from '../../stores/seo/useSitemapStore';
import {
  Code,
  Link,
  CheckCircle2,
  AlertCircle,
  FileCode2,
  Copy,
  Download,
  RotateCcw,
  Upload,
  Globe
} from 'lucide-react';

interface SitemapXmlValidatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const SitemapXmlValidatorPage: React.FC<SitemapXmlValidatorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const [activeTab, setActiveTab] = useState<'validator' | 'builder'>('validator');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);


  const {
    xmlInput,
    urlsToBuild,
    setXmlInput,
    setUrlsToBuild,
    validateSitemap,
    buildSitemap
  } = useSitemapStore();

  const [rawUrlsInput, setRawUrlsInput] = useState('');

  // Sync raw input back to store
  useEffect(() => {
    setUrlsToBuild(rawUrlsInput.split('\n').filter(l => l.trim() !== ''));
  }, [rawUrlsInput, setUrlsToBuild]);

  const validationResult = activeTab === 'validator' ? validateSitemap() : null;
  const builtXml = activeTab === 'builder' ? buildSitemap() : '';

  const handleReset = () => {
    setXmlInput('');
    setRawUrlsInput('');
    setUrlsToBuild([]);
  };

  const handleShareLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyXml = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(builtXml);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadXml = () => {
      if (typeof window === 'undefined') return;
      const element = document.createElement("a");
      const file = new Blob([builtXml], {type: 'text/xml'});
      element.href = URL.createObjectURL(file);
      element.download = "sitemap.xml";
      document.body.appendChild(element); // Required for this to work in FireFox
      element.click();
  }

  const handleLoadSample = () => {
    if (activeTab === 'validator') {
      setXmlInput(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2023-01-01</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://example.com/about?src=abc&amp;id=123</loc>
    <lastmod>2023-01-15</lastmod>
  </url>
</urlset>`);
    } else {
      setRawUrlsInput(`https://example.com/
https://example.com/about?ref=social&id=123
https://example.com/products/"new"`);
    }
  };

  const presetSelectorBar = (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('validator')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            activeTab === 'validator'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-2">
            <FileCode2 className="w-4 h-4" />
            Validate XML
          </div>
        </button>
        <button
          onClick={() => setActiveTab('builder')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            activeTab === 'builder'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-2">
             <Code className="w-4 h-4" />
            Build XML
          </div>
        </button>
      </div>
      <button
        onClick={handleLoadSample}
        className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300 rounded-lg transition-colors flex items-center gap-2"
      >
        <Upload className="w-4 h-4" />
        Load Sample Data
      </button>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      {activeTab === 'validator' ? (
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Paste Sitemap XML</label>
          <textarea
            value={xmlInput}
            onChange={(e) => setXmlInput(e.target.value)}
            placeholder="Paste XML here..."
            className="w-full h-80 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-y"
          />
        </div>
      ) : (
         <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Paste URLs (One per line)</label>
          <textarea
            value={rawUrlsInput}
            onChange={(e) => setRawUrlsInput(e.target.value)}
            placeholder="https://example.com/\\nhttps://example.com/about"
            className="w-full h-80 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-y"
          />
        </div>
      )}
    </div>
  );

  const resultPanel = (
    <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden h-full flex flex-col">
      {/* Background patterns */}
      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
         <Globe className="w-48 h-48" />
      </div>

      {activeTab === 'validator' && validationResult && (
        <div className="relative z-10 flex flex-col h-full">
            <div className="mb-6 pb-6 border-b border-white/10">
                <h3 className="text-white/60 text-sm font-medium uppercase tracking-wider mb-2 flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-blue-400" />
                    Validation Status
                </h3>
                <div className="flex items-center gap-3">
                   {validationResult.errors.length === 0 && validationResult.totalUrls > 0 ? (
                       <div className="flex items-center gap-2 text-emerald-400 font-bold text-2xl">
                           <CheckCircle2 className="w-8 h-8" />
                           Valid Sitemap XML
                       </div>
                   ) : validationResult.errors.length > 0 ? (
                       <div className="flex items-center gap-2 text-rose-400 font-bold text-2xl">
                           <AlertCircle className="w-8 h-8" />
                           Invalid Sitemap XML
                       </div>
                   ) : (
                       <div className="text-slate-400 text-xl font-medium">Awaiting Input</div>
                   )}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                 <KpiTile
                    label="Total URLs"
                    value={validationResult.totalUrls.toString()}

                    theme="dark"
                />
                 <KpiTile
                    label="Valid URLs"
                    value={validationResult.validUrls.toString()}

                    theme="dark"
                />
            </div>
             <div className="grid grid-cols-2 gap-4 mb-6">
                 <KpiTile
                    label="Errors Found"
                    value={validationResult.errors.length.toString()}

                    theme="dark"
                />
                 <KpiTile
                    label="Est. File Size"
                    value={`${(validationResult.fileSize / 1024).toFixed(2)} KB`}

                    theme="dark"
                />
            </div>

            {validationResult.errors.length > 0 && (
                <div className="mt-4 flex-1">
                    <h4 className="text-sm font-bold text-rose-400 mb-2">Error Details:</h4>
                    <ul className="text-sm text-rose-200/80 space-y-1 font-mono list-disc pl-5 overflow-y-auto max-h-40">
                        {validationResult.errors.map((e, idx) => (
                            <li key={idx}>{e.message}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
      )}

      {activeTab === 'builder' && (
         <div className="relative z-10 flex flex-col h-full">
             <div className="mb-4 flex items-center justify-between">
                <h3 className="text-white/60 text-sm font-medium uppercase tracking-wider flex items-center gap-2">
                    <Code className="w-4 h-4 text-blue-400" />
                    Generated XML
                </h3>
                <div className="flex gap-2">
                   <button
                        onClick={handleCopyXml}
                        className="px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors flex items-center gap-1.5"
                    >
                        {copiedCode ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedCode ? 'Copied' : 'Copy'}
                    </button>
                    <button
                        onClick={handleDownloadXml}
                        className="px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors flex items-center gap-1.5"
                    >
                        <Download className="w-3.5 h-3.5" />
                        Download
                    </button>
                </div>
             </div>
             <pre className="flex-1 w-full bg-black/40 rounded-xl p-4 overflow-auto border border-white/10 font-mono text-[13px] text-blue-200 leading-relaxed whitespace-pre-wrap">
                {builtXml || 'Add URLs to generate sitemap XML.'}
             </pre>
         </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      showModeToggle={false}
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={handleShareLink}
      copiedLink={copiedLink}

      presetRow={presetSelectorBar}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={<div />}
      guideSection={
        <div className="mt-12 sm:mt-16">
          <GuideAccordion route={route} currencySymbol={currencySymbol} />
        </div>
      }
      recommendedRail={
        <div className="mt-12 sm:mt-16 pt-12 border-t border-slate-200">
          <RecommendedToolsRail currentSlug={route.slug} />
        </div>
      }
    />
  );
};
