const fs = require('fs');
let path = './src/components/pages/SitemapXmlValidatorPage.tsx';
let content = fs.readFileSync(path, 'utf8');

// There are extra backslashes in the original content for some reason.
content = content.replace(/placeholder="<\?xml version=\\\\"1\.0\\\\" encoding=\\\\"UTF-8\\\\"\?>\\\\n<urlset xmlns=\\\\"http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9\\\\">..."/, 'placeholder="Paste XML here..."');
fs.writeFileSync(path, content);
