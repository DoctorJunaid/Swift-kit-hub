import React, { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen, Check } from 'lucide-react';

export interface GuideAccordionItem {
  id?: string;
  title?: string;
  content?: string | React.ReactNode;
  question?: string;
  answer?: string | React.ReactNode;
}

interface GuideAccordionProps {
  children?: React.ReactNode;
  items?: GuideAccordionItem[] | Array<{ question: string; answer: string }>;
  title?: string;
  takeaways?: string[];
}

export const GuideAccordion: React.FC<GuideAccordionProps> = ({
  children,
  items,
  title = 'Operator Guide & Technical Architecture',
  takeaways,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // Strictly use explicit takeaways passed by the tool. Never render default marketing ROAS points on non-marketing pages.
  const tldrPoints = takeaways && takeaways.length > 0 ? takeaways : null;

  return (
    <section className="w-full rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-card overflow-hidden text-left">
      {/* Header & TL;DR Box (Always Visible) */}
      <div className="p-5 sm:p-7 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--line)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[12px] bg-[#111113] text-[#FFC21A] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] block">
                COMPREHENSIVE OPERATOR GUIDE &amp; METHODOLOGY
              </span>
              <h2 className="font-display font-bold text-lg sm:text-xl text-[var(--ink)] leading-snug">
                {title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111113] hover:bg-[#FFC21A] text-[#FFC21A] hover:text-[#14120A] border border-[#111113] hover:border-[#E5CE52] font-mono text-xs font-bold transition-all cursor-pointer self-start sm:self-auto shrink-0 shadow-xs"
            aria-expanded={isOpen}
          >
            <span>{isOpen ? 'Collapse Guide' : 'Read Full Editorial Guide'}</span>
            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* TL;DR 3-Bullet Takeaway Box (Rendered only when relevant takeaways are provided) */}
        {tldrPoints && tldrPoints.length > 0 && (
          <div className="mt-4 p-4 rounded-[14px] bg-[var(--surface-2)] border border-[var(--line)] space-y-2">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#12B76A]" />
              <span>TL;DR EXECUTIVE TAKEAWAYS</span>
            </div>
            <ul className="space-y-1.5 text-xs text-[var(--ink-2)] leading-relaxed">
              {tldrPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#12B76A] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Accordion Content Container (Always in DOM for Search Indexing) */}
      <div
        className={`transition-all duration-300 ease-in-out px-5 sm:px-6 overflow-hidden ${
          isOpen ? 'max-h-[8000px] pb-8 opacity-100' : 'max-h-0 pb-0 opacity-0'
        }`}
        aria-hidden={!isOpen}
      >
        <div className="pt-4 border-t border-[var(--line)] prose prose-slate max-w-[68ch] mx-auto text-left text-sm sm:text-base leading-relaxed text-[var(--ink-2)]">
          {items && items.length > 0 ? (
            <div className="space-y-4 not-prose">
              {items.map((item: any, idx) => (
                <div key={item.id || idx} className="space-y-1">
                  <h3 className="text-base font-bold text-[var(--ink)]">{item.title || item.question}</h3>
                  <div className="text-sm text-[var(--ink-2)] leading-relaxed">{item.content || item.answer}</div>
                </div>
              ))}
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </section>
  );
};
