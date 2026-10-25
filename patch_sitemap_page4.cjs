const fs = require('fs');
let path = './src/components/pages/SitemapXmlValidatorPage.tsx';
let content = fs.readFileSync(path, 'utf8');

content = content.replace('stickyHud={stickyHud}', '');
content = content.replace('const stickyHud = useStickyHudScroll();', '');
content = content.replace("import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';", '');

// Fix KpiTile icon type mismatch (assuming KpiTile doesn't expect LucideIcon in this older version)
content = content.replace(/icon=\{Link\}/g, '');
content = content.replace(/icon=\{CheckCircle2\}/g, '');
content = content.replace(/icon=\{AlertCircle\}/g, '');
content = content.replace(/icon=\{FileCode2\}/g, '');

fs.writeFileSync(path, content);
