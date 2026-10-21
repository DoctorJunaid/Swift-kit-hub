import React from 'react';
import { DollarSign, Percent, ShieldCheck } from 'lucide-react';

export const VisualStepsGuide: React.FC = () => {
  const steps = [
    {
      step: '01',
      title: 'Enter Price & Sourcing',
      desc: 'Set your retail price and product cost. No spreadsheets or complex formula setup required.',
      icon: DollarSign,
      color: 'bg-blue-50 text-blue-600 border-blue-200'
    },
    {
      step: '02',
      title: 'Automatic Platform Fees',
      desc: 'Official 2026 verified rates (TikTok, Shopify, Etsy, Stripe) are calculated automatically.',
      icon: Percent,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200'
    },
    {
      step: '03',
      title: 'Know Your Safe Ad Spend',
      desc: 'Get your exact Break-Even ROAS floor and Max CPA so you never burn money on ads.',
      icon: ShieldCheck,
      color: 'bg-amber-50 text-amber-600 border-amber-200'
    }
  ];

  return (
    <div className="my-10">
      <div className="text-center max-w-xl mx-auto mb-6">
        <h3 className="text-lg font-bold text-slate-900 tracking-tight font-sans">
          Simple by Design. Accurate to the Cent.
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Three effortless steps between you and knowing exactly what hits your bank account.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map(s => {
          const Icon = s.icon;
          return (
            <div
              key={s.step}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${s.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                    STEP {s.step}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-slate-900 mb-1">
                  {s.title}
                </h4>
                <p className="text-xs text-slate-500 font-light leading-relaxed">
                  {s.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
