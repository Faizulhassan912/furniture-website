import { useState, useEffect } from 'react';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import PageHeader from '../components/ui/PageHeader';
import { useSettings } from '../context/SettingsContext';
import { cleanBrandAndContactText, formatWhatsAppDisplay } from '../utils/contentCleanup';

function PrivacyPolicyPage() {
  const [privacyData, setPrivacyData] = useState(null);
  const { settings } = useSettings();
  const siteSettings = settings?.settings || {};
  const whatsappDisplay = formatWhatsAppDisplay(siteSettings.whatsapp);

  useEffect(() => {
    const fetchPrivacy = async () => {
      try {
        const res = await fetch('/api/content/privacy');
        if (res.ok) {
          const data = await res.json();
          setPrivacyData(data);
        }
      } catch (err) {
        console.error('Error fetching privacy content:', err);
      }
    };
    fetchPrivacy();
  }, []);

  const defaultUpdated = `Last updated: ${new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })}`;
  const headerTitle = cleanBrandAndContactText(
    privacyData?.title || 'Privacy Policy',
    whatsappDisplay
  );
  const headerSubtitle = cleanBrandAndContactText(
    privacyData?.subtitle || defaultUpdated,
    whatsappDisplay
  );
  const cleanedHtml = privacyData?.content
    ? cleanBrandAndContactText(privacyData.content, whatsappDisplay)
    : '';
  const contactNumber = whatsappDisplay || '+92 300 1234567';

  return (
    <PageTransition>
      <SEO title="Privacy Policy" description="Our privacy policy and data practices." />

      <PageHeader
        breadcrumbLabel="Privacy Policy"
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
                <h2>1. Information We Collect</h2>
                <p>
                  We collect information that you provide directly to us when you request a custom
                  quote, place an order, or contact us for support. This may include your name,
                  email address, phone number, delivery address, and any specific details you share
                  about your furniture requirements.
                </p>

                <h2>2. How We Use Your Information</h2>
                <p>
                  We use the information we collect to fulfill your orders, communicate with you
                  about your custom designs, provide customer support, and improve our services. We
                  do not sell or rent your personal information to third parties.
                </p>

                <h2>3. Data Security</h2>
                <p>
                  We take reasonable measures to help protect information about you from loss,
                  theft, misuse, and unauthorized access. However, no security system is
                  impenetrable, and we cannot guarantee the security of our databases.
                </p>

                <h2>4. Contact Us</h2>
                <p>
                  If you have any questions about this Privacy Policy, please contact us at{' '}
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

export default PrivacyPolicyPage;
