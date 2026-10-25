import { create } from 'zustand';

export interface SitemapError {
  line?: number;
  message: string;
}

export interface SitemapResult {
  totalUrls: number;
  validUrls: number;
  errors: SitemapError[];
  fileSize: number;
}

interface SitemapState {
  xmlInput: string;
  urlsToBuild: string[];
  setXmlInput: (xml: string) => void;
  setUrlsToBuild: (urls: string[]) => void;
  validateSitemap: () => SitemapResult;
  buildSitemap: () => string;
}

const escapeXml = (unsafe: string) => {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
};

export const useSitemapStore = create<SitemapState>((set, get) => ({
  xmlInput: '',
  urlsToBuild: [],

  setXmlInput: (xml) => set({ xmlInput: xml }),

  setUrlsToBuild: (urls) => set({ urlsToBuild: urls }),

  validateSitemap: () => {
    const { xmlInput } = get();
    const result: SitemapResult = {
      totalUrls: 0,
      validUrls: 0,
      errors: [],
      fileSize: new Blob([xmlInput]).size,
    };

    if (!xmlInput.trim()) {
      return result;
    }

    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlInput, 'application/xml');

      // Check for parser errors
      const parserError = xmlDoc.getElementsByTagName('parsererror');
      if (parserError.length > 0) {
        result.errors.push({ message: 'XML Parsing Error: ' + parserError[0].textContent });
        return result;
      }

      const urlElements = xmlDoc.getElementsByTagName('url');
      result.totalUrls = urlElements.length;

      for (let i = 0; i < urlElements.length; i++) {
        const urlElement = urlElements[i];
        const locElement = urlElement.getElementsByTagName('loc')[0];

        if (!locElement || !locElement.textContent) {
          result.errors.push({ message: `URL entry #${i + 1} is missing a <loc> tag.` });
          continue;
        }

        try {
          new URL(locElement.textContent);
          result.validUrls++;
        } catch (e) {
          result.errors.push({ message: `Invalid URL found: ${locElement.textContent}` });
        }
      }

      if (result.totalUrls === 0 && result.errors.length === 0) {
          result.errors.push({ message: 'No <url> tags found. Ensure your sitemap uses the correct schema.' });
      }

    } catch (e: any) {
      result.errors.push({ message: `An unexpected error occurred during parsing: ${e.message}` });
    }

    return result;
  },

  buildSitemap: () => {
    const { urlsToBuild } = get();
    const today = new Date().toISOString().split('T')[0];

    const xmlLines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    ];

    urlsToBuild.forEach(url => {
      const cleanUrl = url.trim();
      if (cleanUrl) {
        try {
           new URL(cleanUrl); // Just a sanity check
           xmlLines.push('  <url>');
           xmlLines.push(`    <loc>${escapeXml(cleanUrl)}</loc>`);
           xmlLines.push(`    <lastmod>${today}</lastmod>`);
           xmlLines.push('  </url>');
        } catch (e) {
            // Silently ignore truly invalid raw text in builder for now or skip
        }
      }
    });

    xmlLines.push('</urlset>');
    return xmlLines.join('\n');
  }
}));
