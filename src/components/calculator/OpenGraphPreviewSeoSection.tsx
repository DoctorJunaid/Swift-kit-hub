import React from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';

export const OpenGraphPreviewSeoSection: React.FC = () => {
  return (
    <div className="space-y-8 font-sans">
      <div className="prose prose-slate max-w-none">
        <p className="text-lg leading-relaxed text-slate-600">
          Sharing a link on social media that renders without a preview image or description is one of the fastest ways to destroy your click-through rate. The Open Graph protocol (originally created by Facebook) and Twitter Cards dictate exactly how your website URLs appear across major platforms. This tool simulates how your raw HTML meta tags are interpreted by the crawlers of Twitter (X), Facebook, LinkedIn, Discord, and Slack before you publish.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Best Practices for 2027
          </h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
              <span className="text-slate-600 leading-relaxed text-sm">
                <strong className="text-slate-900 font-semibold">1200 x 630 px Image:</strong> Use this universal aspect ratio (1.91:1) to ensure your image spans full-width across Facebook, LinkedIn, and Twitter without cropping.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
              <span className="text-slate-600 leading-relaxed text-sm">
                <strong className="text-slate-900 font-semibold">Text-Safe Zones:</strong> Keep critical text out of the outer 10% margins of your image, as Discord and some mobile apps will dynamically clip the edges.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
              <span className="text-slate-600 leading-relaxed text-sm">
                <strong className="text-slate-900 font-semibold">60-Character Title Limit:</strong> Front-load your main keyword. Mobile views on LinkedIn and Twitter will aggressively truncate titles longer than 60 characters.
              </span>
            </li>
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-rose-50/50 border border-rose-100">
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-600" />
            Common Pitfalls to Avoid
          </h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
              <span className="text-slate-600 leading-relaxed text-sm">
                <strong className="text-slate-900 font-semibold">Missing Twitter Card Tag:</strong> If you forget <code className="text-xs bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded">twitter:card</code> (set to <code className="text-xs bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded">summary_large_image</code>), Twitter will default to a tiny square thumbnail instead of a full-width banner.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
              <span className="text-slate-600 leading-relaxed text-sm">
                <strong className="text-slate-900 font-semibold">Relative Image URLs:</strong> Open Graph images <em className="italic">must</em> use absolute URLs (e.g., <code className="text-xs bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded">https://site.com/img.jpg</code>). Relative paths (e.g., <code className="text-xs bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded">/img.jpg</code>) will fail to render on social networks.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
              <span className="text-slate-600 leading-relaxed text-sm">
                <strong className="text-slate-900 font-semibold">Over-reliance on Description:</strong> Twitter often completely hides the <code className="text-xs bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded">og:description</code> on iOS and Android apps. Never put vital information exclusively in the description.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
