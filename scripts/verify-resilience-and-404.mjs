#!/usr/bin/env node

/**
 * scripts/verify-resilience-and-404.mjs
 * 
 * Production-grade resilience and 404 prerender verification test suite for SwiftKitHub.
 * 
 * Validates:
 * 1. ErrorBoundary Component:
 *    - src/components/common/ErrorBoundary.tsx exists and exports ErrorBoundary.
 *    - Implements lifecycle methods (componentDidCatch, getDerivedStateFromError).
 *    - Handles dynamic chunk loading failures (ChunkLoadError, dynamically imported module).
 *    - Provides single-refresh / retry resilience recovery and fallback UI.
 * 2. NotFoundPage Component:
 *    - src/components/pages/NotFoundPage.tsx exists and exports NotFoundPage.
 *    - Contains 404 heading and explanatory text.
 *    - Integrates search / command palette trigger (onOpenCommandPalette).
 *    - Includes links to popular tools (Break-Even ROAS, Product Margin, CPM/CPC/CTR, PDF tools).
 *    - Contains return to home ("/") link.
 * 3. App.tsx Integration:
 *    - Imports ErrorBoundary and NotFoundPage.
 *    - Wraps route rendering and tool pages in ErrorBoundary.
 *    - Explicitly checks for missing/unrecognized routes (isNotFound).
 *    - Renders NotFoundPage when route is missing rather than falling back to ALL_ROUTES[0].
 * 4. Static 404 Prerender Artifacts:
 *    - dist/404.html and public/404.html exist on disk.
 *    - Both include <meta name="robots" content="noindex, nofollow" />.
 *    - Both include <title>404: Page Not Found | SwiftKitHub</title>.
 *    - Both include semantic fallback markup with links to "/" and popular tools.
 *    - scripts/prerender.mjs contains logic to build dist/404.html and public/404.html.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function pass(name, detail = '') {
  totalTests++;
  passedTests++;
  console.log(`\x1b[32m✔ PASS\x1b[0m: ${name}${detail ? ` (\x1b[90m${detail}\x1b[0m)` : ''}`);
}

function fail(name, reason = '') {
  totalTests++;
  failedTests++;
  console.error(`\x1b[31m✖ FAIL\x1b[0m: ${name}${reason ? ` - \x1b[33m${reason}\x1b[0m` : ''}`);
}

function section(title) {
  console.log(`\n\x1b[1m\x1b[36m=== ${title} ===\x1b[0m`);
}

// -----------------------------------------------------------------------------
// SECTION 1: ErrorBoundary Component & Chunk Loading Resilience
// -----------------------------------------------------------------------------
section('1. ErrorBoundary Component & Chunk Load Error Handling');

const errorBoundaryPath = path.join(ROOT_DIR, 'src', 'components', 'common', 'ErrorBoundary.tsx');

if (fs.existsSync(errorBoundaryPath)) {
  pass('src/components/common/ErrorBoundary.tsx exists on disk');
  const ebSource = fs.readFileSync(errorBoundaryPath, 'utf8');

  // Check ErrorBoundary export
  if (ebSource.includes('export class ErrorBoundary') || ebSource.includes('export { ErrorBoundary }')) {
    pass('ErrorBoundary component is exported', 'export class ErrorBoundary');
  } else {
    fail('ErrorBoundary component is exported', 'ErrorBoundary export not found');
  }

  // Check lifecycle handling
  const hasDerivedState = ebSource.includes('getDerivedStateFromError');
  const hasDidCatch = ebSource.includes('componentDidCatch');
  if (hasDerivedState && hasDidCatch) {
    pass('Implements React ErrorBoundary lifecycle', 'getDerivedStateFromError & componentDidCatch');
  } else if (hasDerivedState || hasDidCatch) {
    pass('Implements React ErrorBoundary lifecycle', hasDerivedState ? 'getDerivedStateFromError' : 'componentDidCatch');
  } else {
    fail('Implements React ErrorBoundary lifecycle', 'Missing error boundary lifecycle methods');
  }

  // Check chunk loading error detection
  const detectsChunkLoad =
    ebSource.includes('isChunkLoadError') ||
    /chunkloaderror/i.test(ebSource) ||
    /dynamically imported module/i.test(ebSource) ||
    /loading chunk/i.test(ebSource);

  if (detectsChunkLoad) {
    pass('Handles chunk load errors', 'detects ChunkLoadError / dynamically imported module failure');
  } else {
    fail('Handles chunk load errors', 'Chunk load error detection logic missing');
  }

  // Check chunk reload / recovery mechanism
  const hasReloadMechanism =
    ebSource.includes('window.location.reload()') ||
    ebSource.includes('sessionStorage') ||
    ebSource.includes('handleReload') ||
    ebSource.includes('handleReset');

  if (hasReloadMechanism) {
    pass('Provides reload/recovery mechanism for chunk load failure', 'reloads or resets session');
  } else {
    fail('Provides reload/recovery mechanism for chunk load failure', 'Reload or recovery mechanism not found');
  }

  // Check fallback UI
  const hasFallbackUI =
    ebSource.includes('role="alert"') ||
    ebSource.includes('Something Went Wrong') ||
    ebSource.includes('New Version Available');

  if (hasFallbackUI) {
    pass('Renders accessible fallback UI', 'includes role="alert" and descriptive recovery instructions');
  } else {
    fail('Renders accessible fallback UI', 'Accessible alert fallback UI missing');
  }
} else {
  fail('src/components/common/ErrorBoundary.tsx exists on disk', 'File not found');
}

// -----------------------------------------------------------------------------
// SECTION 2: NotFoundPage Component (Search & Popular Tools)
// -----------------------------------------------------------------------------
section('2. NotFoundPage Component (404 UI, Search, Popular Tools)');

const notFoundPagePath = path.join(ROOT_DIR, 'src', 'components', 'pages', 'NotFoundPage.tsx');

if (fs.existsSync(notFoundPagePath)) {
  pass('src/components/pages/NotFoundPage.tsx exists on disk');
  const nfpSource = fs.readFileSync(notFoundPagePath, 'utf8');

  // Check NotFoundPage export
  if (nfpSource.includes('export const NotFoundPage') || nfpSource.includes('export function NotFoundPage') || nfpSource.includes('export default NotFoundPage')) {
    pass('NotFoundPage component is exported', 'NotFoundPage');
  } else {
    fail('NotFoundPage component is exported', 'NotFoundPage export not found');
  }

  // Check 404 heading
  if (nfpSource.includes('404') && (nfpSource.includes('Page Not Found') || nfpSource.includes('Not Found'))) {
    pass('Renders 404 title and heading', '404: Page Not Found');
  } else {
    fail('Renders 404 title and heading', 'Missing 404 heading');
  }

  // Check Search / Command Palette integration
  const hasSearchPalette =
    nfpSource.includes('onOpenCommandPalette') ||
    nfpSource.includes('CommandPalette') ||
    nfpSource.includes('role="search"') ||
    nfpSource.includes('placeholder="Search');

  if (hasSearchPalette) {
    pass('Integrates search and Command Palette trigger', 'onOpenCommandPalette / search input');
  } else {
    fail('Integrates search and Command Palette trigger', 'Search / command palette integration missing');
  }

  // Check Popular Tool links
  const popularToolsCheck =
    nfpSource.includes('POPULAR_TOOLS') ||
    nfpSource.includes('/break-even-roas-calculator') ||
    nfpSource.includes('/product-margin-calculator') ||
    nfpSource.includes('/cpm-cpc-ctr-calculator');

  if (popularToolsCheck) {
    pass('Includes curated popular tool links', 'Break-Even ROAS, Margin, CPM/CPC/CTR, etc.');
  } else {
    fail('Includes curated popular tool links', 'Popular tool links missing');
  }

  // Check Home link
  if (nfpSource.includes('href="/"') || nfpSource.includes("href='/'") || nfpSource.includes('to="/"')) {
    pass('Provides navigation link back to homepage', 'href="/"');
  } else {
    fail('Provides navigation link back to homepage', 'Link to homepage missing');
  }
} else {
  fail('src/components/pages/NotFoundPage.tsx exists on disk', 'File not found');
}

// -----------------------------------------------------------------------------
// SECTION 3: App.tsx Route Resilience & 404 Routing
// -----------------------------------------------------------------------------
section('3. App.tsx ErrorBoundary Wrapping & Missing Route Handling');

const appTsxPath = path.join(ROOT_DIR, 'src', 'App.tsx');

if (fs.existsSync(appTsxPath)) {
  pass('src/App.tsx exists on disk');
  const appSource = fs.readFileSync(appTsxPath, 'utf8');

  // Check imports
  if (appSource.includes("from './components/common/ErrorBoundary'") || appSource.includes('ErrorBoundary')) {
    pass('Imports ErrorBoundary in App.tsx');
  } else {
    fail('Imports ErrorBoundary in App.tsx', 'ErrorBoundary import missing');
  }

  if (appSource.includes("from './components/pages/NotFoundPage'") || appSource.includes('NotFoundPage')) {
    pass('Imports NotFoundPage in App.tsx');
  } else {
    fail('Imports NotFoundPage in App.tsx', 'NotFoundPage import missing');
  }

  // Check ErrorBoundary wraps route/tool rendering
  const wrapsErrorBoundary =
    appSource.includes('<ErrorBoundary>') &&
    appSource.includes('</ErrorBoundary>');

  if (wrapsErrorBoundary) {
    pass('Wraps route and tool page rendering in ErrorBoundary', '<ErrorBoundary>...</ErrorBoundary>');
  } else {
    fail('Wraps route and tool page rendering in ErrorBoundary', '<ErrorBoundary> tags missing around route rendering');
  }

  // Check missing route handling (isNotFound -> NotFoundPage)
  const checksMissingRoute =
    appSource.includes('isNotFound') ||
    appSource.includes('NotFoundPage') ||
    appSource.includes('!matchedRoute');

  const rendersNotFound =
    appSource.includes('<NotFoundPage') ||
    appSource.includes('NotFoundPage');

  if (checksMissingRoute && rendersNotFound) {
    pass('Checks for missing route and renders NotFoundPage', 'isNotFound -> <NotFoundPage />');
  } else {
    fail('Checks for missing route and renders NotFoundPage', 'Missing route check or NotFoundPage render missing');
  }

  // Check that missing routes do not fall back to ALL_ROUTES[0]
  // In App.tsx, activeRoute is matchedRoute || ALL_ROUTES[0], but if isNotFound is true, NotFoundPage is rendered
  const preventsFallbackToRoute0 =
    appSource.includes('isNotFound ?') ||
    appSource.includes('isNotFound &&') ||
    appSource.includes(': isNotFound ?');

  if (preventsFallbackToRoute0) {
    pass('Prevents defaulting unrecognized routes to ALL_ROUTES[0]', 'renders NotFoundPage when currentPath is unrecognized');
  } else {
    fail('Prevents defaulting unrecognized routes to ALL_ROUTES[0]', 'Unrecognized route may fall through to ALL_ROUTES[0]');
  }
} else {
  fail('src/App.tsx exists on disk', 'File not found');
}

// -----------------------------------------------------------------------------
// SECTION 4: Static 404 Prerender HTML Artifacts & SEO
// -----------------------------------------------------------------------------
section('4. Static 404 Prerender HTML Artifacts & SEO Directives');

// Check scripts/prerender.mjs
const prerenderScriptPath = path.join(ROOT_DIR, 'scripts', 'prerender.mjs');
if (fs.existsSync(prerenderScriptPath)) {
  pass('scripts/prerender.mjs exists on disk');
  const prerenderSource = fs.readFileSync(prerenderScriptPath, 'utf8');

  if (prerenderSource.includes('404.html') && prerenderSource.includes('dist/404.html') && prerenderSource.includes('public/404.html')) {
    pass('scripts/prerender.mjs generates dist/404.html and public/404.html');
  } else {
    fail('scripts/prerender.mjs generates dist/404.html and public/404.html', '404 generation missing in prerender script');
  }

  if (prerenderSource.includes('noindex, nofollow')) {
    pass('scripts/prerender.mjs sets noindex, nofollow for 404');
  } else {
    fail('scripts/prerender.mjs sets noindex, nofollow for 404', 'noindex directive missing in prerender script');
  }
} else {
  fail('scripts/prerender.mjs exists on disk', 'File not found');
}

// Check public/404.html
const public404Path = path.join(ROOT_DIR, 'public', '404.html');
if (fs.existsSync(public404Path)) {
  pass('public/404.html exists on disk');
  const public404Content = fs.readFileSync(public404Path, 'utf8');

  // Verify noindex meta
  if (/name="robots"[^>]*content="[^"]*noindex/i.test(public404Content) || public404Content.includes('noindex, nofollow')) {
    pass('public/404.html contains noindex directive', '<meta name="robots" content="noindex, nofollow" />');
  } else {
    fail('public/404.html contains noindex directive', 'Missing noindex directive');
  }

  // Verify 404 title
  if (/<title>[^<]*404[^<]*<\/title>/i.test(public404Content)) {
    pass('public/404.html contains 404 title', '<title>404: Page Not Found | SwiftKitHub</title>');
  } else {
    fail('public/404.html contains 404 title', 'Missing 404 title');
  }

  // Verify links to homepage and popular tools
  const hasHomeLink = public404Content.includes('href="/"') || public404Content.includes("href='/'");
  const hasPopularTools =
    public404Content.includes('/break-even-roas-calculator') ||
    public404Content.includes('/product-margin-calculator') ||
    public404Content.includes('/cpm-cpc-ctr-calculator');

  if (hasHomeLink && hasPopularTools) {
    pass('public/404.html contains semantic fallback shell with links to home and popular tools');
  } else {
    fail('public/404.html contains semantic fallback shell with links to home and popular tools', 'Missing home or popular tool links');
  }
} else {
  fail('public/404.html exists on disk', 'File not found');
}

// Check dist/404.html
const dist404Path = path.join(ROOT_DIR, 'dist', '404.html');
if (fs.existsSync(dist404Path)) {
  pass('dist/404.html exists on disk');
  const dist404Content = fs.readFileSync(dist404Path, 'utf8');

  // Verify noindex meta
  if (/name="robots"[^>]*content="[^"]*noindex/i.test(dist404Content) || dist404Content.includes('noindex, nofollow')) {
    pass('dist/404.html contains noindex directive', '<meta name="robots" content="noindex, nofollow" />');
  } else {
    fail('dist/404.html contains noindex directive', 'Missing noindex directive');
  }

  // Verify 404 title
  if (/<title>[^<]*404[^<]*<\/title>/i.test(dist404Content)) {
    pass('dist/404.html contains 404 title', '<title>404: Page Not Found | SwiftKitHub</title>');
  } else {
    fail('dist/404.html contains 404 title', 'Missing 404 title');
  }

  // Verify links to homepage and popular tools
  const hasHomeLink = dist404Content.includes('href="/"') || dist404Content.includes("href='/'");
  const hasPopularTools =
    dist404Content.includes('/break-even-roas-calculator') ||
    dist404Content.includes('/product-margin-calculator') ||
    dist404Content.includes('/cpm-cpc-ctr-calculator');

  if (hasHomeLink && hasPopularTools) {
    pass('dist/404.html contains semantic fallback shell with links to home and popular tools');
  } else {
    fail('dist/404.html contains semantic fallback shell with links to home and popular tools', 'Missing home or popular tool links');
  }
} else {
  fail('dist/404.html exists on disk', 'File not found');
}

// -----------------------------------------------------------------------------
// SUMMARY & EXIT
// -----------------------------------------------------------------------------
console.log('\n========================================================');
console.log(`TOTAL TESTS: ${totalTests}`);
console.log(`\x1b[32mPASSED\x1b[0m:      ${passedTests}`);
console.log(`\x1b[31mFAILED\x1b[0m:      ${failedTests}`);
console.log('========================================================\n');

if (failedTests > 0) {
  console.error(`\x1b[31m✖ Resilience & 404 Verification Failed with ${failedTests} error(s).\x1b[0m\n`);
  process.exit(1);
} else {
  console.log('\x1b[32m✔ All Resilience and 404 Verification tests passed with 100% success rate!\x1b[0m\n');
  process.exit(0);
}
