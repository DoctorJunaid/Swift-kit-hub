import React from 'react';
import { ExternalLink, ArrowRight, ShieldCheck } from 'lucide-react';

interface ToolRecommendation {
  name: string;
  tagline: string;
  url: string;
  badge: string;
  category: string;
}

const RECOMMENDED_MEDIA_STACK: ToolRecommendation[] = [
  {
    name: 'Triple Whale',
    tagline: 'Multi-touch ad attribution & pixel tracking platform for DTC scaling brands.',
    url: 'https://www.triplewhale.com',
    badge: 'PIXEL ATTRIBUTION',
    category: 'AD TRACKING',
  },
  {
    name: 'Motion App',
    tagline: 'Creative performance analytics for Meta, TikTok & YouTube marketing teams.',
    url: 'https://motionapp.com',
    badge: 'CREATIVE ANALYTICS',
    category: 'AD CREATIVE',
  },
  {
    name: 'Northbeam',
    tagline: 'Machine-learning first-party attribution and media mix modeling (MMM).',
    url: 'https://www.northbeam.io',
    badge: 'MEDIA MIX MODELING',
    category: 'DATA ATTRIBUTION',
  },
];

export const RecommendedToolsRail: React.FC = () => {
  return (
    <div className="w-full text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--line)]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
            RECOMMENDED AD ATTRIBUTION &amp; CREATIVE STACK
          </span>
        </div>
        <span className="font-mono text-[10px] text-[var(--ink-3)] uppercase tracking-wider">
          INDEPENDENTLY AUDITED TOOLS
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {RECOMMENDED_MEDIA_STACK.map((tool) => (
          <a
            key={tool.name}
            href={tool.url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="group relative flex flex-col justify-between p-4 sm:p-5 rounded-[18px] bg-[#111113] hover:bg-[#FFC21A] text-[#FFC21A] hover:text-[#14120A] border border-[#111113] hover:border-[#E5CE52] shadow-card transition-colors duration-200 min-h-[140px]"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFC21A]/75 group-hover:text-[#14120A]/75 transition-colors">
                  {tool.category}
                </span>
                <span className="font-mono text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/10 group-hover:bg-[#14120A]/10 text-white/90 group-hover:text-[#14120A] transition-colors">
                  {tool.badge}
                </span>
              </div>

              <h4 className="font-display font-bold text-[17px] text-[#FFC21A] group-hover:text-[#14120A] transition-colors mb-1.5 flex items-center justify-between">
                <span>{tool.name}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
              </h4>

              <p className="font-sans text-xs text-white/70 group-hover:text-[#14120A]/80 leading-relaxed transition-colors">
                {tool.tagline}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/12 group-hover:border-[#14120A]/15 flex items-center justify-between font-mono text-[11px] font-bold text-[#FFC21A] group-hover:text-[#14120A] transition-colors">
              <span>View Platform</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
