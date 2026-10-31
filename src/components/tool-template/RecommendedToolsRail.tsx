import React from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { ALL_REGISTRY_TOOLS, getSiloedRelatedTools, RegistryTool } from '../../lib/tools-registry';

interface RecommendedToolsRailProps {
  currentSlug?: string;
  categorySlug?: string;
}

export const RecommendedToolsRail: React.FC<RecommendedToolsRailProps> = ({
  currentSlug: propSlug,
  categorySlug,
}) => {
  const resolvedSlug =
    propSlug ||
    (typeof window !== 'undefined' ? window.location.pathname.replace(/^\//, '').replace(/\/$/, '') : '');

  const currentTool = resolvedSlug
    ? ALL_REGISTRY_TOOLS.find((t) => t.slug === resolvedSlug || t.id === resolvedSlug)
    : null;

  const targetCategorySlug =
    categorySlug || currentTool?.categorySlug || 'marketing-advertising-calculators';

  // Strictly pull sibling tools within the exact same category silo
  let siblingTools: RegistryTool[] = [];
  if (currentTool) {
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
    <div className="w-full text-left pt-6 pb-2">
      <div className="flex items-center justify-between gap-2 pb-2 mb-3 border-b border-stone-200/70">
        <div className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-stone-400" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-stone-500 font-medium">
            Sibling Instruments • {categoryTitle}
          </span>
        </div>
        <span className="font-mono text-[10px] text-stone-400">
          Client-Side Execution
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {siblingTools.map((tool) => (
          <a
            key={tool.id}
            href={tool.path}
            className="group relative flex flex-col justify-between p-3.5 rounded-xl bg-white hover:bg-stone-50 text-stone-900 border border-stone-200/80 hover:border-stone-300 shadow-2xs transition-all duration-150"
          >
            <div>
              <div className="text-[10px] font-mono text-stone-400 mb-0.5">
                {tool.categoryShortName || tool.categoryName}
              </div>

              <h4 className="font-semibold text-xs text-stone-900 mb-1 group-hover:text-stone-950 transition-colors">
                {tool.name}
              </h4>

              <p className="font-sans text-[11px] text-stone-500 leading-snug line-clamp-2">
                {tool.shortDescription || tool.description}
              </p>
            </div>

            <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between font-mono text-[11px] font-medium text-stone-600 group-hover:text-stone-900">
              <span>Open Tool</span>
              <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 text-stone-400 group-hover:text-stone-900" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
