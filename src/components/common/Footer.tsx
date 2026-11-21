import React from 'react';

const MARKETPLACE_LINKS = [
  { label: 'Etsy Fee Calculator', path: '/etsy-fee-calculator' },
  { label: 'Shopify Plan & Fee Calculator', path: '/shopify-fee-calculator' },
  { label: 'TikTok Shop US Fees', path: '/tiktok-shop-fee-calculator-us' },
  { label: 'TikTok Shop UK Fees & VAT', path: '/tiktok-shop-fee-calculator-uk' },
  { label: 'Amazon FBA Low-Inventory Fee', path: '/amazon-fba-low-inventory-fee-calculator' },
  { label: 'Stripe Fee Calculator', path: '/stripe-fee-calculator' },
  { label: 'PayPal Fee Calculator', path: '/paypal-fee-calculator' },
  { label: 'Stripe vs Lemon Squeezy vs Polar', path: '/stripe-vs-lemon-squeezy-vs-polar-mor' },
];

const TARIFF_AND_PROFIT_LINKS = [
  { label: 'US CBP De Minimis ($800) Tariff', path: '/us-cbp-de-minimis-800-suspension-calculator' },
  { label: 'EU Parcel Duty & IOSS', path: '/eu-3-euro-low-value-parcel-duty-ioss' },
  { label: 'Product Margin & Markup', path: '/product-margin-calculator' },
  { label: 'Break-Even ROAS Calculator', path: '/break-even-roas-calculator' },
  { label: 'Payout Statement CSV Auditor', path: '/payout-statement-auditor' },
];

const TRUST_LINKS = [
  { label: 'About & Primary Sources', path: '/about' },
  { label: 'Privacy Policy', path: '/privacy-policy' },
  { label: 'Terms of Service', path: '/terms-of-service' },
  { label: 'Contact', path: '/contact' },
];

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600 mt-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pb-8 border-b border-slate-200">
          <div>
            <h2 className="text-xs font-semibold text-slate-900 mb-3">
              Marketplace &amp; gateway fees
            </h2>
            <ul className="space-y-2 text-xs">
              {MARKETPLACE_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    className="text-slate-600 hover:text-emerald-700 transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-slate-900 mb-3">
              Tariffs, margin &amp; audits
            </h2>
            <ul className="space-y-2 text-xs">
              {TARIFF_AND_PROFIT_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    className="text-slate-600 hover:text-emerald-700 transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-slate-900 mb-3">
              Verification &amp; legal
            </h2>
            <ul className="space-y-2 text-xs">
              {TRUST_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    className="text-slate-600 hover:text-emerald-700 transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            &copy; 2026 SwiftKitHub · Built by{' '}
            <a
              href="https://muhammadjunaid.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-700 hover:text-emerald-700 underline underline-offset-2 transition-colors"
            >
              Muhammad Junaid
            </a>
          </p>
          <p>All calculations run locally inside your browser.</p>
        </div>
      </div>
    </footer>
  );
};
