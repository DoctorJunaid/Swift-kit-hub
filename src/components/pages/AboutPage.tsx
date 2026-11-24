import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface AboutProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

const SOURCE_REGISTRY = [
  {
    schedule: 'US CBP Section 321 & USITC HTS',
    path: '/us-cbp-de-minimis-800-suspension-calculator',
    name: 'U.S. Customs E-Commerce Guidance',
    url: 'https://www.cbp.gov/trade/basic-import-export/e-commerce',
    date: 'Nov 19, 2027',
  },
  {
    schedule: 'EU IOSS & Low-Value Parcel Duty',
    path: '/eu-3-euro-low-value-parcel-duty-ioss',
    name: 'European Commission IOSS Portal',
    url: 'https://vat-one-stop-shop.ec.europa.eu/',
    date: 'Nov 19, 2027',
  },
  {
    schedule: 'Etsy Seller Fees & Payments',
    path: '/etsy-fee-calculator',
    name: 'Etsy Legal — Fees & Payments Policy',
    url: 'https://www.etsy.com/legal/fees/',
    date: 'Nov 19, 2027',
  },
  {
    schedule: 'Shopify Subscription & Gateways',
    path: '/shopify-fee-calculator',
    name: 'Shopify Official Pricing Schedule',
    url: 'https://www.shopify.com/pricing',
    date: 'Nov 19, 2027',
  },
  {
    schedule: 'TikTok Shop US & UK Seller Centers',
    path: '/tiktok-shop-fee-calculator-us',
    name: 'TikTok Shop US Seller Center',
    url: 'https://seller-us.tiktok.com/',
    date: 'Nov 19, 2027',
  },
  {
    schedule: 'Stripe & PayPal Merchant Fees',
    path: '/stripe-fee-calculator',
    name: 'Stripe Official Pricing',
    url: 'https://stripe.com/pricing',
    date: 'Nov 19, 2027',
  },
];

export const AboutPage: React.FC<AboutProps> = ({ route }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  return (
    <div className="space-y-8 text-left text-[#110E1B]">
      <Breadcrumbs
        items={[
          { label: 'Home', path: '/' },
          { label: 'About' },
        ]}
        className="text-[11px] mb-2 text-[#86829A]"
      />

      <div className="bg-white rounded-[20px] p-6 sm:p-10 border border-[#110E1B]/[0.08] shadow-[0_2px_8px_rgba(17,14,27,0.03)] space-y-8 text-xs sm:text-sm text-[#5E5B70] leading-relaxed">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-[#110E1B] tracking-tight mb-2">
            About SwiftKitHub
          </h1>
          <p className="text-sm sm:text-base text-[#5E5B70] max-w-2xl leading-relaxed">
            An independent financial engineering workbench built for online merchants, cross-border sellers, and media buyers. Transparent math, zero server storage, and zero paywalls.
          </p>
        </div>

        {/* Methodology & Architectural Integrity (No Cards) */}
        <section className="space-y-3 pt-6 border-t border-[#110E1B]/[0.06]">
          <h2 className="text-lg font-display font-medium text-[#110E1B]">
            Methodology &amp; Architectural Integrity
          </h2>
          <p>
            Online sellers routinely lose significant operating margin to unmodeled deductions, shifting payment spreads, and customs changes. SwiftKitHub provides transparent, deterministic modeling engineered around three core technical commitments:
          </p>
          <ul className="space-y-2.5 pt-1">
            <li className="flex items-start gap-2">
              <span className="font-semibold text-[#110E1B] shrink-0">•</span>
              <div>
                <strong className="text-[#110E1B]">Primary-Source Verification:</strong> Fee presets and customs tariff brackets are audited monthly against published official documentation, including CBP Section 321, USITC HTS codes, European Union IOSS directives, and official merchant terms across Etsy, Shopify, TikTok Shop, Stripe, and PayPal.
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold text-[#110E1B] shrink-0">•</span>
              <div>
                <strong className="text-[#110E1B]">Automated Mathematical Validation:</strong> Every deployment runs an automated test suite of 478 unit tests validating cent-level fee tiers, statutory caps (such as Etsy&apos;s $100 Offsite Ads ceiling), and reverse target-profit solvers under diverse order values and currency regimes.
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-semibold text-[#110E1B] shrink-0">•</span>
              <div>
                <strong className="text-[#110E1B]">Zero-Storage Client-Side Execution:</strong> Calculations execute 100% inside your browser&apos;s local JavaScript runtime. No retail prices, supplier costs, profit numbers, or uploaded payout statement CSV files are ever transmitted to remote servers or stored in any database.
              </div>
            </li>
          </ul>
        </section>

        {/* Creator & Maintainer */}
        <section className="space-y-3 pt-6 border-t border-[#110E1B]/[0.06]">
          <h2 className="text-lg font-display font-medium text-[#110E1B]">
            Built by Muhammad Junaid
          </h2>
          <p>
            SwiftKitHub is engineered and maintained by Full-Stack Engineer <strong>Muhammad Junaid</strong> (<a href="https://muhammadjunaid.dev" target="_blank" rel="noopener noreferrer" className="text-[#6929EC] underline hover:text-[#5B1FD6]">muhammadjunaid.dev</a> • <a href="https://github.com/DoctorJunaid" target="_blank" rel="noopener noreferrer" className="text-[#6929EC] underline hover:text-[#5B1FD6]">GitHub</a>). Built to provide digital businesses with reliable, private, and deterministic financial instruments without ad bloat, paywalls, or forced account registrations.
          </p>
        </section>

        {/* 2027 Primary Documentation & Source Registry */}
        <section className="space-y-3 pt-6 border-t border-[#110E1B]/[0.06]">
          <h2 className="text-lg font-display font-medium text-[#110E1B]">
            2027 Primary Documentation &amp; Source Registry
          </h2>
          <p className="text-xs text-[#86829A]">
            Official regulatory, customs, and platform fee policies referenced by SwiftKitHub calculators:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#110E1B]/[0.08] text-[11px] font-mono uppercase tracking-wider text-[#86829A]">
                  <th className="py-2.5 pr-4 font-medium">Platform / Schedule</th>
                  <th className="py-2.5 pr-4 font-medium">Official Reference</th>
                  <th className="py-2.5 font-medium">Audited</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#110E1B]/[0.04] text-[#5E5B70]">
                {SOURCE_REGISTRY.map((src, i) => (
                  <tr key={i}>
                    <td className="py-2.5 pr-4 font-medium text-[#110E1B]">
                      <a href={src.path} className="text-[#110E1B] hover:text-[#6929EC] underline">
                        {src.schedule}
                      </a>
                    </td>
                    <td className="py-2.5 pr-4">
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#6929EC] underline hover:text-[#5B1FD6]"
                      >
                        {src.name}
                      </a>
                    </td>
                    <td className="py-2.5 font-mono text-[11px] text-[#86829A]">{src.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="space-y-4 pt-6 border-t border-[#110E1B]/[0.06]">
          <h2 className="text-lg font-display font-medium text-[#110E1B]">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-[#110E1B]/[0.06]">
            {route.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx} className="py-3">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between text-left py-1 text-xs sm:text-sm font-medium text-[#110E1B] hover:text-[#6929EC] transition-colors gap-4"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#86829A] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#86829A] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs sm:text-sm text-[#5E5B70] leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
