const fs = require('fs');
const path = './src/App.tsx';
let content = fs.readFileSync(path, 'utf8');

const importTarget = `import { ShippingCostCalculatorPage } from './components/pages/ShippingCostCalculatorPage';`;
const importReplace = `import { ShippingCostCalculatorPage } from './components/pages/ShippingCostCalculatorPage';\nimport { SitemapXmlValidatorPage } from './components/pages/SitemapXmlValidatorPage';`;
content = content.replace(importTarget, importReplace);

const routeTarget = `      ) : activeRoute.slug === 'shipping-cost-fee-calculator' ? (
        <main className="flex-1 w-full">
          <ShippingCostCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>`;
const routeReplace = `      ) : activeRoute.slug === 'shipping-cost-fee-calculator' ? (
        <main className="flex-1 w-full">
          <ShippingCostCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'sitemap-xml-validator' ? (
        <main className="flex-1 w-full">
          <SitemapXmlValidatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>`;

content = content.replace(routeTarget, routeReplace);
fs.writeFileSync(path, content);
