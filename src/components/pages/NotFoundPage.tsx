import React, { useState } from 'react';
import { Search, Home, ArrowRight, Compass, Wrench, Sparkles, Layers } from 'lucide-react';

export interface NotFoundPageProps {
  onOpenCommandPalette?: (initialQuery?: string) => void;
  onOpenCategorySheet?: (categoryId?: string | null) => void;
}

export interface PopularToolItem {
  name: string;
  path: string;
  category: string;
  description: string;
  badge: string;
}

export const POPULAR_TOOLS: PopularToolItem[] = [
  {
    name: 'US CBP De Minimis ($800) Tariff',
    path: '/us-cbp-de-minimis-800-suspension-calculator',
    category: '2026 Tariffs',
    description: 'Estimate ad valorem & per-item landed import duties after Section 321 suspension.',
    badge: '2026 Tariff',
  },
  {
    name: 'EU €3 Parcel & IOSS Duty',
    path: '/eu-3-euro-low-value-parcel-duty-ioss',
    category: '2026 Tariffs',
    description: 'Calculate July 2026 €3 fixed customs duties and IOSS VAT on EU imports.',
    badge: '2026 EU Law',
  },
  {
    name: 'Etsy Seller Fee Calculator',
    path: '/etsy-fee-calculator',
    category: 'Marketplace Fees',
    description: 'Break down $0.20 listing, 6.5% transaction, payment processing, and Offsite Ads.',
    badge: 'Popular',
  },
  {
    name: 'Shopify Fee Calculator',
    path: '/shopify-fee-calculator',
    category: 'Storefront Fees',
    description: 'Compare Basic, Grow, Advanced & Plus rates plus third-party gateway fees.',
    badge: 'Essential',
  },
  {
    name: 'TikTok Shop US Fee Calculator',
    path: '/tiktok-shop-fee-calculator-us',
    category: 'Social Commerce',
    description: 'Model 6% referral commission, FBT fulfillment, and creator affiliate payouts.',
    badge: 'High Margin Impact',
  },
  {
    name: 'Product Margin Calculator',
    path: '/product-margin-calculator',
    category: 'Unit Economics',
    description: 'Calculate gross & net profit margins, markup, and breakeven retail prices.',
    badge: 'Core Math',
  },
  {
    name: 'Break-Even ROAS Calculator',
    path: '/break-even-roas-calculator',
    category: 'Ad Economics',
    description: 'Calculate minimum ROAS floor needed to cover COGS, fees, and ad spend.',
    badge: 'Core Math',
  },
  {
    name: 'Payout Statement Auditor',
    path: '/payout-statement-auditor',
    category: 'Reconciliation',
    description: 'Audit merchant CSV settlement exports offline in your browser with zero uploads.',
    badge: 'Client-Side',
  },
];

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  onOpenCommandPalette,
  onOpenCategorySheet,
}) => {
  const [searchFilter, setSearchFilter] = useState('');

  const filteredTools = searchFilter.trim()
    ? POPULAR_TOOLS.filter(
        (t) =>
          t.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
          t.description.toLowerCase().includes(searchFilter.toLowerCase()) ||
          t.category.toLowerCase().includes(searchFilter.toLowerCase())
      )
    : POPULAR_TOOLS;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onOpenCommandPalette) {
      onOpenCommandPalette(searchFilter);
    } else {
      window.location.href = `/tools?q=${encodeURIComponent(searchFilter)}`;
    }
  };

  return (
    <main
      className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full text-left text-[#110E1B]"
      role="main"
      aria-labelledby="not-found-heading"
    >
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#F4F1FF] text-[#6929EC] border border-[#DDD6F3] mb-4">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Error 404 • Resource Not Found</span>
        </div>

        <h1
          id="not-found-heading"
          className="text-4xl sm:text-5xl font-display font-medium tracking-tight text-[#110E1B] mb-4"
        >
          404: Page Not Found
        </h1>

        <p className="text-[#5E5B70] text-base sm:text-lg leading-relaxed mb-8">
          The tool or resource you are looking for does not exist, was renamed, or has moved. SwiftKitHub offers verified client-side seller calculators running 100% in your browser.
        </p>

        {/* Integrated Search / Command Palette Box */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative max-w-xl mx-auto mb-6 flex items-center"
          role="search"
          aria-label="Search tools from 404 page"
        >
          <Search className="w-5 h-5 text-[#86829A] absolute left-4 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Search tools (e.g., ROAS, Margin, De Minimis)..."
            aria-label="Search all tools"
            className="w-full pl-11 pr-28 py-3.5 bg-white border border-[#110E1B]/[0.10] rounded-2xl text-sm text-[#110E1B] placeholder:text-[#86829A] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6929EC]/15 focus:border-[#6929EC] transition-colors"
          />
          <button
            type="submit"
            className="absolute right-2 px-3.5 py-2 bg-[#6929EC] hover:bg-[#5B1FD6] text-white rounded-xl text-xs font-medium shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>Search</span>
            <span className="hidden sm:inline text-white/70 text-[10px]">⌘K</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
          <a
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#110E1B]/[0.08] hover:bg-[#F7F5FC] text-[#110E1B] font-medium transition-colors shadow-2xs"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Go to Homepage</span>
          </a>
          <a
            href="/#calculators"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#6929EC] hover:bg-[#5B1FD6] text-white font-medium transition-colors shadow-sm"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Explore All Calculators</span>
          </a>
          {onOpenCategorySheet && (
            <button
              type="button"
              onClick={() => onOpenCategorySheet(null)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#110E1B]/[0.08] hover:bg-[#F7F5FC] text-[#5E5B70] font-medium transition-colors cursor-pointer"
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Browse Categories</span>
            </button>
          )}
        </div>
      </div>

      {/* Popular Tools Section */}
      <section aria-labelledby="popular-tools-heading" className="mt-8 pt-8 border-t border-[#110E1B]/[0.08]">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-[#6929EC]" aria-hidden="true" />
            <h2 id="popular-tools-heading" className="text-lg sm:text-xl font-display font-medium text-[#110E1B]">
              Popular Calculators &amp; Tools
            </h2>
          </div>
          <a
            href="/#calculators"
            className="text-xs sm:text-sm font-medium text-[#6929EC] hover:text-[#5B1FD6] flex items-center gap-1 group transition-colors"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>

        <nav aria-label="Popular tools directory" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredTools.map((tool) => (
            <a
              key={tool.path}
              href={tool.path}
              className="p-4 rounded-[20px] bg-white border border-[#110E1B]/[0.08] hover:border-[#6929EC] hover:shadow-[0_8px_24px_rgba(17,14,27,0.06)] hover:-translate-y-0.5 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-semibold text-[#86829A] uppercase tracking-wider">
                    {tool.category}
                  </span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F4F1FF] text-[#6929EC]">
                    {tool.badge}
                  </span>
                </div>
                <h3 className="text-sm font-display font-medium text-[#110E1B] group-hover:text-[#6929EC] mb-1.5 transition-colors">
                  {tool.name}
                </h3>
                <p className="text-xs text-[#5E5B70] line-clamp-2 leading-relaxed">
                  {tool.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#110E1B]/[0.06] flex items-center justify-between text-xs font-medium text-[#110E1B] group-hover:text-[#6929EC] transition-colors">
                <span>Launch Tool</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
            </a>
          ))}
        </nav>
      </section>
    </main>
  );
};

export default NotFoundPage;
