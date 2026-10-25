const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Add import
const importStatement = "import { PdfToImagesPage } from './components/pages/PdfToImagesPage';\n";
code = code.replace(
  "import { TikTokAdsPerformanceCalculatorPage } from './components/pages/TikTokAdsPerformanceCalculatorPage';",
  "import { TikTokAdsPerformanceCalculatorPage } from './components/pages/TikTokAdsPerformanceCalculatorPage';\n" + importStatement
);

// Add to excluded universal calc pages
code = code.replace(
  "'tiktok-ads-performance-calculator',",
  "'tiktok-ads-performance-calculator',\n      'pdf-to-images',"
);

// Add route rendering
const renderCode = `      ) : activeRoute.slug === 'pdf-to-images' ? (
        <main className="flex-1 w-full">
          <PdfToImagesPage route={activeRoute} />
        </main>
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 sm:pt-6 sm:pb-12">`;
code = code.replace(
  "      ) : (\n        <main className=\"flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 sm:pt-6 sm:pb-12\">",
  renderCode
);

fs.writeFileSync('src/App.tsx', code);
