import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Add import
import_stmt = "import { TikTokAdsPerformanceCalculatorPage } from './components/pages/TikTokAdsPerformanceCalculatorPage';\nimport { MetaTagGeneratorPage } from './components/pages/MetaTagGeneratorPage';"
content = re.sub(r"import \{ TikTokAdsPerformanceCalculatorPage \} from '\./components/pages/TikTokAdsPerformanceCalculatorPage';", import_stmt, content)

# Add route condition
route_cond = """) : activeRoute.slug === 'tiktok-ads-performance-calculator' ? (
        <main className="flex-1 w-full">
          <TikTokAdsPerformanceCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'meta-tag-checker' ? (
        <main className="flex-1 w-full">
          <MetaTagGeneratorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>"""
content = content.replace(") : activeRoute.slug === 'tiktok-ads-performance-calculator' ? (\n        <main className=\"flex-1 w-full\">\n          <TikTokAdsPerformanceCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />\n        </main>", route_cond)


with open('src/App.tsx', 'w') as f:
    f.write(content)
