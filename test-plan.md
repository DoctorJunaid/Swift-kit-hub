Plan:
1.  **Update `src/config/categories.ts`**:
    *   Change `status: 'coming-soon'` to `status: 'live'` for the `merge-split-pdf` tool.
    *   Update the name from "Merge and Split PDFs" to "Split PDF Online" to match the prompt's intent. Or keep as is, but ensuring it maps correctly. I'll just change `merge-split-pdf` to `split-pdf` and modify the path to `/split-pdf`, since the prompt says "Build the 'Split PDF Online' tool for the PDF & Documents suite".
    *   Let's check if `split-pdf` is requested, wait: "Build the "Split PDF Online" tool for the PDF & Documents suite matching our exact design system and indigo/violet suite theme. Allow users to upload a PDF client-side, preview page count, extract specific page ranges (e.g., 1-3, 5), split every N pages, or burst into single-page PDFs with instant download."
    *   I'll change the id from `merge-split-pdf` to `split-pdf`. Update path to `/split-pdf`. Name: "Split PDF Online".

2.  **Update `src/config/routesData.js`**:
    *   Add a new route object for `split-pdf` to `ALL_ROUTES`. This is required for `App.tsx` matching and SEO.
    *   Include `title`, `metaDescription`, `h1`, `subtitle`, `targetKeyword`, `badge`, `category` ('core' or 'platform' or 'guide').

3.  **Update `src/lib/tools-registry.ts`**:
    *   Add the `split-pdf` tool to `ALL_REGISTRY_TOOLS`. Make sure the icon logic matches.

4.  **Create the Component (`src/components/pages/pdf/SplitPdfPage.tsx`)**:
    *   Create a page matching the "exact design system".
    *   It will have a file upload UI.
    *   Use `pdf-lib` (already installed!) to process PDFs client-side.
    *   Support features: preview page count, extract page ranges, split every N pages, burst into single-page PDFs.
    *   Generate a zip file (need `jszip`) if there are multiple output PDFs, or handle single PDF downloads. Wait, `jszip` isn't installed. Let's see if we can use it or just trigger multiple downloads, or install `jszip`.

5.  **Update `src/App.tsx`**:
    *   Import `SplitPdfPage`.
    *   Add routing logic in `App.tsx` to handle `activeRoute.slug === 'split-pdf'`.

6.  **Verify & Testing**:
    *   Lint, typecheck, build.
