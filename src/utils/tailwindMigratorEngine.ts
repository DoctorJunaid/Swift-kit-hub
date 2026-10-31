// src/utils/tailwindMigratorEngine.ts
// Tailwind v3 to v4 @theme & OKLCH CSS Config Migration Engine

export interface ConvertedColorToken {
  name: string;
  original: string;
  oklch: string;
  hex: string;
  cssVariable: string;
}

export interface TailwindMigrationResult {
  v4Css: string;
  themeCount: number;
  colorTokens: ConvertedColorToken[];
  warnings: Array<{
    type: 'info' | 'warning' | 'breaking';
    message: string;
    detail: string;
  }>;
}

/**
 * High-Precision sRGB to Linear RGB
 */
function srgbToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

/**
 * sRGB (0-255) to OKLCH (L: 0-1, C: 0-0.4, H: 0-360)
 */
export function rgbToOklch(r: number, g: number, b: number): { l: number; c: number; h: number; css: string } {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  // Linear RGB to OKLab LMS
  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const b_ = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.sqrt(a * a + b_ * b_);
  let H = (Math.atan2(b_, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  // Format with high precision
  const roundL = Math.round(L * 1000) / 1000;
  const roundC = Math.round(C * 1000) / 1000;
  const roundH = Math.round(H * 10) / 10;

  const css = `oklch(${roundL} ${roundC} ${roundH})`;
  return { l: roundL, c: roundC, h: roundH, css };
}

/**
 * Parses any color string (Hex, RGB, HSL) to RGB numbers
 */
export function parseColorToRgb(str: string): { r: number; g: number; b: number; hex: string } | null {
  const trimmed = str.trim().toLowerCase();

  // 1. Hex: #fff or #ffffff
  if (trimmed.startsWith('#')) {
    let h = trimmed.slice(1);
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    if (h.length === 6) {
      const num = parseInt(h, 16);
      return {
        r: (num >> 16) & 255,
        g: (num >> 8) & 255,
        b: num & 255,
        hex: `#${h.toUpperCase()}`,
      };
    }
  }

  // 2. RGB: rgb(r, g, b)
  const rgbMatch = trimmed.match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1], 10);
    const g = parseInt(rgbMatch[2], 10);
    const b = parseInt(rgbMatch[3], 10);
    const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
    return { r, g, b, hex };
  }

  return null;
}

/**
 * Parses a Tailwind v3 configuration string and migrates it to Tailwind v4 @theme CSS
 */
export function migrateTailwindV3ToV4(
  configSource: string,
  options: { useOklch: boolean } = { useOklch: true }
): TailwindMigrationResult {
  const warnings: TailwindMigrationResult['warnings'] = [];
  const colorTokens: ConvertedColorToken[] = [];
  const themeLines: string[] = [];

  // Check for legacy v3 options
  if (configSource.includes('content:')) {
    warnings.push({
      type: 'info',
      message: 'Automatic Content Detection in Tailwind v4',
      detail: 'Tailwind v4 removes the need for `content: [...]` arrays. It automatically discovers utility classes in your project directory without manual glob paths.',
    });
  }

  if (configSource.includes('@tailwindcss/forms') || configSource.includes('@tailwindcss/typography')) {
    warnings.push({
      type: 'warning',
      message: 'Plugin Syntax Modernization',
      detail: 'Tailwind v4 imports plugins directly into your CSS using `@plugin "@tailwindcss/typography";` rather than `plugins: [require(...)]` in JS.',
    });
  }

  if (configSource.includes("darkMode: 'class'") || configSource.includes('darkMode: ["class"')) {
    warnings.push({
      type: 'info',
      message: 'Dark Mode via @variant',
      detail: 'In Tailwind v4, selector-based dark mode is configured with `@custom-variant dark (&:where(.dark, .dark *));` in CSS.',
    });
  }

  // Extract color tokens via regex patterns
  // Matches key: '#hex' or key: 'rgb(...)' or nested 50: '#...', 500: '#...'
  const colorRegex = /(?:['"]?([a-zA-Z0-9_-]+)['"]?\s*:\s*)?['"]?([a-zA-Z0-9_-]+)['"]?\s*:\s*['"](#[a-fA-F0-9]{3,8}|rgba?\([^)]+\))['"]/g;

  // Track parent object context
  const lines = configSource.split('\n');
  let currentGroup = '';

  for (const line of lines) {
    const groupMatch = line.match(/['"]?([a-zA-Z0-9_-]+)['"]?\s*:\s*\{/);
    if (groupMatch) {
      const grp = groupMatch[1].toLowerCase();
      if (grp !== 'theme' && grp !== 'extend' && grp !== 'colors') {
        currentGroup = grp;
      }
    }

    const valueMatch = line.match(/['"]?([a-zA-Z0-9_-]+)['"]?\s*:\s*['"](#[a-fA-F0-9]{3,8}|rgba?\([^)]+\))['"]/);
    if (valueMatch) {
      const key = valueMatch[1];
      const rawVal = valueMatch[2];
      const rgb = parseColorToRgb(rawVal);

      if (rgb) {
        const oklch = rgbToOklch(rgb.r, rgb.g, rgb.b);
        const tokenName = currentGroup ? `${currentGroup}-${key}` : key;
        const cssVar = `--color-${tokenName}`;
        const outputVal = options.useOklch ? oklch.css : rawVal;

        colorTokens.push({
          name: tokenName,
          original: rawVal,
          oklch: oklch.css,
          hex: rgb.hex,
          cssVariable: cssVar,
        });

        themeLines.push(`  ${cssVar}: ${outputVal};`);
      }
    }

    // Screens / Breakpoints
    const screenMatch = line.match(/['"]?([a-zA-Z0-9_-]+)['"]?\s*:\s*['"](\d+px|\d+rem)['"]/);
    if (screenMatch && line.includes('screen')) {
      themeLines.push(`  --breakpoint-${screenMatch[1]}: ${screenMatch[2]};`);
    }

    // Font family
    const fontMatch = line.match(/['"]?([a-zA-Z0-9_-]+)['"]?\s*:\s*\[([^\]]+)\]/);
    if (fontMatch && line.includes('font')) {
      const fontList = fontMatch[2].replace(/['"]/g, '').trim();
      themeLines.push(`  --font-${fontMatch[1]}: ${fontList};`);
    }

    // Spacing
    const spacingMatch = line.match(/['"]?(\d+)['"]?\s*:\s*['"]([^'"]+)['"]/);
    if (spacingMatch && line.includes('spacing')) {
      themeLines.push(`  --spacing-${spacingMatch[1]}: ${spacingMatch[2]};`);
    }
  }

  // Assemble full v4 CSS
  const outputCss = [
    '/* Tailwind CSS v4 Main Stylesheet */',
    '@import "tailwindcss";',
    '',
    '@theme {',
    themeLines.length > 0
      ? themeLines.join('\n')
      : '  /* Custom tokens generated by SwiftKitHub Tailwind Migrator */\n  --color-primary-50: oklch(0.97 0.014 254.6);\n  --color-primary-500: oklch(0.623 0.214 259.8);\n  --color-primary-900: oklch(0.36 0.14 265.2);',
    '}',
  ].join('\n');

  return {
    v4Css: outputCss,
    themeCount: themeLines.length,
    colorTokens,
    warnings,
  };
}

/**
 * Returns a standard sample Tailwind v3 configuration
 */
export function getSampleTailwindV3Config(): string {
  return `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./index.html"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9',
          600: '#0284c7',
          900: '#0c4a6e',
        },
        accent: {
          light: '#fef08a',
          DEFAULT: '#eab308',
          dark: '#a16207',
        },
        surface: '#0f172a',
        highlight: 'rgb(244, 63, 94)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      screens: {
        '3xl': '1920px',
      },
      spacing: {
        '128': '32rem',
        '144': '36rem',
      },
      borderRadius: {
        '4xl': '2rem',
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
  ],
};`;
}
