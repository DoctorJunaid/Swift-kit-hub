import React from 'react';
import { RouteDefinition } from '../../config/routesData';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { OFFICIAL_SOURCES } from '../../config/officialSources';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { ShieldCheck, Cpu, RefreshCw, Lock, ExternalLink, UserCheck } from 'lucide-react';

interface AboutProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const AboutPage: React.FC<AboutProps> = ({ route, currencySymbol = '$' }) => {
  const sourceEntries = Object.values(OFFICIAL_SOURCES).filter((s) =>
    s.sourceUrl.startsWith('https://')
  );

  return (
    <div className="space-y-8 text-left text-[#110E1B]">
      <Breadcrumbs
        items={[
          { label: 'Home', path: '/' },
          { label: 'About & Primary Sources' },
        ]}
        className="text-[11px] mb-2 text-[#86829A]"
      />

      {/* Founder & Maintainer Verification Card */}
      <div className="bg-white rounded-[20px] p-6 sm:p-8 border border-[#110E1B]/[0.08] shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 mb-5 border-b border-[#110E1B]/[0.08]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md mb-2">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Founder &amp; Maintainer</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-medium text-[#110E1B] tracking-tight">
              Built &amp; Maintained by Muhammad Junaid
            </h2>
            <p className="text-sm text-[#5E5B70] leading-relaxed max-w-3xl mt-2">
              SwiftKitHub is an independent e-commerce seller finance workbench built by Full-Stack Engineer Muhammad Junaid to help online sellers calculate true unit economics across marketplaces, payment gateways, and 2026 customs tariff rules without paywalls, server uploads, or black-box shortcuts.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0 text-xs">
            <a
              href="https://muhammadjunaid.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#110E1B]/[0.10] bg-white hover:bg-[#F7F5FC] font-medium text-[#110E1B] transition-colors"
            >
              <span>muhammadjunaid.dev</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#86829A]" />
            </a>
            <a
              href="https://github.com/DoctorJunaid"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#110E1B]/[0.10] bg-white hover:bg-[#F7F5FC] font-medium text-[#110E1B] transition-colors"
            >
              <span>GitHub</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#86829A]" />
            </a>
          </div>
        </div>

        {/* 4 Methodology Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-[#F7F5FC] rounded-[16px] border border-[#110E1B]/[0.06]">
            <div className="flex items-center space-x-2 text-[#110E1B] font-bold text-xs mb-1.5">
              <RefreshCw className="w-4 h-4 text-[#6929EC]" />
              <span>Primary-Source Audit (Verified Nov 19, 2026)</span>
            </div>
            <p className="text-xs text-[#5E5B70] leading-relaxed">
              Fee presets, processing spreads, regulatory operating fees, and Section 321 / Section 301 duty brackets are cross-checked against published official seller and customs policy pages.
            </p>
          </div>

          <div className="p-4 bg-[#F7F5FC] rounded-[16px] border border-[#110E1B]/[0.06]">
            <div className="flex items-center space-x-2 text-[#110E1B] font-bold text-xs mb-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>478 Automated Precision Unit Tests</span>
            </div>
            <p className="text-xs text-[#5E5B70] leading-relaxed">
              Before every release, an automated Node test suite reconciles item/shipping splits, fee caps (such as Etsy&apos;s $100 Offsite Ads ceiling), and reverse target-profit pricing solvers to within a penny.
            </p>
          </div>

          <div className="p-4 bg-[#F7F5FC] rounded-[16px] border border-[#110E1B]/[0.06]">
            <div className="flex items-center space-x-2 text-[#110E1B] font-bold text-xs mb-1.5">
              <Cpu className="w-4 h-4 text-emerald-600" />
              <span>100% Client-Side Browser Execution</span>
            </div>
            <p className="text-xs text-[#5E5B70] leading-relaxed">
              Zero pricing, factory COGS, or settlement CSV rows ever leave your device. All formulas execute locally inside your browser sandbox with zero remote storage.
            </p>
          </div>

          <div className="p-4 bg-[#F7F5FC] rounded-[16px] border border-[#110E1B]/[0.06]">
            <div className="flex items-center space-x-2 text-[#110E1B] font-bold text-xs mb-1.5">
              <Lock className="w-4 h-4 text-[#6929EC]" />
              <span>Editable Custom Rate Overrides</span>
            </div>
            <p className="text-xs text-[#5E5B70] leading-relaxed">
              We never trap negotiated merchant rates inside closed code. Every percentage and fixed fee field can be overridden to match your store&apos;s exact billing tier.
            </p>
          </div>
        </div>
      </div>

      {/* 2026 Primary Source Documentation Registry Table */}
      <div className="bg-white rounded-[20px] p-6 sm:p-8 border border-[#110E1B]/[0.08] shadow-[0_2px_8px_rgba(17,14,27,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-display font-medium text-[#110E1B] tracking-tight">
              2026 Primary Documentation &amp; Source Registry
            </h2>
            <p className="text-xs text-[#5E5B70] mt-1">
              Official marketplace, payment processor, and customs schedules referenced by SwiftKitHub calculators.
            </p>
          </div>
          <span className="font-mono text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
            Last audited: Nov 19, 2026
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#110E1B]/[0.08] text-[11px] uppercase tracking-wider text-[#86829A]">
                <th className="py-2.5 pr-4 font-semibold">Calculator</th>
                <th className="py-2.5 pr-4 font-semibold">Primary Official Source</th>
                <th className="py-2.5 pr-4 font-semibold">Coverage Note</th>
                <th className="py-2.5 font-semibold">Verified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {sourceEntries.map((src) => (
                <tr key={src.slug}>
                  <td className="py-2.5 pr-4 font-medium">
                    <a
                      href={`/${src.slug}`}
                      className="text-[#110E1B] hover:text-[#6929EC] underline decoration-[#110E1B]/20 underline-offset-2 transition-colors"
                    >
                      /{src.slug}
                    </a>
                  </td>
                  <td className="py-2.5 pr-4">
                    <a
                      href={src.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#6929EC] hover:text-[#5B1FD6] font-medium underline underline-offset-2 transition-colors"
                    >
                      <span>{src.sourceName}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </td>
                  <td className="py-2.5 pr-4 text-xs text-[#5E5B70]">{src.changeNote}</td>
                  <td className="py-2.5 font-mono text-xs text-[#5E5B70] whitespace-nowrap">
                    {src.verifiedDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <BentoSeoSection route={route} currencySymbol={currencySymbol} />
    </div>
  );
};
