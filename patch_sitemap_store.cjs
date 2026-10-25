const fs = require('fs');
let path = './src/stores/seo/useSitemapStore.ts';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(/\\\`/g, '`');
content = content.replace(/\\\$/g, '$');
content = content.replace(/\\\\n/g, '\\n');

fs.writeFileSync(path, content);
