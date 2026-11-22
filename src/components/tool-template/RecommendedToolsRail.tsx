import React from 'react';
import { ALL_REGISTRY_TOOLS, getSiloedRelatedTools, RegistryTool } from '../../lib/tools-registry';

export interface RecommendedToolsRailProps {
  currentSlug?: string;
  currentToolSlug?: string;
  categorySlug?: string;
  toolSlugs?: string[];
}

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
