const fs = require('fs');
let path = './src/components/pages/SitemapXmlValidatorPage.tsx';
let content = fs.readFileSync(path, 'utf8');

// Replace problematic placeholder with something simpler
const badPlaceholder = 'placeholder="<xml version=\\"1.0\\" encoding=\\"UTF-8\\"?>\\n<urlset xmlns=\\"http://www.sitemaps.org/schemas/sitemap/0.9\\">..."';
const goodPlaceholder = 'placeholder="<xml version=\'1.0\' encoding=\'UTF-8\'?>\\n<urlset xmlns=\'http://www.sitemaps.org/schemas/sitemap/0.9\'>..."';

content = content.replace(badPlaceholder, goodPlaceholder);
fs.writeFileSync(path, content);
