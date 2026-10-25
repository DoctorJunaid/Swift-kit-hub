import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { useSitemapStore } from '../../stores/seo/useSitemapStore';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { FileCode, Globe, CheckCircle, AlertTriangle, XCircle, Copy, Check } from 'lucide-react';

interface SitemapXmlValidatorPageProps {
  route: RouteDefinition;
}

export const SitemapXmlValidatorPage: React.FC<SitemapXmlValidatorPageProps> = ({ route }) => {
  const [mode, setMode] = useState<'validate' | 'build'>('validate');
  const [copied, setCopied] = useState(false);

  const {
    rawXml,
    urls,
    isValid,
    errors,
    urlCount,
    hasLoc,
    hasLastMod,
    setRawXml,
    setUrls,
    validateSitemap
  } = useSitemapStore();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawXml);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleReset = () => {
    if (mode === 'validate') {
      setRawXml('');
    } else {
      setUrls('');
    }
  };

  const handleSampleData = () => {
    if (mode === 'validate') {
      const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2026-10-01</lastmod>
  </url>
  <url>
    <loc>https://example.com/about</loc>
    <lastmod>2026-10-02</lastmod>
  </url>
</urlset>`;
      setRawXml(sampleXml);
    } else {
      const sampleUrls = `https://example.com/
https://example.com/about
https://example.com/contact`;
      setUrls(sampleUrls);
    }
  };

  const inputsPanel = (
    <div className="space-y-6">
      {mode === 'validate' ? (
        <div className="space-y-4">
          <label className="block text-sm font-medium text-[var(--ink)]">
            Paste Sitemap XML
          </label>
          <textarea
            value={rawXml}
            onChange={(e) => setRawXml(e.target.value)}
            placeholder="&lt;?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot;?&gt;&#10;&lt;urlset xmlns=&quot;http://www.sitemaps.org/schemas/sitemap/0.9&quot;&gt;&#10;  ...&#10;&lt;/urlset&gt;"
            className="w-full h-64 p-4 text-sm font-mono text-[var(--ink)] bg-[var(--surface-2)] border border-[var(--card-border)] rounded-xl focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all resize-y"
            spellCheck={false}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <label className="block text-sm font-medium text-[var(--ink)]">
            List of URLs (One per line)
          </label>
          <textarea
            value={urls.join('\n')}
            onChange={(e) => setUrls(e.target.value)}
            placeholder="https://example.com/&#10;https://example.com/about&#10;https://example.com/contact"
            className="w-full h-64 p-4 text-sm font-mono text-[var(--ink)] bg-[var(--surface-2)] border border-[var(--card-border)] rounded-xl focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all resize-y"
            spellCheck={false}
          />
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleSampleData}
          className="flex-1 px-4 py-2.5 bg-[#FFC21A]/10 text-[#D97706] hover:bg-[#FFC21A]/20 font-medium rounded-xl transition-colors"
        >
          Load Sample Data
        </button>
        <button
          onClick={handleReset}
          className="flex-1 px-4 py-2.5 bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--card-border)] font-medium rounded-xl transition-colors"
        >
          Clear
        </button>
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <KpiTile
          label="Valid XML Schema"
          value={rawXml ? (isValid ? 'Yes' : 'No') : '-'}
          subnote={isValid ? 'Compliant' : (rawXml ? 'Errors Found' : '')}
          formula="XML parse check"
          tooltipText="Checks if the given document is a valid XML"
        />
        <KpiTile
          label="Total URLs"
          value={rawXml ? urlCount.toLocaleString() : '-'}
          subnote={rawXml ? (urlCount <= 50000 ? 'Under 50k Limit' : 'Exceeds 50k Limit') : ''}
          formula="Count <url> elements"
          tooltipText="Checks if URL count is under the 50,000 threshold"
        />
      </div>

      {rawXml && (
        <div className="p-5 rounded-2xl bg-[var(--surface-2)] border border-[var(--card-border)]">
          <h3 className="text-sm font-semibold text-[var(--ink)] mb-4 uppercase tracking-wider">Validation Report</h3>

          {errors.length > 0 ? (
            <div className="space-y-3 mb-4">
              <div className="flex items-start gap-2 text-red-600">
                <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span className="font-medium">Errors found:</span>
              </div>
              <ul className="list-disc pl-8 space-y-1 text-sm text-red-700/80">
                {errors.map((error, idx) => (
                  <li key={idx}>{error}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-emerald-600 mb-4">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Sitemap XML is valid and formatted correctly.</span>
            </div>
          )}

          <div className="space-y-3 pt-4 border-t border-[var(--card-border)]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--ink-2)]">&lt;loc&gt; Tags Present</span>
              {hasLoc ? (
                <span className="flex items-center gap-1 text-emerald-600"><CheckCircle className="w-4 h-4" /> Yes</span>
              ) : (
                <span className="flex items-center gap-1 text-red-600"><XCircle className="w-4 h-4" /> No / Missing</span>
              )}
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--ink-2)]">&lt;lastmod&gt; Tags Present</span>
              {hasLastMod ? (
                <span className="flex items-center gap-1 text-emerald-600"><CheckCircle className="w-4 h-4" /> Yes</span>
              ) : (
                <span className="flex items-center gap-1 text-amber-600"><AlertTriangle className="w-4 h-4" /> Missing (Optional but Recommended)</span>
              )}
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--ink-2)]">URL Limit (50,000 max)</span>
              {urlCount <= 50000 ? (
                <span className="flex items-center gap-1 text-emerald-600"><CheckCircle className="w-4 h-4" /> Pass</span>
              ) : (
                <span className="flex items-center gap-1 text-red-600"><XCircle className="w-4 h-4" /> Fail</span>
              )}
            </div>
          </div>
        </div>
      )}

      {mode === 'build' && rawXml && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-[var(--ink)]">Generated XML</label>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs font-medium text-[var(--primary)] hover:text-[#D97706] transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy XML'}
            </button>
          </div>
          <div className="relative group">
            <textarea
              readOnly
              value={rawXml}
              className="w-full h-64 p-4 text-xs font-mono text-[var(--ink)] bg-[#14120A] text-slate-300 rounded-xl focus:outline-none resize-y"
            />
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode={mode as any} // Ignore type constraint for custom modes
      onModeChange={(m) => setMode(m as 'validate' | 'build')}
      onReset={handleReset}
      onShare={() => {}} // Implemented internally
      modeLabels={{ unit: 'Validate XML', campaign: 'Build from URLs' }}
      presetRow={null}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={null}
      guideSection={
        <GuideAccordion title="Sitemap XML Validation Guide">
          <div className="space-y-4">
            <h3 className="font-bold text-[var(--ink)] text-lg">Understanding XML Sitemaps</h3>
            <p>An XML sitemap is a file that lists a website's important pages, making sure Google and other search engines can find and crawl them all.</p>
            <h3 className="font-bold text-[var(--ink)] text-lg">Common Errors</h3>
            <p>Common errors include invalid XML format, missing &lt;loc&gt; tags, missing &lt;lastmod&gt; timestamps, exceeding the 50,000 URL limit, or file size exceeding 50MB.</p>
          </div>
        </GuideAccordion>
      }
    />
  );
};
