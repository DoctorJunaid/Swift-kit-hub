const fs = require('fs');
let path = './src/components/pages/SitemapXmlValidatorPage.tsx';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(
  'placeholder="<?xml version=\\"1.0\\" encoding=\\"UTF-8\\"?>\\n<urlset xmlns=\\"http://www.sitemaps.org/schemas/sitemap/0.9\\">..."',
  'placeholder="<xml version=\\"1.0\\" encoding=\\"UTF-8\\"?>\\n<urlset xmlns=\\"http://www.sitemaps.org/schemas/sitemap/0.9\\">..."'
);

content = content.replace(
  'value={\\`\\${(validationResult.fileSize / 1024).toFixed(2)} KB\\`}',
  'value={`${(validationResult.fileSize / 1024).toFixed(2)} KB`}'
);

fs.writeFileSync(path, content);
