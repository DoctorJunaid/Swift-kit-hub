import React from 'react';
import { ExternalLink, ShieldCheck, Zap, BarChart2 } from 'lucide-react';

export const RecommendedToolsRail: React.FC = () => {
  const tools = [
    {
      name: 'Triple Whale',
      tagline: 'Multi-Touch E-Commerce Attribution',
      badge: 'Partner Integration',
      url: 'https://www.triplewhale.com',
      icon: <BarChart2 className="w-4 h-4 text-[#12B76A]" />,
      description: 'First-party pixel attribution for Meta & TikTok paid media tracking.',
    },
    {
      name: 'Shopify Payments',
      tagline: 'Official Merchant Checkout',
      badge: 'Platform Schedule',
      url: 'https://www.shopify.com',
      icon: <Zap className="w-4 h-4 text-[#FFC21A]" />,
      description: 'Direct store checkout gateway pre-modeled in the 2.9% + $0.30 preset.',
    },
    {
      name: 'Northbeam',
      tagline: 'Machine Learning Media Modeling',
      badge: 'Enterprise Partner',
      url: 'https://www.northbeam.io',
      icon: <ShieldCheck className="w-4 h-4 text-[#4F46E5]" />,
      description: 'Cross-channel ad spend mix modeling for brands scaling past $50k/mo.',
    },
  ];

  return (
    <div className="w-full text-left space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] block mb-0.5">
            RECOMMENDED MEDIA STACK
          </span>
          <h3 className="font-display font-bold text-sm text-[var(--ink)]">Operator Software Recommendations</h3>
        </div>
        <span className="text-[10px] font-mono text-[var(--ink-3)]">
          Partner Disclosures Apply (rel=sponsored)
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {tools.map((tool, idx) => (
          <a
            key={idx}
            href={tool.url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="flex items-center justify-between p-3.5 rounded-[14px] bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--line-strong)] hover:shadow-xs transition-all group"
          >
            <div className="flex items-center gap-3 min-w-0 pr-2">
              <div className="w-8 h-8 rounded-[10px] bg-[var(--surface-2)] flex items-center justify-center shrink-0">
                {tool.icon}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-xs text-[var(--ink)] truncate group-hover:underline">
                    {tool.name}
                  </h4>
                  <span className="font-mono text-[9px] text-[var(--ink-3)] hidden lg:inline">
                    · {tool.badge}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--ink-2)] truncate mt-0.5">
                  {tool.tagline}
                </p>
              </div>
            </div>

            <ExternalLink className="w-3.5 h-3.5 text-[var(--ink-3)] group-hover:text-[var(--ink)] shrink-0 transition-colors" />
          </a>
        ))}
      </div>
    </div>
  );
};
