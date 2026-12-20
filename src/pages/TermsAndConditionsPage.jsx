import { useState, useEffect } from 'react';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import PageHeader from '../components/ui/PageHeader';
import { useSettings } from '../context/SettingsContext';
import { cleanBrandAndContactText, formatWhatsAppDisplay } from '../utils/contentCleanup';

function TermsAndConditionsPage() {
  const [termsData, setTermsData] = useState(null);
  const { settings } = useSettings();
  const siteSettings = settings?.settings || {};
  const whatsappDisplay = formatWhatsAppDisplay(siteSettings.whatsapp);

  useEffect(() => {
    const fetchTerms = async () => {
      try {
        const res = await fetch('/api/content/terms');
        if (res.ok) {
          const data = await res.json();
          setTermsData(data);
        }
      } catch (err) {
        console.error('Error fetching terms content:', err);
      }
    };
    fetchTerms();
  }, []);

  const defaultUpdated = `Last updated: ${new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })}`;
  const headerTitle = cleanBrandAndContactText(
    termsData?.title || 'Terms & Conditions',
    whatsappDisplay
  );
  const headerSubtitle = cleanBrandAndContactText(
    termsData?.subtitle || defaultUpdated,
    whatsappDisplay
  );
  const cleanedHtml = termsData?.content
    ? cleanBrandAndContactText(termsData.content, whatsappDisplay)
    : '';
  const contactNumber = whatsappDisplay || '+92 300 1234567';

  return (
    <PageTransition>
      <SEO title="Terms & Conditions" description="Our terms and conditions for custom furniture orders." />

      <PageHeader
        breadcrumbLabel="Terms & Conditions"
        title={headerTitle}
        subtitle={headerSubtitle}
      />

      <section className="section-y bg-[#F8FAFC]">
        <div className="site-container">
          <div className="mx-auto max-w-[760px] bg-white p-6 md:p-10 rounded-[24px] border border-[#E0F2FE] shadow-sm">
            {cleanedHtml ? (
              <div
                className="legal-content"
                dangerouslySetInnerHTML={{ __html: cleanedHtml }}
              />
            ) : (
              <div className="legal-content">
                <h2>1. Custom Orders</h2>
                <p>
                  All our furniture is custom-made to order. Once a design, dimensions, and
                  materials are agreed upon, we require a 50% advance payment to begin production.
                  The remaining 50% is due upon delivery or before dispatch for out-of-city orders.
                </p>

                <h2>2. Modifications and Cancellations</h2>
                <p>
                  Because items are custom-built to your specifications, modifications can only be
                  requested within 48 hours of placing the order. After this period, changes may
                  incur additional costs. Orders cannot be canceled once production has started.
                </p>

                <h2>3. Delivery and Installation</h2>
                <p>
                  Delivery times are estimated and may vary based on order complexity and volume. We
                  offer delivery and installation services within Lahore. For other cities, items
                  are dispatched via reliable courier services, and the customer is responsible for
                  assembly.
                </p>

                <h2>4. Warranty and Returns</h2>
                <p>
                  We take pride in our craftsmanship. If there is a manufacturing defect, please
                  contact us within 3 days of delivery. As all items are custom-made, we do not
                  accept returns or offer refunds for change of mind.
                </p>

                <h2>5. Contact Us</h2>
                <p>
                  For any queries regarding these terms, please reach out to us at{' '}
                  <strong>info@sskids.com</strong> or via WhatsApp at{' '}
                  <strong>{contactNumber}</strong>.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default TermsAndConditionsPage;
