# SwiftKitHub Responsive Architecture (`<1024px` Mobile & Tablet Spec)

SwiftKitHub is engineered as a **mobile-first client-side utility workbench** with editorial polish. Below `1024px`, the layout transitions from desktop grids into purpose-built touch patterns: horizontal snap rails, segmented controls, compact ranked rows, progressive-disclosure accordions, drag-to-dismiss bottom sheets, and thumb-zone sticky bars.

---

## 1. Breakpoint & Token System

Defined in [`src/styles/tokens.css`](file:///run/media/cause/74E859CBE8598BEC/Web-Projects/ROAS%20&%20Ad%20Profit%20Calculator/src/styles/tokens.css):

| Token | Value | Target Viewports | Primary Mode |
|---|---|---|---|
| `--bp-sm` | `480px` | `360px – 479px` (Phones portrait) | Single-column canvas, horizontal snap rails, bottom sheets, fixed 5-tab bar |
| `--bp-md` | `768px` | `768px – 1023px` (Tablets portrait / mini) | 2-column editorial grids, 360px left slide-over drawer, hybrid touch (`≥44px` targets) |
| `--bp-lg` | `1024px` | `1024px – 1279px` (Tablets landscape / laptops) | 12-column Bento catalog, 4-column Most-Used, hero widget snap rail below `1280px` |
| `--bp-xl` | `1280px` | `≥1280px` (Desktop workbench) | Full 12-column Bento + 4 floating hero workbench widgets |

### Fluid Typography Tokens
- `--fs-hero`: `clamp(2.25rem, 1.2rem + 5.2vw, 5.15rem)` (`40px` @ `390px` → `64px` @ `768px` → capped on desktop)
- `--fs-h2`: `clamp(1.875rem, 1.3rem + 2.6vw, 3.6rem)` (`30px` @ `390px` → `44px` @ `768px` → `58px` @ `1280px`)
- `--fs-lead`: `clamp(1rem, 0.9rem + 0.5vw, 1.25rem)` (`16px` @ `390px` → `19px` @ `768px`)
- `--fs-label`: `max(11px, 0.6875rem)` (Hard floor of `11px` for all mono eyebrows, badges, and tags)
- **Inputs**: Always `16px` (`text-base`) minimum with `inputMode="decimal"` to prevent iOS Safari auto-zoom on focus.

---

## 2. Section-by-Section Responsive Pattern Map

| Section | Phone (`<768px`) | Tablet (`768px – 1023px`) | Desktop (`≥1024px`) |
|---|---|---|---|
| **Top Header** (`Header.tsx`) | `56px` height, hides on scroll-down / reveals on scroll-up, wordmark hidden `<360px`, `44×44px` Search + Pinned + Menu triggers | `60px` height, currency selector, Search trigger, 360px left slide-over drawer | Sticky dark workbench bar with `Home`, `Categories` mega-dropdown, `All Tools`, `Platform Fees`, `⌘K` search |
| **Bottom Navigation** (`BottomTabBar`) | Fixed `60px + env(safe-area-inset-bottom)` 5-tab bar (`Home`, `Suites`, raised yellow `Search`, `Pinned` badge, `Fees`), auto-hides when virtual keyboard opens | Hidden (`md:hidden`) | Hidden (`md:hidden`) |
| **Hero & Quick-Calc** (`HeroSection.tsx`) | Content-driven height, `40px` 3-line headline, full-width 3-segment preset control (`TikTok / Shopify / Etsy`), 2×2 `52px` decimal inputs, `44px` result readout + `48px` Full Audit CTA, 4-card horizontal `SnapRail` below CTAs | `64px` headline, centered `680px` Quick-Calc card, 2-row horizontal `SnapRail` for the 4 hero widgets | Full workbench hero with 4 corner floating cards (`≥1280px`) |
| **Continue Where You Left Off** (`HomePage.tsx`) | Segmented control (`Starter / Pinned / Recent`) + horizontal `SnapRail` (`w-[78vw] max-w-[280px]`, black `#111113` card with `#FFC21A` yellow text, inverting on tap) | 2×2 grid of black/yellow cards | 4-column row of black/yellow cards |
| **Filter Pill Bar** (`WorkbenchCards.tsx`) | Sticky below top bar (`top-14`), horizontal momentum scroll with edge fade mask, auto-centers active pill, `44×44px` `"Suites"` button opening `CategoryBottomSheet` | Sticky `top-[60px]`, horizontal scroll + `"Suites"` sheet trigger | Sticky bar with desktop scroll arrows |
| **10 Tool Suites** (`HomePage.tsx`) | **3-Tier Architecture**: Tier 1 Featured 2 suites in horizontal `SnapRail` (`86vw`), Tier 2 remaining 8 suites in 2-col `MiniSuiteTile` grid (opens `CategoryBottomSheet`), Tier 3 toggleable single-column `AccordionRow` list | 2-column Bento grid (`md:col-span-6`, `md:last:odd:col-span-12` so the last odd card spans full width) | 12-column Bento grid (Row 1 = 6-col Featured, Rows 2+ = 4-col Standard) |
| **Most-Used Right Now** (`HomePage.tsx`) | Ranked vertical `CompactListRow` (`74px` height, shows top 5 + `"See All 8 Ranked Instruments →"` button) | 2-column grid of `MostUsedCard`s with 2-line formula support | 4-column grid of `MostUsedCard`s with yellow hover state |
| **Built for How You Work** (`HomePage.tsx`) | Scrollable persona pill bar + horizontal `SnapRail` of 4 workflow step cards | 2×2 grid of step cards | 4-column row of step cards |
| **2026 Platform Fee Ledger** (`HomePage.tsx`) | Expandable per-platform `AccordionRow` cards showing effective fee badge in header and full rate breakdown + `"Model Profit"` CTA inside | Sortable table with yellow hover | Full 6-column sortable table with yellow column/row hover |
| **Why Every Tool Runs Locally** (`HomePage.tsx`) | 3-step horizontal `SnapRail` (`01 OPEN`, `02 INPUT`, `03 AUDIT`) + dark Browser Sandbox Inspector card | 3-column step grid + Sandbox card | 7-col / 5-col split architecture |
| **FAQ** (`HomePage.tsx`) | Smooth `grid-template-rows` `AccordionRow` (`56px` touch header) | Smooth `AccordionRow` | 5-col / 7-col split with `AccordionRow` |
| **Footer** (`Footer.tsx`) | Collapsible accordion link sections + `44px` `"Top ↑"` button + safe-area bottom padding | 3-column link directory | 5-column link directory + giant edge-bleeding wordmark |
| **Individual Tool Pages** (`UniversalCalculator.tsx`) | Single-column `48px` decimal inputs (`16px` font) + fixed `StickyResultBar` at bottom (`Net Profit`, `BE ROAS`, and `"Details ↑"` opening full breakdown `BottomSheet`) | 2-column input grid + full comparison breakdown | 4-column input bar + 12-column split comparison & waterfall |

---

## 3. Touch, Gesture & Accessibility Standards

1. **Hit Targets**: Every interactive button, bookmark pin, tab, and link row on `<1024px` meets a minimum `44×44px` hit target (`--tap: 44px`).
2. **Zero Horizontal Overflow**: `html, body` enforce `overflow-x: clip`, and all horizontal carousels use `SnapRail` with negative margin bleed (`-mx-4 px-4`) contained within their parent section.
3. **Keyboard-Aware Chrome**: `BottomTabBar` listens to `window.visualViewport` resize events and automatically hides when the mobile virtual keyboard opens so inputs are never obstructed.
4. **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables spring transforms and collapses transitions to instant state changes.

---

## 4. How to Add a New Tool or Section Responsively

1. **Register the Tool**: Add the tool metadata to `src/config/categories.ts` and `src/lib/tools-registry.ts`. It will automatically appear in `CategoryBottomSheet`, `CommandPalette`, `SuiteCard`, and `MiniSuiteTile`.
2. **Use Mobile Primitives**: Import layout primitives from [`src/components/mobile/MobilePrimitives.tsx`](file:///run/media/cause/74E859CBE8598BEC/Web-Projects/ROAS%20&%20Ad%20Profit%20Calculator/src/components/mobile/MobilePrimitives.tsx):
   - Use `<SnapRail />` instead of stacking 3+ promotional or step cards vertically on `<768px`.
   - Use `<SegmentedControl />` for 2–4 mode switches.
   - Use `<AccordionRow />` for dense tabular or FAQ disclosures on `<768px`.
   - Use `<StickyResultBar />` on calculator pages so the live output remains visible while editing inputs.
3. **Verify Across Viewports**: Run `node scripts/verify-mobile-responsive.mjs` to assert zero horizontal scroll, `≥11px` minimum font size, and `≥44px` touch targets across `360px, 390px, 430px, 744px, 820px, 1024px`.
