import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = 'mb-3 sm:mb-4' }) => {
  return (
    <nav aria-label="Breadcrumb" className={`flex items-center space-x-1.5 text-xs text-slate-500 font-normal ${className}`}>
      <a
        href="/"
        className="flex items-center space-x-1 text-slate-500 hover:text-slate-900 transition-colors"
      >
        <Home className="w-3.5 h-3.5 text-slate-400" />
        <span className="sr-only sm:not-sr-only">Home</span>
      </a>

      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <React.Fragment key={index}>
            <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />
            {isLast || !item.path ? (
              <span className="text-slate-800 font-medium truncate max-w-[200px] sm:max-w-none" aria-current="page">
                {item.label}
              </span>
            ) : (
              <a
                href={item.path}
                className="text-slate-500 hover:text-slate-900 transition-colors truncate max-w-[150px] sm:max-w-none"
              >
                {item.label}
              </a>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
