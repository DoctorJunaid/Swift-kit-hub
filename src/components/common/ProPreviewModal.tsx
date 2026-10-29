import React, { useState, useEffect } from 'react';
import { X, Check, Download, Table, Layers, FileSpreadsheet, ArrowRight } from 'lucide-react';
import { trackEvent } from '../../utils/analytics';

interface ProPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  toolSlug?: string;
}

export const ProPreviewModal: React.FC<ProPreviewModalProps> = ({ isOpen, onClose, toolSlug = 'general' }) => {
  const [activeTab, setActiveTab] = useState<'sku' | 'roas' | 'fees'>('sku');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCheckout = () => {
    trackEvent('pro_upsell_clicked', {
      tool_slug: toolSlug,
      offer_type: 'bulk_spreadsheet_modal',
      price_shown: 'Free'
    });
    // Internal inquiry
    window.location.href = '/contact?subject=pro-spreadsheet-template';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-preview-title"
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-card border border-border shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-brand-50 text-brand-700 rounded-input border border-brand-100">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 id="pro-preview-title" className="font-bold text-slate-900 text-sm sm:text-base">
                2026 Bulk 500-SKU Profit & Inventory System
              </h3>
              <p className="text-slate-500 text-xs">
                Interactive Sample Preview • Excel (.xlsx) & Google Sheets Ready
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-input hover:bg-slate-200/50 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-border px-4 bg-white text-xs font-medium">
          <button
            onClick={() => setActiveTab('sku')}
            className={`py-2.5 px-3 border-b-2 flex items-center space-x-1.5 ${
              activeTab === 'sku' ? 'border-brand-600 text-brand-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Tab 1: 500-SKU Master Catalog</span>
          </button>
          <button
            onClick={() => setActiveTab('roas')}
            className={`py-2.5 px-3 border-b-2 flex items-center space-x-1.5 ${
              activeTab === 'roas' ? 'border-brand-600 text-brand-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tab 2: Daily Ad Spend & Blended ROAS</span>
          </button>
          <button
            onClick={() => setActiveTab('fees')}
            className={`py-2.5 px-3 border-b-2 flex items-center space-x-1.5 ${
              activeTab === 'fees' ? 'border-brand-600 text-brand-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>Tab 3: Marketplace Fee Schedule Engine</span>
          </button>
        </div>

        {/* Spreadsheet Mock Display */}
        <div className="p-4 overflow-x-auto flex-1 bg-slate-50">
          {activeTab === 'sku' && (
            <div className="bg-white rounded-input border border-border shadow-subtle overflow-hidden text-xs">
              <table className="w-full border-collapse font-mono text-[11px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-border text-left">
                    <th className="p-2 border-r border-border">SKU</th>
                    <th className="p-2 border-r border-border">Product Name</th>
                    <th className="p-2 border-r border-border text-right">Price</th>
                    <th className="p-2 border-r border-border text-right">COGS</th>
                    <th className="p-2 border-r border-border text-right">Ship</th>
                    <th className="p-2 border-r border-border">Platform</th>
                    <th className="p-2 border-r border-border text-right">Fee $</th>
                    <th className="p-2 border-r border-border text-right">Max CPA</th>
                    <th className="p-2 border-r border-border text-right">BE ROAS</th>
                    <th className="p-2 text-right">Net Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="p-2 border-r border-border font-bold text-slate-900">SKU-101</td>
                    <td className="p-2 border-r border-border font-sans">Hydra Glow Serum 50ml</td>
                    <td className="p-2 border-r border-border text-right">$48.00</td>
                    <td className="p-2 border-r border-border text-right">$8.50</td>
                    <td className="p-2 border-r border-border text-right">$4.20</td>
                    <td className="p-2 border-r border-border font-sans">TikTok US (8%)</td>
                    <td className="p-2 border-r border-border text-right">$3.84</td>
                    <td className="p-2 border-r border-border text-right font-bold text-slate-900">$31.46</td>
                    <td className="p-2 border-r border-border text-right font-bold text-brand-600">1.53x</td>
                    <td className="p-2 text-right font-bold text-emerald-600">32.2%</td>
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td className="p-2 border-r border-border font-bold text-slate-900">SKU-102</td>
                    <td className="p-2 border-r border-border font-sans">Ceramic Pour-Over Mug</td>
                    <td className="p-2 border-r border-border text-right">$36.00</td>
                    <td className="p-2 border-r border-border text-right">$7.00</td>
                    <td className="p-2 border-r border-border text-right">$6.50</td>
                    <td className="p-2 border-r border-border font-sans">Etsy (6.5%+3%)</td>
                    <td className="p-2 border-r border-border text-right">$3.87</td>
                    <td className="p-2 border-r border-border text-right font-bold text-slate-900">$18.63</td>
                    <td className="p-2 border-r border-border text-right font-bold text-brand-600">1.93x</td>
                    <td className="p-2 text-right font-bold text-amber-600">12.8%</td>
                  </tr>
                  <tr>
                    <td className="p-2 border-r border-border font-bold text-slate-900">SKU-103</td>
                    <td className="p-2 border-r border-border font-sans">Wireless Noise Earbuds</td>
                    <td className="p-2 border-r border-border text-right">$89.00</td>
                    <td className="p-2 border-r border-border text-right">$24.00</td>
                    <td className="p-2 border-r border-border text-right">$5.50</td>
                    <td className="p-2 border-r border-border font-sans">Shopify (2.9%)</td>
                    <td className="p-2 border-r border-border text-right">$2.88</td>
                    <td className="p-2 border-r border-border text-right font-bold text-slate-900">$56.62</td>
                    <td className="p-2 border-r border-border text-right font-bold text-brand-600">1.57x</td>
                    <td className="p-2 text-right font-bold text-emerald-600">38.9%</td>
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td className="p-2 border-r border-border font-bold text-slate-900">...497+</td>
                    <td className="p-2 border-r border-border font-sans italic text-slate-400">Pre-built automated rows with formulas</td>
                    <td className="p-2 border-r border-border text-right text-slate-400">...</td>
                    <td className="p-2 border-r border-border text-right text-slate-400">...</td>
                    <td className="p-2 border-r border-border text-right text-slate-400">...</td>
                    <td className="p-2 border-r border-border text-slate-400">...</td>
                    <td className="p-2 border-r border-border text-right text-slate-400">...</td>
                    <td className="p-2 border-r border-border text-right text-slate-400">...</td>
                    <td className="p-2 border-r border-border text-right text-slate-400">...</td>
                    <td className="p-2 text-right text-slate-400">...</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'roas' && (
            <div className="bg-white rounded-input border border-border shadow-subtle p-4 text-xs font-mono">
              <div className="text-slate-700 font-bold mb-2 font-sans">Daily Marketing Efficiency & Cash Flow Tab</div>
              <div className="grid grid-cols-3 gap-3 mb-4 font-sans text-xs">
                <div className="p-2.5 bg-slate-50 border border-border rounded-input">
                  <div className="text-slate-500 text-[10px]">Blended MER Target</div>
                  <div className="text-base font-bold font-mono text-slate-900">3.24x</div>
                </div>
                <div className="p-2.5 bg-slate-50 border border-border rounded-input">
                  <div className="text-slate-500 text-[10px]">Net Cash Flow</div>
                  <div className="text-base font-bold font-mono text-emerald-600">+$14,820</div>
                </div>
                <div className="p-2.5 bg-slate-50 border border-border rounded-input">
                  <div className="text-slate-500 text-[10px]">Unprofitable SKUs Flagged</div>
                  <div className="text-base font-bold font-mono text-crimson-600">3 Alerts</div>
                </div>
              </div>
              <p className="text-slate-600 text-xs font-sans leading-relaxed">
                Connects directly to your daily ad spends from Meta, TikTok, and Google Ads to reconcile actual bank profit after fees and returns.
              </p>
            </div>
          )}

          {activeTab === 'fees' && (
            <div className="bg-white rounded-input border border-border shadow-subtle p-4 text-xs">
              <div className="font-bold text-slate-900 mb-2">Centralized 2026 Platform Fee Engine</div>
              <p className="text-slate-600 text-xs mb-3">
                Pre-wired with verified rates for TikTok Shop US/UK, Etsy, Shopify, Stripe, Gumroad, and Lemon Squeezy. Update a rate once in the settings tab to recalculate all 500 SKUs instantly.
              </p>
              <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-input text-[11px] font-mono">
                ✔ Zero manual formula writing • Excel & Google Sheets compatible • Includes lifetime updates
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-600 text-center sm:text-left">
            <span className="font-bold text-slate-900">$19 One-Time</span> • Instant .xlsx & Google Sheets link • 30-day money-back guarantee
          </div>
          <button
            onClick={handleCheckout}
            className="w-full sm:w-auto px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-input shadow-subtle flex items-center justify-center space-x-2 transition-all active:scale-95"
          >
            <span>Get Instant Access ($19)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
