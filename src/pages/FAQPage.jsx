import { useState, useEffect, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import PageHeader from '../components/ui/PageHeader';
import { FaqAccordionList, FaqSupportCard } from '../components/faq/FaqComponents';
import { useSettings } from '../context/SettingsContext';
import { cleanBrandAndContactText, formatWhatsAppDisplay, getWhatsAppUrl } from '../utils/contentCleanup';

const FALLBACK_FAQS = [
  { question: 'Do you hold stock or is everything made to order?', answer: 'Everything is custom made-to-order! We do not hold stock. You can choose a design from our catalog or provide your own reference picture, and we will build it from scratch just for you.' },
  { question: 'How long does it take to deliver a custom order?', answer: 'Typically, it takes 2 to 3 weeks to manufacture and deliver your custom furniture, depending on the complexity of the design and our current order volume.' },
  { question: 'Can I customize the colors and dimensions?', answer: 'Absolutely! Since every piece is made to order, you have full control over the dimensions, colors, and materials. We will discuss these details with you before starting production.' },
  { question: 'Do you deliver out of city?', answer: 'Yes, we offer delivery services across Pakistan. Delivery charges vary based on your location and the size of the order. Please contact us on WhatsApp with your location for an exact quote.' },
];

function FAQPage() {
  const { settings } = useSettings();
  const siteSettings = settings?.settings || {};
  const whatsappDisplay = formatWhatsAppDisplay(siteSettings.whatsapp);
  const whatsappUrl = getWhatsAppUrl(siteSettings.whatsapp || siteSettings.phone, 'Hi! I have a question about custom kids furniture.');
  const rawPhone = typeof siteSettings.phone === 'string' && siteSettings.phone.trim() ? siteSettings.phone.trim() : siteSettings.whatsapp || '';
  const telHref = rawPhone ? `tel:${rawPhone.replace(/[^+\d]/g, '')}` : '';

  const [faqPayload, setFaqPayload] = useState({
    mainSubtitle: 'Everything you need to know about ordering, customizing, and delivering kids furniture.',
    faqs: FALLBACK_FAQS,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [openKey, setOpenKey] = useState(null);

  useEffect(() => {
    fetch('/api/content/faq')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.faqs) && data.faqs.length > 0) {
          setFaqPayload({ mainSubtitle: data.mainSubtitle || '', faqs: data.faqs });
        }
      })
      .catch((err) => console.error('Error fetching FAQs:', err));
  }, []);

  const cleanedFaqs = useMemo(
    () =>
      faqPayload.faqs.map((item, index) => ({
        key: item.id ? `faq-${item.id}-${index}` : `faq-${index}`,
        question: cleanBrandAndContactText(item.question || '', whatsappDisplay),
        answer: cleanBrandAndContactText(item.answer || '', whatsappDisplay),
        category: typeof item.category === 'string' && item.category.trim() ? cleanBrandAndContactText(item.category.trim(), whatsappDisplay) : '',
      })),
    [faqPayload.faqs, whatsappDisplay]
  );

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return cleanedFaqs;
    return cleanedFaqs.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [cleanedFaqs, searchQuery]);

  const groupedFaqs = useMemo(() => {
    if (!filteredFaqs.some((item) => Boolean(item.category))) return [{ category: '', items: filteredFaqs }];
    const groups = new Map();
    for (const item of filteredFaqs) {
      const cat = item.category || 'General';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(item);
    }
    return Array.from(groups.entries()).map(([category, items]) => ({ category, items }));
  }, [filteredFaqs]);

  const subtitle = cleanBrandAndContactText(
    faqPayload.mainSubtitle || 'Everything you need to know about our custom furniture, from ordering to delivery.',
    whatsappDisplay
  );

  return (
    <PageTransition>
      <SEO title="FAQs" description="Frequently Asked Questions about our custom kids furniture." faqItems={cleanedFaqs} />
      <PageHeader breadcrumbLabel="FAQs" title="Got Questions? We've Got Answers" titleHighlight="Answers" subtitle={subtitle} />

      <section className="section-y bg-[#F8FAFC]">
        <div className="site-container">
          <div className="mx-auto max-w-[820px]">
            <div className="mb-6">
              <label htmlFor="faq-search" className="sr-only">Search frequently asked questions</label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="faq-search" type="text" value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setOpenKey(null); }}
                  placeholder="Search questions (e.g. delivery, dimensions, colors)..."
                  className="w-full h-11 pl-11 pr-10 rounded-full bg-white border border-[#E0F2FE] text-sm sm:text-base text-[#1E293B] placeholder:text-slate-400 shadow-sm focus:outline-none focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#0EA5E9]/20"
                />
                {searchQuery && (
                  <button type="button" onClick={() => { setSearchQuery(''); setOpenKey(null); }} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-[#1E293B] hover:bg-slate-100 cursor-pointer">
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {filteredFaqs.length === 0 ? (
              <div className="bg-white rounded-[24px] border border-[#E0F2FE] p-8 text-center shadow-sm">
                <div className="w-12 h-12 rounded-full bg-[#F0F9FF] text-[#0EA5E9] flex items-center justify-center mx-auto mb-3">
                  <Search className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="font-heading font-bold text-lg text-[#1E293B] mb-1">No matching questions</h2>
                <p className="text-sm text-slate-600 mb-4">Try another keyword or clear the search to see all questions.</p>
                <button type="button" onClick={() => setSearchQuery('')} className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-sm transition-colors cursor-pointer">
                  Clear search
                </button>
              </div>
            ) : (
              <FaqAccordionList groupedFaqs={groupedFaqs} openKey={openKey} onToggle={(key) => setOpenKey((prev) => (prev === key ? null : key))} />
            )}

            <FaqSupportCard whatsappUrl={whatsappUrl} telHref={telHref} />
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default FAQPage;
