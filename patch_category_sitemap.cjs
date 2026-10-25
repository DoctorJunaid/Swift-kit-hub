const fs = require('fs');
const path = './src/config/categories.ts';
let content = fs.readFileSync(path, 'utf8');

const targetStr = `      {
        id: 'sitemap-xml-validator',
        name: 'Sitemap XML Validator',
        slug: 'sitemap-xml-validator',
        path: '/sitemap-xml-validator',
        description: 'Validate sitemap XML schema, lastmod timestamps, and URL count limits.',
        status: 'coming-soon',
        estimatedTime: 'Phase 4'
      }`;

const replaceStr = `      {
        id: 'sitemap-xml-validator',
        name: 'Sitemap XML Validator',
        slug: 'sitemap-xml-validator',
        path: '/sitemap-xml-validator',
        description: 'Validate sitemap XML schema, lastmod timestamps, and URL count limits.',
        status: 'live',
        badge: 'Live Tool',
        keywords: [
          'sitemap validator',
          'xml generator',
          'seo sitemap',
          'validate xml',
          'create sitemap'
        ]
      }`;

if (content.includes(targetStr)) {
    content = content.replace(targetStr, replaceStr);
    fs.writeFileSync(path, content);
}
