# E-Commerce Profit, Platform Fee & Break-Even ROAS Calculator Hub

A high-performance, deterministic e-commerce unit economics and break-even ROAS calculator supporting 18 routes, official 2026 fee schedules, and 100% client-side execution.

## Features

- **18 Programmatic Routes**: Universal Hub, TikTok Shop US/UK, Shopify, Etsy, Stripe, Lemon Squeezy vs Gumroad, PayPal, Dropshipping, Compare All Fees, Ecommerce Formulas Guide, and Trust/Legal routes.
- **Deterministic Financial Engine**: Exact fee schedules for 2026 with 21/21 passing mathematical unit tests.
- **Clean Minimalist Fintech UI**: Built with React 18, Vite, Tailwind CSS, and Inter typography (`tabular-nums` for precision alignment).
- **Static Multi-Page Pre-rendering**: 100% pre-rendered static HTML with JSON-LD structured schemas (`SoftwareApplication`, `FAQPage`) and SEO compliance.

## Quick Start

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Build for production and pre-render 18 static routes
npm run build && node scripts/prerender.mjs

# Serve production build locally
node scripts/serve-dist.mjs
```

## Verification

```bash
# Run math engine tests
node scripts/verify-math.mjs

# Run interactive state verification
node scripts/verify-interactive-state.mjs

# Run 203-point technical SEO and compliance audit
node scripts/audit-seo.mjs
```
