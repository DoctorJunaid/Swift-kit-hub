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
    <div className="w-full text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--line)]">
        <div className="flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-[#FFC21A]" />
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
            RECOMMENDED SIBLING INSTRUMENTS • {categoryTitle}
          </span>
        </div>
        <span className="font-mono text-[10px] text-[var(--ink-3)] uppercase tracking-wider">
          100% IN-BROWSER • 0 KB UPLOAD
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {siblingTools.map((tool) => (
          <a
            key={tool.id}
            href={tool.path}
            className="group relative flex flex-col justify-between p-4 sm:p-5 rounded-[18px] bg-[var(--surface)] hover:bg-[#FFC21A] text-[var(--ink)] hover:text-[#14120A] border border-[var(--line)] hover:border-[#E5CE52] shadow-card transition-all duration-200 min-h-[140px]"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink-3)] group-hover:text-[#14120A]/70 transition-colors">
                  {tool.categoryShortName || tool.categoryName}
                </span>
                <span className="font-mono text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#111113] text-[#FFC21A] group-hover:bg-[#14120A] group-hover:text-white transition-colors">
                  {tool.shortTag || 'Live Tool'}
                </span>
              </div>

              <h4 className="font-display font-bold text-[17px] text-[var(--ink)] group-hover:text-[#14120A] transition-colors mb-1.5 flex items-center justify-between">
                <span>{tool.name}</span>
              </h4>

              <p className="font-sans text-xs text-[var(--ink-2)] group-hover:text-[#14120A]/85 transition-colors leading-relaxed line-clamp-2">
                {tool.shortDescription || tool.description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--line)] group-hover:border-[#14120A]/15 flex items-center justify-between font-mono text-[11px] font-bold text-[var(--ink)] group-hover:text-[#14120A] transition-colors">
              <span>Open Tool</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
