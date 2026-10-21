import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Mail, Send, CheckCircle2, AlertCircle } from 'lucide-react';

interface ContactProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const ContactPage: React.FC<ContactProps> = ({ route, currencySymbol = '$' }) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Fee Schedule Update',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate successful submission
    setSubmitted(true);
  };

  return (
    <div className="space-y-8">
      <div className="bg-surface rounded-card p-6 sm:p-8 border border-border shadow-subtle max-w-2xl mx-auto">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-2">
            Get in Touch with Our Editorial & Engineering Team
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Notice an updated platform fee schedule, have a bug report, or interested in a sponsorship? We review inquiries within 24–48 business hours.
          </p>
        </div>

        {submitted ? (
          <div className="p-6 rounded-card bg-emerald-50 border border-emerald-200 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <h3 className="font-bold text-emerald-900 text-sm">Message Received Successfully</h3>
            <p className="text-xs text-emerald-700">
              Thank you for reaching out. Our engineering team will review your report shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Alex Miller"
                  className="w-full px-3 py-2 bg-white border border-border rounded-input text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-600"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Your Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="alex@yourbrand.com"
                  className="w-full px-3 py-2 bg-white border border-border rounded-input text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-600"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Inquiry Topic</label>
              <select
                value={formData.subject}
                onChange={e => setFormData({ ...formData, subject: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-border rounded-input text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-600"
              >
                <option value="Fee Schedule Update">Marketplace Fee Schedule Update / Correction</option>
                <option value="Bug Report">Calculator Math or UI Bug Report</option>
                <option value="Feature Request">New Platform Calculator Request</option>
                <option value="Pro Toolkit Support">Pro Seller Toolkit Download Support</option>
                <option value="Sponsorship">Advertising & Sponsorship Inquiry</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Message & Official Reference Links</label>
              <textarea
                rows={4}
                required
                value={formData.message}
                onChange={e => setFormData({ ...formData, message: e.target.value })}
                placeholder="Include details or links to official platform announcements..."
                className="w-full px-3 py-2 bg-white border border-border rounded-input text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-600 leading-relaxed"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-input shadow-subtle flex items-center justify-center space-x-2 transition-all active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Message</span>
            </button>
          </form>
        )}

        <div className="mt-6 pt-6 border-t border-border flex items-center justify-between text-[11px] text-slate-500">
          <span>Direct Support Email:</span>
          <span className="font-mono font-medium text-slate-800">support@roasprofitcalculator.com</span>
        </div>
      </div>

      <BentoSeoSection route={route} currencySymbol={currencySymbol} />
    </div>
  );
};
