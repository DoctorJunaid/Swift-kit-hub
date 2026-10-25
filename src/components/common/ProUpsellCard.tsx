import React from 'react';
import { Download, Table, CheckCircle2, Eye } from 'lucide-react';
import { trackEvent } from '../../utils/analytics';

interface ProUpsellCardProps {
  toolSlug?: string;
  onOpenPreview: () => void;
}

export const ProUpsellCard: React.FC<ProUpsellCardProps> = ({ toolSlug = 'general', onOpenPreview }) => {
  const handleDirectDownload = () => {
    trackEvent('pro_upsell_clicked', {
      tool_slug: toolSlug,
      offer_type: 'bulk_spreadsheet_card_button',
      price_shown: 'Free'
    });
    window.location.href = '/contact?subject=pro-spreadsheet-template';
  };

  return (
    <div className="my-8 rounded-card border border-border bg-gradient-to-b from-white to-slate-50 p-5 sm:p-6 shadow-subtle">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        {/* Left Copy */}
        <div className="max-w-xl">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-medium uppercase tracking-wider mb-2.5">
            <span>2026 Pro Seller Toolkit</span>
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
            Selling 5+ Products? Track Your Entire Catalog & Ad Spend Automatically.
          </h3>
          <p className="text-xs text-slate-500 font-light mt-1 leading-relaxed">
            Eliminate manual single-SKU calculations with our pre-built 500-SKU Excel and Google Sheets system featuring 2026 marketplace fee formulas and daily ROAS reconciliation.
          </p>

          {/* Value Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3.5 text-xs text-slate-600 font-normal">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Bulk 500-SKU Profit & Fee Analyzer</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Daily Multi-Platform Ad Spend Reconciler</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Unbranded PDF Client Reports</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Instant Lifetime Access ($19 One-Time)</span>
            </div>
          </div>
        </div>

        {/* Right CTA Buttons */}
        <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 w-full lg:w-auto shrink-0">
          <button
            onClick={handleDirectDownload}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-input shadow-subtle flex items-center justify-center space-x-2 transition-all active:scale-95"
          >
            <Download className="w-4 h-4 text-brand-400" />
            <span>Download Toolkit ($19)</span>
          </button>
          <button
            onClick={onOpenPreview}
            className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium rounded-input border border-border shadow-subtle flex items-center justify-center space-x-1.5 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            <span>Interactive Sample Preview</span>
          </button>
        </div>
      </div>
    </div>
  );
};
