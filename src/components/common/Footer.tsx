import React from 'react';
import { SwiftKitHubLockup } from './BrandIcons';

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
    <footer className="bg-white border-t border-[#EAE7F5] text-[#5E5B70] mt-auto">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pb-10 border-b border-[#EAE7F5]">
          <div>
            <h2 className="text-[13px] font-semibold text-[#110E1B] mb-3.5">
              Marketplace &amp; gateway fees
            </h2>
            <ul className="space-y-2.5 text-[13px] font-body font-normal">
              {MARKETPLACE_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    className="text-[#5E5B70] hover:text-[#6929EC] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[13px] font-semibold text-[#110E1B] mb-3.5">
              Tariffs, margin &amp; audits
            </h2>
            <ul className="space-y-2.5 text-[13px] font-body font-normal">
              {TARIFF_AND_PROFIT_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    className="text-[#5E5B70] hover:text-[#6929EC] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[13px] font-semibold text-[#110E1B] mb-3.5">
              Verification &amp; legal
            </h2>
            <ul className="space-y-2.5 text-[13px] font-body font-normal">
              {TRUST_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    className="text-[#5E5B70] hover:text-[#6929EC] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[12px] font-body text-[#86829A]">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/"
              aria-label="SwiftKitHub Home"
              className="inline-flex items-center hover:opacity-90 transition-opacity shrink-0"
            >
              <SwiftKitHubLockup size="sm" />
            </a>
            <p>
              &copy; 2026 SwiftKitHub · Built by{' '}
              <a
                href="https://muhammadjunaid.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#5E5B70] hover:text-[#6929EC] underline underline-offset-2 transition-colors"
              >
                Muhammad Junaid
              </a>
            </p>
          </div>
          <p>100% client-side calculations</p>
        </div>
      </div>
    </footer>
  );
};
