import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Minus } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { cleanBrandAndContactText, formatWhatsAppDisplay } from '../../utils/contentCleanup';

const fallbackFaqs = [
  {
    question: 'Do you deliver outside Lahore?',
    answer: 'Yes, we offer delivery services across Pakistan. Please message us on WhatsApp with your city for delivery details.',
  },
  {
    question: 'How long does it take to prepare an order?',
    answer: 'Production time depends on the design and order volume. We confirm the timeline before you finalize your order.',
  },
  {
    question: 'Can I choose colors and dimensions?',
    answer: 'Yes, you can ask our team about available colors, finishes, and sizing options before ordering.',
  },
];

function FAQSection() {
  const { settings } = useSettings();
  const whatsappDisplay = formatWhatsAppDisplay(settings?.settings?.whatsapp);
  const [openIndex, setOpenIndex] = useState(null);
  const [faqData, setFaqData] = useState({
    mainTitle: 'Frequently Asked Questions',
    faqs: fallbackFaqs,
  });

  useEffect(() => {
    const fetchFaq = async () => {
      try {
        const res = await fetch('/api/content/faq');
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.faqs) && data.faqs.length > 0) {
            setFaqData(data);
          }
        }
      } catch (err) {
        console.error('Error fetching FAQs:', err);
      }
    };
    fetchFaq();
  }, []);

  const visibleFaqs = faqData.faqs.slice(0, 5);

  return (
    <section className="section-y bg-white">
      <div className="site-container">
        <div className="max-w-[820px]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <h2 className="font-heading font-bold text-[#1E293B] text-[clamp(1.5rem,2.4vw,2rem)] leading-tight">
              {faqData.mainTitle || 'Frequently Asked Questions'}
            </h2>
            <Link
              to="/faq"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0EA5E9] hover:text-[#0284C7] transition-colors group shrink-0"
            >
              <span>View all FAQs</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="border-t border-[#E0F2FE]">
            {visibleFaqs.map((faq, index) => {
              const isOpen = openIndex === index;
              const question = cleanBrandAndContactText(faq.question || '', whatsappDisplay);
              const answer = cleanBrandAndContactText(faq.answer || '', whatsappDisplay);
              const panelId = `home-faq-panel-${index}`;
              const btnId = `home-faq-btn-${index}`;

              return (
                <div key={faq.id || index} className="border-b border-[#E0F2FE]">
                  <button
                    type="button"
                    id={btnId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="w-full py-4 text-left flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] rounded"
                  >
                    <span className="text-[16px] font-semibold text-[#1E293B] leading-snug">
                      {question}
                    </span>
                    <span className="text-[#0EA5E9] shrink-0" aria-hidden="true">
                      {isOpen ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                    </span>
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-4 text-sm sm:text-[15px] text-slate-600 leading-relaxed pr-8">
                        {answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FAQSection;
