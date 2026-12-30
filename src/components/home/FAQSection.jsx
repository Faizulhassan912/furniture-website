import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const HOME_FAQ_LIMIT = 6;

const fallbackFaqs = [
  {
    question: "How long does it take to deliver an order?",
    answer: "Typically, it takes 2 to 3 weeks to manufacture and deliver your furniture, depending on the complexity of the design and our current order volume."
  },
  {
    question: "Do you deliver out of city?",
    answer: "Yes, we offer delivery services. Delivery charges vary based on your location and the size of the order. Please contact us on WhatsApp with your location for an exact quote."
  },
  {
    question: "What materials do you use?",
    answer: "We use high-quality, sturdy wood and child-safe non-toxic finishes built for everyday family use."
  },
  {
    question: "How do I place an order?",
    answer: "Browse our collection, add your favorite item to the cart, or send us a message on WhatsApp to confirm details and delivery."
  }
];

function FAQSection({ initialFaqData }) {
  const hasBundle = Boolean(initialFaqData && Array.isArray(initialFaqData.faqs) && initialFaqData.faqs.length > 0);
  const [openIndex, setOpenIndex] = useState(0);
  const [faqData, setFaqData] = useState(() =>
    hasBundle
      ? initialFaqData
      : {
          faqs: fallbackFaqs,
          mainTitle: 'Frequently Asked Questions',
          mainSubtitle: 'Everything you need to know about our furniture and delivery.',
        }
  );

  useEffect(() => {
    if (initialFaqData && Array.isArray(initialFaqData.faqs) && initialFaqData.faqs.length > 0) {
      setFaqData(initialFaqData);
      return;
    }
    const fetchFaq = async () => {
      try {
        const res = await fetch('/api/content/faq');
        if (res.ok) {
          const data = await res.json();
          if (data && data.faqs) setFaqData(data);
        }
      } catch (err) {
        console.error('Error fetching FAQs:', err);
      }
    };
    fetchFaq();
  }, [initialFaqData]);

  const allFaqs = Array.isArray(faqData.faqs) ? faqData.faqs : [];
  const visibleFaqs = allFaqs.slice(0, HOME_FAQ_LIMIT);
  const hasMoreFaqs = allFaqs.length > HOME_FAQ_LIMIT;

  return (
    <section className="section-y bg-bg">
      <div className="site-container">
        <div className="reading-width">
          <div className="text-center mb-6 md:mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-text mb-3">{faqData.mainTitle}</h2>
            <p className="text-base sm:text-lg text-text-light">
              {faqData.mainSubtitle}
            </p>
          </div>

          <div className="space-y-3">
            {visibleFaqs.map((faq, index) => (
              <div
                key={index}
                className={`border border-border/50 rounded-2xl shadow-sm overflow-hidden transition-colors duration-300 ${
                  openIndex === index ? 'bg-bg-alt border-primary/30' : 'bg-bg-card hover:border-primary/30'
                }`}
              >
                <button
                  className="w-full px-5 py-4 text-left flex justify-between items-center focus:outline-none cursor-pointer"
                  onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                  aria-expanded={openIndex === index}
                  aria-label={`Toggle answer for: ${faq.question}`}
                >
                  <span className="font-bold text-text text-base sm:text-lg pr-3">{faq.question}</span>
                  <span className={`text-primary shrink-0 transition-transform duration-300 ${openIndex === index ? 'rotate-180' : ''}`}>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    openIndex === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="px-5 pb-5 text-text-light leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {hasMoreFaqs && (
            <div className="mt-8 flex justify-center">
              <Link
                to="/faq"
                className="px-5 py-2 md:px-8 md:py-3 text-sm md:text-base bg-bg-card border-2 border-primary text-primary font-bold rounded-full hover:bg-primary hover:text-white transition-all duration-300"
              >
                View all FAQs
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default FAQSection;
