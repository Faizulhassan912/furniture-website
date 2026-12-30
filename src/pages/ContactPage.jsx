import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import PageHeader from '../components/ui/PageHeader';
import AlertModal from '../components/ui/AlertModal';
import ContactCards, { MobileQuickActions } from '../components/contact/ContactCards';
import InquiryFormWizard from '../components/contact/InquiryFormWizard';
import FindUsSection from '../components/contact/FindUsSection';
import { useSettings } from '../context/SettingsContext';
import { getDirectionsUrl, extractAndValidateMapsEmbed } from '../utils/location';
import { formatWhatsAppDisplay, getWhatsAppUrl } from '../utils/contentCleanup';

const INITIAL_FORM = {
  name: '', phone: '', city: '', length: '', width: '', height: '',
  color: '', material: '', childName: '', notes: '', contact_ref: '',
};

function ContactPage() {
  const [searchParams] = useSearchParams();
  const prefilledProduct = searchParams.get('product') || '';
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [alertModal, setAlertModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { settings } = useSettings();

  const siteSettings = settings?.settings || {};
  const rawWhatsapp = siteSettings.whatsapp || siteSettings.phone || '';
  const whatsappDisplay = formatWhatsAppDisplay(rawWhatsapp) || '+92 300 1234567';
  const whatsappUrl = getWhatsAppUrl(rawWhatsapp, 'Hello! I would like to ask about HappyBunk kids furniture.');
  const rawPhone = siteSettings.phone || rawWhatsapp || '';
  const phoneDisplay = formatWhatsAppDisplay(rawPhone) || whatsappDisplay;
  const telHref = rawPhone ? `tel:${rawPhone.replace(/[^+\d]/g, '')}` : '';
  const emailAddress = siteSettings.email || 'info@sskids.com';
  const storeAddress = siteSettings.address || 'Lahore, Pakistan';
  const businessHours = typeof siteSettings.hours === 'string' && siteSettings.hours.trim() ? siteSettings.hours.trim() : '';
  const directionsUrl = getDirectionsUrl(siteSettings);
  const embedCheck = extractAndValidateMapsEmbed(siteSettings.mapsEmbed);
  const validEmbedUrl = embedCheck.valid ? embedCheck.value : '';

  const showError = (title, message) => setAlertModal({ isOpen: true, title, message, type: 'error' });

  const handleNextStep = () => {
    if (currentStep === 1 && (!formData.name || !formData.phone || !formData.city)) {
      showError('Missing Info', 'Please fill in your Name, Phone, and City.');
      return;
    }
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };

  const handlePrevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));
  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.city) {
      showError('Missing Info', 'Please fill in your Name, Phone, and City.');
      setCurrentStep(1);
      return;
    }
    setIsSubmitting(true);
    try {
      let fullMessage = `City: ${formData.city}\n`;
      if (prefilledProduct) fullMessage += `Inquiring about: ${prefilledProduct}\n`;
      if (formData.length || formData.width || formData.height) {
        fullMessage += `Dimensions: ${formData.length}L x ${formData.width}W x ${formData.height}H\n`;
      }
      if (formData.color) fullMessage += `Color: ${formData.color}\n`;
      if (formData.material) fullMessage += `Material: ${formData.material}\n`;
      if (formData.childName) fullMessage += `Child's Name: ${formData.childName}\n`;
      if (formData.notes) fullMessage += `Notes: ${formData.notes}\n`;

      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          subject: prefilledProduct ? `Order Inquiry: ${prefilledProduct}` : 'Product Inquiry',
          message: fullMessage,
          contact_ref: formData.contact_ref,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setIsSubmitted(true);
        setFormData(INITIAL_FORM);
        setTimeout(() => setIsSubmitted(false), 5000);
      } else {
        showError(res.status === 429 ? 'Too Many Requests' : 'Submission Error', data.message || 'Failed to send message, please try again.');
      }
    } catch (error) {
      console.error(error);
      showError('Error', 'An error occurred. Please contact us via WhatsApp directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (prefilledProduct) setCurrentStep(1);
  }, [prefilledProduct]);

  return (
    <PageTransition>
      <SEO title="Contact Us" description="Get in touch to order your custom kids furniture." />
      <PageHeader
        breadcrumbLabel="Contact Us"
        title="Let's Build Something Amazing"
        titleHighlight="Amazing"
        subtitle="Send us your inquiry and tell us what you are looking for. Our Lahore workshop team is happy to help."
      />
      <section className="bg-[#F8FAFC] section-y">
        <div className="site-container">
          <MobileQuickActions whatsappUrl={whatsappUrl} telHref={telHref} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <ContactCards
              whatsappDisplay={whatsappDisplay} whatsappUrl={whatsappUrl}
              phoneDisplay={phoneDisplay} telHref={telHref}
              emailAddress={emailAddress} storeAddress={storeAddress}
              businessHours={businessHours} directionsUrl={directionsUrl}
            />
            <InquiryFormWizard
              formData={formData} handleInputChange={handleInputChange}
              handleSubmit={handleSubmit} handleNextStep={handleNextStep} handlePrevStep={handlePrevStep}
              currentStep={currentStep} isSubmitting={isSubmitting} isSubmitted={isSubmitted}
              onResetSubmitted={() => setIsSubmitted(false)} prefilledProduct={prefilledProduct}
            />
          </div>
          <FindUsSection
            storeAddress={storeAddress} phoneDisplay={phoneDisplay} emailAddress={emailAddress}
            businessHours={businessHours} directionsUrl={directionsUrl} validEmbedUrl={validEmbedUrl}
          />
        </div>
      </section>
      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={() => setAlertModal({ ...alertModal, isOpen: false })}
        title={alertModal.title} message={alertModal.message} type={alertModal.type}
      />
    </PageTransition>
  );
}

export default ContactPage;
