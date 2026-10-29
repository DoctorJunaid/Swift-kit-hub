#!/usr/bin/env node

/**
 * PWA Health & Compliance Verification Script
 * 
 * Validates:
 * 1. public/manifest.webmanifest: Valid JSON syntax, non-empty name, short_name, theme_color, start_url, and confirms all listed icons exist on disk in public/.
 * 2. public/sw.js: Valid syntax checked via `node --check public/sw.js`, and caches the root shell and static asset paths.
 * 3. dist/index.html: Has <link rel="manifest" href="/manifest.webmanifest" />, <meta name="theme-color" content="#111113" />, and <link rel="icon">.
 * 4. PWA icons in public/ (icon.svg, icon-192.png, icon-512.png) exist with non-zero size.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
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
  console.log(`\x1b[32m✔ PASS\x1b[0m: ${name}${detail ? ` (${detail})` : ''}`);
}

function fail(name, reason = '') {
  totalTests++;
  failedTests++;
  console.error(`\x1b[31m✖ FAIL\x1b[0m: ${name}${reason ? ` - ${reason}` : ''}`);
}

function section(title) {
  console.log(`\n\x1b[1m\x1b[36m=== ${title} ===\x1b[0m`);
}

// -----------------------------------------------------------------------------
// SECTION 1: Web App Manifest Validation (public/manifest.webmanifest)
// -----------------------------------------------------------------------------
section('1. Web App Manifest Health');

const manifestPath = path.join(ROOT_DIR, 'public', 'manifest.webmanifest');
let manifest = null;

if (fs.existsSync(manifestPath)) {
  pass('public/manifest.webmanifest exists on disk');
  try {
    const raw = fs.readFileSync(manifestPath, 'utf8');
    manifest = JSON.parse(raw);
    pass('public/manifest.webmanifest is valid JSON');
  } catch (err) {
    fail('public/manifest.webmanifest valid JSON syntax', err.message);
  }
} else {
  fail('public/manifest.webmanifest exists on disk', 'File not found');
}

if (manifest) {
  // Required fields
  if (typeof manifest.name === 'string' && manifest.name.trim().length > 0) {
    pass('Manifest contains non-empty name', manifest.name);
  } else {
    fail('Manifest contains non-empty name', `Invalid: ${manifest.name}`);
  }

  if (typeof manifest.short_name === 'string' && manifest.short_name.trim().length > 0) {
    pass('Manifest contains non-empty short_name', manifest.short_name);
  } else {
    fail('Manifest contains non-empty short_name', `Invalid: ${manifest.short_name}`);
  }

  if (typeof manifest.start_url === 'string' && manifest.start_url.trim().length > 0) {
    pass('Manifest contains non-empty start_url', manifest.start_url);
  } else {
    fail('Manifest contains non-empty start_url', `Invalid: ${manifest.start_url}`);
  }

  if (typeof manifest.theme_color === 'string' && manifest.theme_color.trim().length > 0) {
    pass('Manifest contains non-empty theme_color', manifest.theme_color);
  } else {
    fail('Manifest contains non-empty theme_color', `Invalid: ${manifest.theme_color}`);
  }

  if (manifest.display === 'standalone' || manifest.display === 'fullscreen' || manifest.display === 'minimal-ui') {
    pass('Manifest specifies standalone/fullscreen display mode', manifest.display);
  } else {
    fail('Manifest specifies standalone display mode', `Got: ${manifest.display}`);
  }

  // Icons array check
  if (Array.isArray(manifest.icons) && manifest.icons.length > 0) {
    pass(`Manifest contains icons array with ${manifest.icons.length} icon definition(s)`);
    for (const icon of manifest.icons) {
      if (!icon.src) {
        fail('Icon entry has src attribute', JSON.stringify(icon));
        continue;
      }
      const iconRelative = icon.src.startsWith('/') ? icon.src.slice(1) : icon.src;
      const iconDiskPath = path.join(ROOT_DIR, 'public', iconRelative);

      if (fs.existsSync(iconDiskPath)) {
        const stats = fs.statSync(iconDiskPath);
        if (stats.size > 0) {
          pass(`Manifest icon '${icon.src}' exists on disk in public/`, `${stats.size} bytes, ${icon.sizes || 'any'}`);
        } else {
          fail(`Manifest icon '${icon.src}' on disk in public/`, 'File size is 0 bytes');
        }
      } else {
        fail(`Manifest icon '${icon.src}' on disk in public/`, `File not found at ${iconDiskPath}`);
      }
    }
  } else {
    fail('Manifest contains icons array', 'icons array is missing or empty');
  }

  // Shortcuts check (if any icons in shortcuts)
  if (Array.isArray(manifest.shortcuts)) {
    for (const shortcut of manifest.shortcuts) {
      if (Array.isArray(shortcut.icons)) {
        for (const scIcon of shortcut.icons) {
          const scRelative = scIcon.src.startsWith('/') ? scIcon.src.slice(1) : scIcon.src;
          const scDiskPath = path.join(ROOT_DIR, 'public', scRelative);
          if (fs.existsSync(scDiskPath) && fs.statSync(scDiskPath).size > 0) {
            pass(`Shortcut icon '${scIcon.src}' exists for '${shortcut.name}'`);
          } else {
            fail(`Shortcut icon '${scIcon.src}' exists for '${shortcut.name}'`, 'File not found or empty');
          }
        }
      }
    }
  }
}

// -----------------------------------------------------------------------------
// SECTION 2: Service Worker Syntax & Caching Architecture (public/sw.js)
// -----------------------------------------------------------------------------
section('2. Service Worker Health & Precache Architecture');

const swPath = path.join(ROOT_DIR, 'public', 'sw.js');

if (fs.existsSync(swPath)) {
  pass('public/sw.js exists on disk');

  // 1. Syntax check via node --check
  try {
    execSync('node --check public/sw.js', { cwd: ROOT_DIR, stdio: 'pipe' });
    pass('public/sw.js syntax check passed (`node --check public/sw.js`)');
  } catch (err) {
    fail('public/sw.js syntax check (`node --check public/sw.js`)', err.stderr?.toString() || err.message);
  }

  // 2. Precache contents and caching strategy verification
  try {
    const swContent = fs.readFileSync(swPath, 'utf8');

    // Precache shell verification
    const hasPrecacheArray = swContent.includes('PRECACHE_ASSETS') || swContent.includes('CACHE_NAME');
    if (hasPrecacheArray) {
      pass('Service Worker defines cache name and pre-cache asset list');
    } else {
      fail('Service Worker defines cache name and pre-cache asset list', 'Missing PRECACHE_ASSETS or CACHE_NAME');
    }

    const requiredPrecacheRoutes = ['/', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png'];
    let allRoutesPrecached = true;
    for (const route of requiredPrecacheRoutes) {
      if (swContent.includes(`'${route}'`) || swContent.includes(`"${route}"`)) {
        pass(`Service Worker precaches '${route}'`);
      } else {
        fail(`Service Worker precaches '${route}'`, `Route '${route}' missing from SW precache list`);
        allRoutesPrecached = false;
      }
    }

    // Navigation and static asset handling
    if (swContent.includes("req.mode === 'navigate'") || swContent.includes('navigate')) {
      pass('Service Worker handles document navigation requests with offline fallback');
    } else {
      fail('Service Worker handles document navigation requests', 'No navigate mode handling found');
    }

    if (swContent.includes('/assets/') && (swContent.includes('.js') || swContent.includes('.css'))) {
      pass('Service Worker provides cache strategy for static assets (/assets/, JS, CSS)');
    } else {
      fail('Service Worker static asset caching', 'Static asset pattern matching missing');
    }

    if (swContent.includes('install') && swContent.includes('activate') && swContent.includes('fetch')) {
      pass('Service Worker implements install, activate, and fetch event listeners');
    } else {
      fail('Service Worker lifecycle listeners', 'Missing one of install, activate, or fetch listeners');
    }
  } catch (err) {
    fail('Service worker content inspection', err.message);
  }
} else {
  fail('public/sw.js exists on disk', 'File not found');
}

// -----------------------------------------------------------------------------
// SECTION 3: Production HTML Integration (dist/index.html)
// -----------------------------------------------------------------------------
section('3. Production HTML PWA Tags Integration (dist/index.html)');

const distIndexPath = path.join(ROOT_DIR, 'dist', 'index.html');

if (fs.existsSync(distIndexPath)) {
  pass('dist/index.html exists');
  const html = fs.readFileSync(distIndexPath, 'utf8');

  // Check for <link rel="manifest" href="/manifest.webmanifest" />
  const manifestLinkRegex = /<link[^>]+rel=["']manifest["'][^>]+href=["'][^"']*manifest\.webmanifest["'][^>]*>|<link[^>]+href=["'][^"']*manifest\.webmanifest["'][^>]+rel=["']manifest["'][^>]*>/i;
  if (manifestLinkRegex.test(html)) {
    pass('dist/index.html contains <link rel="manifest" href="/manifest.webmanifest">');
  } else {
    fail('dist/index.html contains <link rel="manifest">', 'Tag not found matching manifest.webmanifest');
  }

  // Check for <meta name="theme-color" content="#111113" />
  const themeColorRegex = /<meta[^>]+name=["']theme-color["'][^>]+content=["']#111113["'][^>]*>|<meta[^>]+content=["']#111113["'][^>]+name=["']theme-color["'][^>]*>/i;
  if (themeColorRegex.test(html)) {
    pass('dist/index.html contains <meta name="theme-color" content="#111113">');
  } else {
    fail('dist/index.html contains <meta name="theme-color" content="#111113">', 'Tag not found');
  }

  // Check for <link rel="icon">
  const iconLinkRegex = /<link[^>]+rel=["'](?:shortcut )?icon["'][^>]*>/i;
  if (iconLinkRegex.test(html)) {
    pass('dist/index.html contains <link rel="icon">');
  } else {
    fail('dist/index.html contains <link rel="icon">', 'Tag not found');
  }

  // Check for apple-touch-icon
  const appleTouchIconRegex = /<link[^>]+rel=["']apple-touch-icon["'][^>]*>/i;
  if (appleTouchIconRegex.test(html)) {
    pass('dist/index.html contains <link rel="apple-touch-icon">');
  } else {
    fail('dist/index.html contains <link rel="apple-touch-icon">', 'Tag not found');
  }
} else {
  fail('dist/index.html exists', 'Run `npm run build` first if dist/ has not been generated');
}

// -----------------------------------------------------------------------------
// SECTION 4: Standalone PWA Icons Verification
// -----------------------------------------------------------------------------
section('4. Standalone PWA Icon Files Verification');

const criticalIcons = [
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'favicon.ico',
  'favicon-32x32.png',
  'favicon-16x16.png',
  'apple-touch-icon.png',
];

for (const iconName of criticalIcons) {
  const iconPath = path.join(ROOT_DIR, 'public', iconName);
  if (fs.existsSync(iconPath)) {
    const stats = fs.statSync(iconPath);
    if (stats.size > 0) {
      pass(`public/${iconName} exists with non-zero size`, `${stats.size} bytes`);
    } else {
      fail(`public/${iconName} exists with non-zero size`, 'File size is 0 bytes');
    }
  } else {
    fail(`public/${iconName} exists in public/`, 'File not found');
  }

  // Check dist as well if dist exists
  if (fs.existsSync(path.join(ROOT_DIR, 'dist'))) {
    const distIconPath = path.join(ROOT_DIR, 'dist', iconName);
    if (fs.existsSync(distIconPath)) {
      const distStats = fs.statSync(distIconPath);
      if (distStats.size > 0) {
        pass(`dist/${iconName} exists with non-zero size`, `${distStats.size} bytes`);
      } else {
        fail(`dist/${iconName} exists with non-zero size`, 'File size is 0 bytes');
      }
    } else {
      fail(`dist/${iconName} exists in dist/`, 'File not found');
    }
  }
}

// -----------------------------------------------------------------------------
// SUMMARY & EXIT CODE
// -----------------------------------------------------------------------------
console.log('\n----------------------------------------');
console.log(`PWA Health Summary: ${passedTests}/${totalTests} checks passed (${failedTests} failures)`);
console.log('----------------------------------------');

if (failedTests > 0) {
  console.error(`\x1b[31mPWA Verification FAILED with ${failedTests} error(s).\x1b[0m`);
  process.exit(1);
} else {
  console.log(`\x1b[32m✔ All ${passedTests} PWA health and compliance tests PASSED cleanly.\x1b[0m\n`);
  process.exit(0);
}
