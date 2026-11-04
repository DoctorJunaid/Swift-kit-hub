import React from 'react';
import { ArrowRight, Layers, Sparkles } from 'lucide-react';
import { ALL_REGISTRY_TOOLS, getSiloedRelatedTools, RegistryTool } from '../../lib/tools-registry';

export interface RecommendedToolsRailProps {
  currentSlug?: string;
  currentToolSlug?: string;
  categorySlug?: string;
  toolSlugs?: string[];
}

// 6 Friendly Pastel Themes matching the reference card design system
const SIBLING_PASTELS = [
  {
    cardBg: 'bg-[#FEFCE8]',
    border: 'border-[#FEF08A]',
    hoverBorder: 'hover:border-[#FDE047]',
    tagBg: 'bg-white/80 text-[#854D0E] border border-[#FEF08A]',
    titleColor: 'text-[#713F12]',
    descColor: 'text-[#854D0E]/80',
    btnBg: 'bg-white/90 text-[#713F12] border border-[#FEF08A] hover:bg-white',
  },
  {
    cardBg: 'bg-[#FFF7ED]',
    border: 'border-[#FED7AA]',
    hoverBorder: 'hover:border-[#FDBA74]',
    tagBg: 'bg-white/80 text-[#9A3412] border border-[#FED7AA]',
    titleColor: 'text-[#7C2D12]',
    descColor: 'text-[#9A3412]/80',
    btnBg: 'bg-white/90 text-[#7C2D12] border border-[#FED7AA] hover:bg-white',
  },
  {
    cardBg: 'bg-[#FFF1F2]',
    border: 'border-[#FECDD3]',
    hoverBorder: 'hover:border-[#FDA4AF]',
    tagBg: 'bg-white/80 text-[#9F1239] border border-[#FECDD3]',
    titleColor: 'text-[#881337]',
    descColor: 'text-[#9F1239]/80',
    btnBg: 'bg-white/90 text-[#881337] border border-[#FECDD3] hover:bg-white',
  },
  {
    cardBg: 'bg-[#F0F9FF]',
    border: 'border-[#BAE6FD]',
    hoverBorder: 'hover:border-[#7DD3FC]',
    tagBg: 'bg-white/80 text-[#075985] border border-[#BAE6FD]',
    titleColor: 'text-[#0C4A6E]',
    descColor: 'text-[#075985]/80',
    btnBg: 'bg-white/90 text-[#0C4A6E] border border-[#BAE6FD] hover:bg-white',
  },
  {
    cardBg: 'bg-[#F5F3FF]',
    border: 'border-[#DDD6FE]',
    hoverBorder: 'hover:border-[#C4B5FD]',
    tagBg: 'bg-white/80 text-[#5B21B6] border border-[#DDD6FE]',
    titleColor: 'text-[#4C1D95]',
    descColor: 'text-[#5B21B6]/80',
    btnBg: 'bg-white/90 text-[#4C1D95] border border-[#DDD6FE] hover:bg-white',
  },
  {
    cardBg: 'bg-[#F0FDF4]',
    border: 'border-[#BBF7D0]',
    hoverBorder: 'hover:border-[#86EFAC]',
    tagBg: 'bg-white/80 text-[#166534] border border-[#BBF7D0]',
    titleColor: 'text-[#14532D]',
    descColor: 'text-[#166534]/80',
    btnBg: 'bg-white/90 text-[#14532D] border border-[#BBF7D0] hover:bg-white',
  },
];

export const RecommendedToolsRail: React.FC<RecommendedToolsRailProps> = ({
  currentSlug: propSlug,
  currentToolSlug,
  categorySlug,
  toolSlugs,
}) => {
  const resolvedSlug =
    propSlug ||
    currentToolSlug ||
    (typeof window !== 'undefined' ? window.location.pathname.replace(/^\//, '').replace(/\/$/, '') : '');

  const currentTool = resolvedSlug
    ? ALL_REGISTRY_TOOLS.find((t) => t.slug === resolvedSlug || t.id === resolvedSlug)
    : null;

  const targetCategorySlug =
    categorySlug || currentTool?.categorySlug || 'marketing-advertising-calculators';

  // Strictly pull sibling tools within the exact same category silo or explicit slugs
  let siblingTools: RegistryTool[] = [];
  if (toolSlugs && toolSlugs.length > 0) {
    siblingTools = ALL_REGISTRY_TOOLS.filter((t) => toolSlugs.includes(t.slug) || toolSlugs.includes(t.id));
  } else if (currentTool) {
    siblingTools = getSiloedRelatedTools(currentTool, 3);
  } else {
    siblingTools = ALL_REGISTRY_TOOLS.filter(
      (t) => t.categorySlug === targetCategorySlug && t.status === 'live'
    ).slice(0, 3);
  }

  if (siblingTools.length === 0) {
    return null;
  }

  const categoryTitle =
    currentTool?.categoryName ||
    siblingTools[0]?.categoryName ||
    'Related Instruments';

  return (
    <div className="w-full text-left pt-8 pb-4">
      <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200/80">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center">
            <Layers className="w-3.5 h-3.5" />
          </div>
          <span className="font-sans text-xs uppercase tracking-wider text-slate-800 font-bold">
            Sibling Instruments • {categoryTitle}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 font-mono text-[10px] font-medium">
          <Sparkles className="w-3 h-3 text-amber-500" />
          100% Client-Side Privacy
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {siblingTools.map((tool, idx) => {
          const pastel = SIBLING_PASTELS[idx % SIBLING_PASTELS.length];
          return (
            <a
              key={tool.id}
              href={tool.path}
              className={`group relative flex flex-col justify-between p-5 rounded-[22px] ${pastel.cardBg} ${pastel.border} ${pastel.hoverBorder} border shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-200`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider ${pastel.tagBg}`}>
                    {tool.categoryShortName || tool.shortTag || 'Tool'}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-slate-400">
                    #{String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <h4 className={`font-display font-bold text-[15px] sm:text-[16px] ${pastel.titleColor} leading-snug mb-1.5 group-hover:underline`}>
                  {tool.name}
                </h4>

                <p className={`font-sans text-xs ${pastel.descColor} leading-relaxed line-clamp-2`}>
                  {tool.shortDescription || tool.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-black/[0.06] flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] font-bold shadow-2xs ${pastel.btnBg}`}>
                  <span>Open Tool</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                </span>
                <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">
                  Verified
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
};
