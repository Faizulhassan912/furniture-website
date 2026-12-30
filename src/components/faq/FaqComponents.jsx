import { ChevronDown, MessageCircle, Phone } from 'lucide-react';

export function FaqAccordionList({ groupedFaqs, openKey, onToggle }) {
  return (
    <div className="space-y-6">
      {groupedFaqs.map((group) => (
        <div key={group.category || 'all'}>
          {group.category && (
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0EA5E9] mb-3 px-1">
              {group.category}
            </h2>
          )}
          <div className="space-y-3">
            {group.items.map((faq) => {
              const isOpen = openKey === faq.key;
              const btnId = `${faq.key}-btn`;
              const panelId = `${faq.key}-panel`;
              return (
                <div
                  key={faq.key}
                  className={`rounded-2xl border transition-colors duration-200 ${
                    isOpen ? 'bg-white border-[#0EA5E9]/50 shadow-sm' : 'bg-white border-[#E0F2FE] hover:border-[#0EA5E9]/40'
                  }`}
                >
                  <button
                    type="button"
                    id={btnId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => onToggle(faq.key)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]"
                  >
                    <span className="font-heading font-bold text-[#1E293B] text-base sm:text-lg leading-snug">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#0EA5E9] shrink-0 transition-transform duration-200 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 text-sm sm:text-base text-slate-600 leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function FaqSupportCard({ whatsappUrl, telHref }) {
  return (
    <div className="mt-10 bg-[#F0F9FF] border border-[#E0F2FE] rounded-[24px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
      <div>
        <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#1E293B]">Still have questions?</h2>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600">
          Our Lahore workshop team is happy to help with sizing, designs, or quotes.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3 shrink-0">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-sm px-5 py-2.5 rounded-full shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>Chat on WhatsApp</span>
        </a>
        {telHref && (
          <a
            href={telHref}
            className="inline-flex items-center justify-center gap-2 border-2 border-[#0EA5E9] text-[#0284C7] hover:bg-[#0EA5E9] hover:text-white font-bold text-sm px-5 py-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span>Call us</span>
          </a>
        )}
      </div>
    </div>
  );
}
