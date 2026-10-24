import React, { useState, useEffect } from 'react';
import { Breadcrumbs } from './Breadcrumbs';
import { CATEGORIES, ToolItem } from '../../config/categories';
import { ArrowLeft, Clock, Bell, Check, ExternalLink } from 'lucide-react';

interface ComingSoonToolPageProps {
  tool: ToolItem;
  categorySlug: string;
}

export const ComingSoonToolPage: React.FC<ComingSoonToolPageProps> = ({ tool, categorySlug }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex, nofollow';
  }, []);

  const category = CATEGORIES.find(c => c.slug === categorySlug) || CATEGORIES[0];
  const liveTools = category.tools.filter(t => t.status === 'live');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: category.name, path: category.path },
          { label: tool.name }
        ]}
      />

      {/* Main Tool Card (Immediate Above-the-fold Focus) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-10 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 text-[11px] font-medium mb-2.5">
              <Clock className="w-3.5 h-3.5" />
              <span>In Development • {tool.estimatedTime || 'Coming Soon'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight font-sans">
              {tool.name}
            </h1>
            <p className="text-sm text-slate-500 font-normal mt-1 max-w-xl">
              {tool.description}
            </p>
          </div>

          <a
            href={category.path}
            className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 transition-colors self-start sm:self-auto shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {category.name}</span>
          </a>
        </div>

        {/* Development Roadmap & Notification Form */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-8">
          <div className="md:col-span-7 space-y-4">
            <h2 className="text-xs uppercase tracking-wider font-semibold text-slate-400">
              Planned Engine Capabilities
            </h2>
            <ul className="space-y-3 text-xs sm:text-sm text-slate-600">
              <li className="flex items-start space-x-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
                <span>100% Client-side execution with zero data storage or external telemetry transmission.</span>
              </li>
              <li className="flex items-start space-x-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
                <span>Deterministic mathematical auditing with real-time reactive parameter sensitivity.</span>
              </li>
              <li className="flex items-start space-x-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
                <span>Instant CSV export and shareable scenario URL permalinks.</span>
              </li>
            </ul>

            <div className="pt-4">
              <form onSubmit={handleSubscribe} className="max-w-md">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Get notified when this tool goes live:
                </label>
                {subscribed ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-medium flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Notification registered! We will ping you on launch.</span>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="email"
                      required
                      placeholder="Enter your email address"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-slate-900 transition-colors"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 active:bg-black text-white text-xs font-medium rounded-lg shadow-sm transition-colors shrink-0 flex items-center space-x-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>Notify Me</span>
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Right Column: Related Live Tools */}
          <div className="md:col-span-5 bg-slate-50/70 rounded-xl border border-slate-200/80 p-5">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500 block mb-3">
              Available Now in {category.name}
            </span>
            {liveTools.length > 0 ? (
              <div className="space-y-2.5">
                {liveTools.map(t => (
                  <a
                    key={t.id}
                    href={t.path}
                    className="block p-3 bg-white rounded-lg border border-slate-200/80 hover:border-slate-400 transition-colors group shadow-2xs"
                  >
                    <div className="flex items-center justify-between text-xs font-medium text-slate-900 group-hover:text-blue-600">
                      <span>{t.name}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 font-light mt-1 line-clamp-1">
                      {t.description}
                    </p>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Explore our active marketing and e-commerce calculators while this suite is finalizing.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
