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
    <section className="w-full rounded-[20px] bg-white border border-[#DCD8EC] shadow-[0_12px_40px_rgba(20,16,53,0.04)] overflow-hidden text-left">
      {/* Header & TL;DR Box (Always Visible) */}
      <div className="p-5 sm:p-7 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DCD8EC]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#F4F1FA] text-[#6929EC] border border-[#DCD8EC] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#86829A] block">
                COMPREHENSIVE OPERATOR GUIDE &amp; METHODOLOGY
              </span>
              <h2 className="font-display font-bold text-lg sm:text-xl text-[#110E1B] leading-snug">
                {title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6929EC] hover:bg-[#5B1FD6] text-white font-mono text-xs font-bold transition-all cursor-pointer self-start sm:self-auto shrink-0 shadow-xs"
            aria-expanded={isOpen}
          >
            <span>{isOpen ? 'Collapse Guide' : 'Read Full Editorial Guide'}</span>
            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* TL;DR 3-Bullet Takeaway Box (Rendered only when relevant takeaways are provided) */}
        {tldrPoints && tldrPoints.length > 0 && (
          <div className="mt-4 p-4 rounded-[14px] bg-[#F8F7FA] border border-[#DCD8EC] space-y-2">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#110E1B] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6929EC]" />
              <span>TL;DR EXECUTIVE TAKEAWAYS</span>
            </div>
            <ul className="space-y-1.5 text-xs text-[#5E5B70] leading-relaxed">
              {tldrPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#6929EC] shrink-0 mt-0.5" />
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
        <div className="pt-4 border-t border-[#DCD8EC] prose prose-slate max-w-[68ch] mx-auto text-left text-sm sm:text-base leading-relaxed text-[#3B374D]">
          {items && items.length > 0 ? (
            <div className="space-y-4 not-prose">
              {items.map((item: any, idx) => (
                <div key={item.id || idx} className="space-y-1">
                  <h3 className="text-base font-bold text-[#110E1B]">{item.title || item.question}</h3>
                  <div className="text-sm text-[#5E5B70] leading-relaxed">{item.content || item.answer}</div>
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
