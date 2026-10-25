import React from 'react';
import { RouteDefinition } from '../../config/routesData';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { MergePdfTool } from './MergePdfTool';

interface MergePdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const MergePdfPage: React.FC<MergePdfPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-medium text-slate-900 tracking-tight leading-tight font-sans">
          <span>{route.h1.split(':')[0]}</span>
          {route.h1.includes(':') && (
            <>
              <span className="text-slate-300 font-light mx-2.5 hidden sm:inline">—</span>
              <span className="text-indigo-600 font-serif italic text-lg sm:text-2xl block sm:inline mt-1 sm:mt-0 underline decoration-indigo-200 underline-offset-4">
                {route.h1.split(':')[1].trim()}
              </span>
            </>
          )}
        </h1>
        <p className="text-sm sm:text-base md:text-lg text-slate-500 font-light mt-4 max-w-3xl leading-relaxed font-sans">
          {route.subtitle}
        </p>
      </div>

      <div className="mb-12">
        <MergePdfTool />
      </div>

      <div className="mt-12">
        <BentoSeoSection route={route} currencySymbol={currencySymbol} />
      </div>
    </div>
  );
};
