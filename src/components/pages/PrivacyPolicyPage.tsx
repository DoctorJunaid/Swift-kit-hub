import React from 'react';
import { RouteDefinition } from '../../config/routesData';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Shield, Eye, Lock, FileText } from 'lucide-react';

interface PrivacyProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const PrivacyPolicyPage: React.FC<PrivacyProps> = ({ route, currencySymbol = '$' }) => {
  return (
    <div className="space-y-8">
      <div className="bg-surface rounded-card p-6 sm:p-8 border border-border shadow-subtle space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-2">
            Privacy Policy & Cookie Disclosures
          </h2>
          <p className="text-slate-500 text-xs">
            Effective Date: October 21, 2026 • Compliant with Google AdSense, GDPR, and CCPA
          </p>
        </div>

        <section className="space-y-2">
          <h3 className="font-bold text-slate-900 text-sm">1. Client-Side Calculation Architecture</h3>
          <p>
            The E-Commerce Profit & ROAS Calculator operates completely on the client side inside your web browser. Any selling prices, inventory product costs (COGS), shipping charges, ad spends, or profit numbers entered into this application are executed locally and are <strong>never</strong> transmitted to our servers or stored in any database.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-slate-900 text-sm">2. Google AdSense & DoubleClick DART Cookies</h3>
          <p>
            Google, as a third-party vendor, uses cookies to serve ads on our site. Google's use of the DART cookie enables it to serve ads to our users based on previous visits to our site and other sites on the Internet.
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-600">
            <li>Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to your website or other websites.</li>
            <li>Google's use of advertising cookies enables it and its partners to serve ads to your users based on their visit to your sites and/or other sites on the Internet.</li>
            <li>Users may opt out of personalized advertising by visiting <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-brand-600 underline">Google Ads Settings</a> or <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-brand-600 underline">AboutAds.info</a>.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-slate-900 text-sm">3. Web Analytics Instrumentation</h3>
          <p>
            We utilize privacy-conscious analytics services (Google Analytics 4, Microsoft Clarity, and Cloudflare Web Analytics) to understand aggregated traffic patterns, popular calculator routes, and Core Web Vitals performance. These tools collect non-personally identifiable diagnostic telemetry (such as country of origin, browser version, and session interaction metrics) to improve page speed and layout usability.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-slate-900 text-sm">4. GDPR and CCPA Data Rights</h3>
          <p>
            Under the General Data Protection Regulation (GDPR) and California Consumer Privacy Act (CCPA), visitors have the right to request access to or deletion of any personal data. Because we do not mandate user account creation, collect email addresses on calculation pages, or maintain persistent visitor profiles, we hold zero personally identifiable data linked to calculator usage.
          </p>
        </section>
      </div>

      <BentoSeoSection route={route} currencySymbol={currencySymbol} />
    </div>
  );
};
