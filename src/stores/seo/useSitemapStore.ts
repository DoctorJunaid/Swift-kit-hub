import { create } from 'zustand';

interface SitemapState {
  rawXml: string;
  urls: string[];
  isValid: boolean;
  errors: string[];
  urlCount: number;
  hasLoc: boolean;
  hasLastMod: boolean;
  setRawXml: (xml: string) => void;
  setUrls: (urls: string) => void;
  validateSitemap: () => void;
  generateSitemap: () => void;
}

export const useSitemapStore = create<SitemapState>((set, get) => ({
  rawXml: '',
  urls: [],
  isValid: false,
  errors: [],
  urlCount: 0,
  hasLoc: false,
  hasLastMod: false,
  setRawXml: (xml: string) => {
    set({ rawXml: xml });
    get().validateSitemap();
  },
  setUrls: (urlsInput: string) => {
    const urls = urlsInput.split('\n').map(u => u.trim()).filter(u => u.length > 0);
    set({ urls });
    get().generateSitemap();
  },
  validateSitemap: () => {
    const { rawXml } = get();
    const errors: string[] = [];
    let isValid = true;
    let urlCount = 0;
    let hasLoc = false;
    let hasLastMod = false;

    if (!rawXml.trim()) {
      set({ isValid: false, errors: [], urlCount: 0, hasLoc: false, hasLastMod: false });
      return;
    }

    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(rawXml, 'application/xml');

      const parserError = xmlDoc.querySelector('parsererror');
      if (parserError) {
        const errorMsg = parserError.textContent || 'Syntax Error';
        errors.push(`Invalid XML Format: ${errorMsg}`);
        isValid = false;
      } else {
        const urlset = xmlDoc.documentElement;
        if (urlset.nodeName !== 'urlset' && urlset.nodeName !== 'sitemapindex') {
          errors.push('Root element must be <urlset> or <sitemapindex>');
          isValid = false;
        } else {
          const urlElements = xmlDoc.getElementsByTagName('url');
          urlCount = urlElements.length;

          if (urlCount > 50000) {
             errors.push('Sitemap exceeds maximum limit of 50,000 URLs');
             isValid = false;
          }

          if (urlCount > 0) {
            hasLoc = true;
            for (let i = 0; i < urlCount; i++) {
              const loc = urlElements[i].getElementsByTagName('loc');
              if (loc.length === 0) {
                hasLoc = false;
                errors.push(`Missing <loc> tag in URL at index ${i}`);
                isValid = false;
                break;
              }
            }

            hasLastMod = true;
            for (let i = 0; i < urlCount; i++) {
              const lastmod = urlElements[i].getElementsByTagName('lastmod');
              if (lastmod.length === 0) {
                hasLastMod = false;
                break;
              }
            }
          }
        }
      }
    } catch (e) {
      errors.push('Error parsing XML');
      isValid = false;
    }

    set({ isValid, errors, urlCount, hasLoc, hasLastMod });
  },
  generateSitemap: () => {
    const { urls } = get();
    if (urls.length === 0) {
      set({ rawXml: '', isValid: false, errors: [], urlCount: 0, hasLoc: false, hasLastMod: false });
      return;
    }

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    const today = new Date().toISOString().split('T')[0];
    urls.forEach(url => {
      // Escape special XML characters in URL
      const escapedUrl = url
        .replace(/&/g, '&amp;')
        .replace(/'/g, '&apos;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      xml += `  <url>\n    <loc>${escapedUrl}</loc>\n    <lastmod>${today}</lastmod>\n  </url>\n`;
    });
    xml += `</urlset>`;

    set({ rawXml: xml, urlCount: urls.length, isValid: true, errors: [], hasLoc: true, hasLastMod: true });
  }
}));
