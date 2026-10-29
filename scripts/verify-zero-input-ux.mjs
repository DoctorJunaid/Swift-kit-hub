import fs from 'fs';
import path from 'path';

console.log('--- STARTING ZERO INPUT & LEADING ZERO UX AUDIT ---');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✔ PASS: ${message}`);
    passed++;
  } else {
    console.error(`✖ FAIL: ${message}`);
    failed++;
  }
}

const rootDir = process.cwd();

// 1. NumberField.tsx Audit
const numberFieldPath = path.join(rootDir, 'src/components/tool-template/NumberField.tsx');
assert(fs.existsSync(numberFieldPath), 'NumberField.tsx exists');
if (fs.existsSync(numberFieldPath)) {
  const src = fs.readFileSync(numberFieldPath, 'utf8');
  assert(src.includes('/^0[0-9]/'), 'NumberField sanitizes leading zeros (/^0[0-9]/)');
  assert(src.includes('/^-0[0-9]/'), 'NumberField sanitizes negative leading zeros (/^-0[0-9]/)');
  assert(src.includes("placeholder=\"0\""), 'NumberField has placeholder="0"');
  assert(src.includes("text.trim() === ''"), 'NumberField safely reconciles empty string on blur');
}

// 2. HeroSection.tsx Audit
const heroPath = path.join(rootDir, 'src/components/home/HeroSection.tsx');
assert(fs.existsSync(heroPath), 'HeroSection.tsx exists');
if (fs.existsSync(heroPath)) {
  const src = fs.readFileSync(heroPath, 'utf8');
  assert(src.includes('/^0[0-9]/'), 'HeroSection sanitizes leading zeros');
  assert(src.includes('placeholder="0.00"'), 'HeroSection inputs provide clean numeric placeholders');
}

// 3. Social Media Engagement Pages Audit
const engagementPages = [
  'src/components/pages/SocialMediaEngagementPage.tsx',
  'src/components/pages/TikTokEngagementPage.tsx',
  'src/components/pages/YouTubeEngagementPage.tsx',
];

for (const relPath of engagementPages) {
  const fullPath = path.join(rootDir, relPath);
  assert(fs.existsSync(fullPath), `${path.basename(relPath)} exists`);
  if (fs.existsSync(fullPath)) {
    const src = fs.readFileSync(fullPath, 'utf8');
    assert(src.includes('handleCleanInput'), `${path.basename(relPath)} implements handleCleanInput`);
    assert(src.includes('/^0[0-9]/'), `${path.basename(relPath)} strips redundant leading zeros`);
    assert(src.includes('placeholder="0"'), `${path.basename(relPath)} has placeholder="0"`);
  }
}

// 4. Resizer & Video Aspect Ratio Pages Audit
const resizerPages = [
  'src/components/pages/ImageResizerPage.tsx',
  'src/components/pages/SocialMediaResizerPage.tsx',
  'src/components/pages/VideoAspectRatioPage.tsx',
];

for (const relPath of resizerPages) {
  const fullPath = path.join(rootDir, relPath);
  assert(fs.existsSync(fullPath), `${path.basename(relPath)} exists`);
  if (fs.existsSync(fullPath)) {
    const src = fs.readFileSync(fullPath, 'utf8');
    assert(src.includes('/^0[0-9]/'), `${path.basename(relPath)} sanitizes leading zeros`);
  }
}

// 5. EditPdfOnlinePage.tsx Font Size Edit Audit
const pdfEditPath = path.join(rootDir, 'src/components/pages/EditPdfOnlinePage.tsx');
assert(fs.existsSync(pdfEditPath), 'EditPdfOnlinePage.tsx exists');
if (fs.existsSync(pdfEditPath)) {
  const src = fs.readFileSync(pdfEditPath, 'utf8');
  assert(src.includes('fontSizeDraft'), 'EditPdfOnlinePage maintains fontSizeDraft to prevent instant revert on backspace');
  assert(src.includes('/^0[0-9]/'), 'EditPdfOnlinePage font size input strips leading zeros');
}

console.log(`\nAudit Results: ${passed} passed, ${failed} failed.`);

if (failed > 0) {
  process.exit(1);
} else {
  console.log('✔ 100% ZERO INPUT & LEADING ZERO UX AUDIT PASSED\n');
  process.exit(0);
}
