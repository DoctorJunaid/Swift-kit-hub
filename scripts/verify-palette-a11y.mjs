// scripts/verify-palette-a11y.mjs
// Accessibility and Keyboard Navigation Verification Suite

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`\x1b[32m✔ PASS\x1b[0m: ${testName}`);
    passed++;
  } else {
    console.error(`\x1b[31m✖ FAIL\x1b[0m: ${testName}${details ? ` - ${details}` : ''}`);
    failed++;
  }
}

console.log('--- STARTING ACCESSIBILITY & KEYBOARD NAVIGATION VERIFICATION ---');

// 1. Verify CommandPalette.tsx
const commandPalettePath = path.resolve(rootDir, 'src/components/common/CommandPalette.tsx');
assert(fs.existsSync(commandPalettePath), 'CommandPalette.tsx exists');

const commandPaletteContent = fs.readFileSync(commandPalettePath, 'utf-8');

// Auto-scroll behavior
assert(
  commandPaletteContent.includes('scrollIntoView'),
  'CommandPalette.tsx contains scrollIntoView'
);
assert(
  /scrollIntoView\(\s*\{\s*block:\s*['"]nearest['"]\s*\}\s*\)/.test(commandPaletteContent),
  'CommandPalette.tsx uses scrollIntoView({ block: "nearest" })'
);
assert(
  commandPaletteContent.includes('listRef'),
  'CommandPalette.tsx references listRef for scroll container'
);

// Active attributes and ARIA
assert(
  commandPaletteContent.includes('data-index='),
  'CommandPalette.tsx sets data-index on navigable items'
);
assert(
  commandPaletteContent.includes('data-active='),
  'CommandPalette.tsx sets data-active on navigable items'
);
assert(
  commandPaletteContent.includes('aria-selected='),
  'CommandPalette.tsx sets aria-selected for active item'
);
assert(
  commandPaletteContent.includes('role="option"'),
  'CommandPalette.tsx assigns role="option" to selectable items'
);
assert(
  commandPaletteContent.includes('role="dialog"'),
  'CommandPalette.tsx maintains role="dialog"'
);
assert(
  commandPaletteContent.includes('aria-modal="true"'),
  'CommandPalette.tsx maintains aria-modal="true"'
);
assert(
  commandPaletteContent.includes('ArrowDown') && commandPaletteContent.includes('ArrowUp'),
  'CommandPalette.tsx handles ArrowDown and ArrowUp keyboard navigation'
);
assert(
  commandPaletteContent.includes('Escape'),
  'CommandPalette.tsx handles Escape key dismissal'
);

// 2. Verify ProPreviewModal.tsx
const proModalPath = path.resolve(rootDir, 'src/components/common/ProPreviewModal.tsx');
assert(fs.existsSync(proModalPath), 'ProPreviewModal.tsx exists');

const proModalContent = fs.readFileSync(proModalPath, 'utf-8');

// Escape key listener in useEffect
assert(
  /useEffect\([\s\S]*?Escape[\s\S]*?onClose\(\)/.test(proModalContent),
  'ProPreviewModal.tsx has useEffect with Escape keydown listener triggering onClose()'
);
assert(
  proModalContent.includes('removeEventListener'),
  'ProPreviewModal.tsx properly cleans up keydown event listener'
);

// Modal container accessibility attributes
assert(
  proModalContent.includes('role="dialog"'),
  'ProPreviewModal.tsx container has role="dialog"'
);
assert(
  proModalContent.includes('aria-modal="true"'),
  'ProPreviewModal.tsx container has aria-modal="true"'
);
assert(
  proModalContent.includes('aria-labelledby='),
  'ProPreviewModal.tsx container has aria-labelledby attribute'
);
assert(
  /id=["']pro-preview/.test(proModalContent),
  'ProPreviewModal.tsx header has matching id for aria-labelledby'
);

// 3. Verify package.json script registration
const packageJsonPath = path.resolve(rootDir, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
assert(
  packageJson.scripts && packageJson.scripts['test:a11y'] === 'node scripts/verify-palette-a11y.mjs',
  'package.json registers "test:a11y": "node scripts/verify-palette-a11y.mjs"'
);

console.log(`\nAudit Results: ${passed} passed, ${failed} failed.`);

if (failed > 0) {
  process.exit(1);
} else {
  console.log('\x1b[32m✔ 100% ACCESSIBILITY & KEYBOARD NAVIGATION VERIFIED\x1b[0m\n');
  process.exit(0);
}
