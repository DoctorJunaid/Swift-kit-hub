import React from 'react';
import { ArrowRight, Calculator, Sparkles, TrendingUp, Layers } from 'lucide-react';

interface InternalToolRecommendation {
  name: string;
  tagline: string;
  path: string;
  badge: string;
  category: string;
}

const RECOMMENDED_INTERNAL_TOOLS: InternalToolRecommendation[] = [
  {
    name: 'Break-Even ROAS Calculator',
    tagline: 'Model minimum required ROAS floor, stop-loss CPA limits, and zero-profit thresholds.',
    path: '/break-even-roas-calculator',
    badge: 'PROFIT COCKPIT',
    category: 'AD METRICS',
  },
  {
    name: 'Meta Ads Profit Calculator',
    tagline: 'Simulate Facebook & Instagram campaign profits factoring in CPM, CTR, and attribution.',
    path: '/meta-ads-profit-calculator',
    badge: 'MEDIA BUYING',
    category: 'CAMPAIGN SIMULATOR',
  },
  {
    name: 'Product Margin & Markup',
    tagline: 'Calculate landed COGS, merchant transaction cuts, and required retail sale prices.',
    path: '/product-margin-calculator',
    badge: 'UNIT ECONOMICS',
    category: 'PROFIT MARGINS',
  },
];

interface RecommendedToolsRailProps {
  currentSlug?: string;
}

export const RecommendedToolsRail: React.FC<RecommendedToolsRailProps> = ({ currentSlug }) => {
  return (
    <div className="w-full text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--line)]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
            RECOMMENDED COMPANION INSTRUMENTS
          </span>
        </div>
        <span className="font-mono text-[10px] text-[var(--ink-3)] uppercase tracking-wider">
          100% FREE • NO ADS • NO SIGNUP
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {RECOMMENDED_INTERNAL_TOOLS.map((tool) => (
          <a
            key={tool.name}
            href={tool.path}
            className="group relative flex flex-col justify-between p-4 sm:p-5 rounded-[18px] bg-white hover:bg-white text-[var(--ink)] border border-[var(--line)] hover:border-[#FFC21A] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-all duration-200 min-h-[140px]"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
                  {tool.category}
                </span>
                <span className="font-mono text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#111113] text-[#FFC21A] dark:bg-white dark:text-black">
                  {tool.badge}
                </span>
              </div>

              <h4 className="font-display font-bold text-[17px] text-[var(--ink)] mb-1.5 flex items-center justify-between">
                <span>{tool.name}</span>
              </h4>

              <p className="font-sans text-xs text-[var(--ink-2)] leading-relaxed">
                {tool.tagline}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between font-mono text-[11px] font-bold text-[var(--ink)] group-hover:text-[#FFC21A] transition-colors">
              <span>Open Tool</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
