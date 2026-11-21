import React from 'react';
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
      <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#110E1B]/[0.08]">
        <h3 className="font-display font-medium text-[16px] text-[#110E1B]">
          Sibling Calculators • {categoryTitle}
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {siblingTools.map((tool) => (
          <a
            key={tool.id}
            href={tool.path}
            className="group flex flex-col justify-between p-6 rounded-[20px] bg-white border border-[#110E1B]/[0.08] shadow-[0_2px_8px_rgba(17,14,27,0.03)] hover:border-[#6929EC]/30 hover:shadow-[0_8px_24px_rgba(17,14,27,0.06)] transition-all"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-medium text-[#86829A]">
                  {tool.categoryShortName || tool.shortTag || 'Calculator'}
                </span>
              </div>

              <h4 className="mt-3 font-display font-medium text-[16px] text-[#110E1B] group-hover:text-[#6929EC] transition-colors">
                {tool.name}
              </h4>

              <p className="mt-1.5 text-[13px] leading-[1.55] text-[#5E5B70] line-clamp-2">
                {tool.shortDescription || tool.description}
              </p>
            </div>

            <div className="mt-5 flex items-center gap-1.5 text-[13px] font-medium text-[#110E1B]/75 transition-colors group-hover:text-[#6929EC]">
              <span>Open</span>
              <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
