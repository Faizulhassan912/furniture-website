import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import PageHeader from '../components/ui/PageHeader';
import { useSettings } from '../context/SettingsContext';
import {
  Paperclip,
  Phone,
  MessageCircle,
  Mail,
  ClipboardList,
  MapPin,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import AlertModal from '../components/ui/AlertModal';
import { getDirectionsUrl, extractAndValidateMapsEmbed } from '../utils/location';
import { formatWhatsAppDisplay, getWhatsAppUrl } from '../utils/contentCleanup';

function ContactPage() {
  const [searchParams] = useSearchParams();
  const prefilledProduct = searchParams.get('product') || '';
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    city: '',
    length: '',
    width: '',
    height: '',
    color: '',
    material: '',
    childName: '',
    notes: '',
    contact_ref: '',
  });
  const [alertModal, setAlertModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
  });
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  const handleNextStep = () => {
    if (currentStep === 1 && (!formData.name || !formData.phone || !formData.city)) {
      setAlertModal({
        isOpen: true,
        title: 'Missing Info',
        message: 'Please fill in your Name, Phone, and City.',
        type: 'error',
      });
      return;
    }
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
  };

  const handlePrevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { settings } = useSettings();

  const siteSettings = settings?.settings || {};
  const rawWhatsapp = siteSettings.whatsapp || siteSettings.phone || '';
  const whatsappDisplay = formatWhatsAppDisplay(rawWhatsapp) || '+92 300 1234567';
  const whatsappUrl = getWhatsAppUrl(
    rawWhatsapp,
    'Hello! I would like to discuss a custom kids furniture order.'
  );
  const rawPhone = siteSettings.phone || rawWhatsapp || '';
  const phoneDisplay = formatWhatsAppDisplay(rawPhone) || whatsappDisplay;
  const telHref = rawPhone ? `tel:${rawPhone.replace(/[^+\d]/g, '')}` : '';
  const emailAddress = siteSettings.email || 'info@sskids.com';
  const storeAddress = siteSettings.address || 'Lahore, Pakistan';
  const businessHours =
    typeof siteSettings.hours === 'string' && siteSettings.hours.trim()
      ? siteSettings.hours.trim()
      : '';
  const directionsUrl = getDirectionsUrl(siteSettings);
  const embedCheck = extractAndValidateMapsEmbed(siteSettings.mapsEmbed);
  const validEmbedUrl = embedCheck.valid ? embedCheck.value : '';

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.city) {
      setAlertModal({
        isOpen: true,
        title: 'Missing Info',
        message: 'Please fill in your Name, Phone, and City.',
        type: 'error',
      });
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
          subject: prefilledProduct ? `Order Inquiry: ${prefilledProduct}` : 'Custom Order Inquiry',
          message: fullMessage,
          contact_ref: formData.contact_ref,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setIsSubmitted(true);
        setFormData({
          name: '',
          phone: '',
          city: '',
          length: '',
          width: '',
          height: '',
          color: '',
          material: '',
          childName: '',
          notes: '',
          contact_ref: '',
        });
        setTimeout(() => setIsSubmitted(false), 5000);
      } else {
        setAlertModal({
          isOpen: true,
          title: res.status === 429 ? 'Too Many Requests' : 'Submission Error',
          message: data.message || 'Failed to send message, please try again.',
          type: 'error',
        });
      }
    } catch (error) {
      console.error(error);
      setAlertModal({
        isOpen: true,
        title: 'Error',
        message: 'An error occurred. Please contact us via WhatsApp directly.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (prefilledProduct) {
      setCurrentStep(1);
    }
  }, [prefilledProduct]);

  const inputClasses =
    'w-full px-4 py-3 rounded-xl border border-[#E0F2FE] bg-[#F8FAFC] text-[#1E293B] placeholder:text-slate-400 focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#0EA5E9]/20 outline-none transition-all duration-200';

  return (
    <PageTransition>
      <SEO title="Contact Us" description="Get in touch to order your custom kids furniture." />

      <PageHeader
        breadcrumbLabel="Contact Us"
        title="Let's Build Something Amazing"
        titleHighlight="Amazing"
        subtitle="Share your room dimensions, design reference, or questions and our Lahore workshop team will help you customize every detail."
      />

      {/* Contact Workspace + Direct Methods */}
      <section className="bg-[#F8FAFC] section-y">
        <div className="site-container">
          {/* Mobile Quick Actions First (WhatsApp & Call) */}
          <div className="grid grid-cols-2 gap-3 mb-6 lg:hidden">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-sm py-3 px-4 rounded-2xl shadow-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Chat now</span>
            </a>
            <a
              href={telHref || '#'}
              className="flex items-center justify-center gap-2 bg-white border border-[#E0F2FE] text-[#1E293B] hover:border-[#0EA5E9] hover:text-[#0EA5E9] font-bold text-sm py-3 px-4 rounded-2xl shadow-sm transition-colors"
            >
              <Phone className="w-4 h-4 text-[#0EA5E9] shrink-0" aria-hidden="true" />
              <span>Call us</span>
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Column (Desktop 5/12): Contact Cards — Email & Address appear after form on mobile */}
            <div className="order-2 lg:order-1 lg:col-span-5 space-y-4">
              {/* Primary WhatsApp Card (desktop) */}
              <div className="hidden lg:block bg-[#F0F9FF] rounded-[20px] border border-[#0EA5E9]/30 p-5 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-full bg-[#0EA5E9] text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-heading font-bold text-[#1E293B] text-base">WhatsApp</h2>
                    <p className="text-sm font-semibold text-[#0284C7] mt-0.5 break-words">
                      {whatsappDisplay}
                    </p>
                    {businessHours && (
                      <p className="text-xs text-slate-600 mt-1">{businessHours}</p>
                    )}
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-xs sm:text-sm px-4 py-2 rounded-full shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
                    >
                      <span>Chat now</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Call Card (desktop) */}
              <div className="hidden lg:block bg-white rounded-[20px] border border-[#E0F2FE] p-5 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] text-[#0EA5E9] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-heading font-bold text-[#1E293B] text-base">Call</h2>
                    <a
                      href={telHref || '#'}
                      className="text-sm font-semibold text-[#0284C7] hover:underline mt-0.5 inline-block break-words"
                    >
                      {phoneDisplay}
                    </a>
                    {businessHours && (
                      <p className="text-xs text-slate-500 mt-1">{businessHours}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Email Card */}
              <div className="bg-white rounded-[20px] border border-[#E0F2FE] p-5 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] text-[#0EA5E9] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-heading font-bold text-[#1E293B] text-base">Email</h2>
                    <a
                      href={`mailto:${emailAddress}`}
                      className="text-sm font-semibold text-[#0284C7] hover:underline mt-0.5 inline-block break-all"
                    >
                      {emailAddress}
                    </a>
                  </div>
                </div>
              </div>

              {/* Address Card */}
              <div className="bg-white rounded-[20px] border border-[#E0F2FE] p-5 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] text-[#0EA5E9] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-heading font-bold text-[#1E293B] text-base">Workshop Address</h2>
                    <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{storeAddress}</p>
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0EA5E9] hover:text-[#0284C7] transition-colors"
                    >
                      <span>Get Directions</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (Desktop 7/12): Multi-step Form Card */}
            <div className="order-1 lg:order-2 lg:col-span-7 bg-white rounded-[24px] shadow-sm border border-[#E0F2FE] p-5 sm:p-8">
              {isSubmitted ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-10">
                  <div className="w-16 h-16 bg-primary/15 text-primary rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#1E293B] font-heading">
                    Request Sent!
                  </h2>
                  <p className="text-slate-600 text-base max-w-md">
                    Thank you for reaching out. Our workshop team will review your details and reach out on WhatsApp or phone.
                  </p>
                  <button
                    type="button"
                    className="mt-4 border-2 border-[#0EA5E9] text-[#0EA5E9] px-7 py-2.5 rounded-full font-bold hover:bg-[#0EA5E9] hover:text-white transition-colors cursor-pointer"
                    onClick={() => setIsSubmitted(false)}
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form className="space-y-4 md:space-y-5" onSubmit={handleSubmit}>
                  {/* Off-screen honeypot field to filter automated bot submissions */}
                  <input
                    type="text"
                    name="contact_ref"
                    value={formData.contact_ref}
                    onChange={handleInputChange}
                    autoComplete="off"
                    tabIndex={-1}
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: '-9999px',
                      width: '1px',
                      height: '1px',
                      opacity: 0,
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Step Indicator */}
                  <div className="relative mb-8 max-w-md mx-auto px-2">
                    <div className="absolute top-1/2 left-8 right-8 h-1.5 bg-slate-200 -translate-y-1/2 rounded-full z-0" />
                    <div
                      className="absolute top-1/2 left-8 h-1.5 bg-[#0EA5E9] -translate-y-1/2 transition-all duration-500 ease-in-out rounded-full z-0"
                      style={{
                        width: `calc(${(currentStep - 1) * 50}% - ${currentStep === 1 ? 0 : 32}px)`,
                      }}
                    />

                    <div className="flex items-center justify-between relative z-10">
                      {[1, 2, 3].map((step) => (
                        <div
                          key={step}
                          className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-base transition-all duration-300 border-2 ${
                            currentStep === step
                              ? 'bg-[#0EA5E9] text-white scale-110 border-[#0EA5E9] shadow-md'
                              : currentStep > step
                                ? 'bg-[#0EA5E9] text-white border-[#0EA5E9]'
                                : 'bg-white border-slate-200 text-slate-500'
                          }`}
                        >
                          {currentStep > step ? (
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            step
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Step 1: Contact Info */}
                  <div className={currentStep === 1 ? 'block' : 'hidden'}>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] font-heading mb-5 text-center">
                      Your Information
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-name" className="block text-sm font-medium text-[#1E293B] mb-1.5">
                          Full Name <span className="text-[#F59E0B]">*</span>
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className={inputClasses}
                          placeholder="Your full name"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-phone" className="block text-sm font-medium text-[#1E293B] mb-1.5">
                          Contact Number <span className="text-[#F59E0B]">*</span>
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className={inputClasses}
                          placeholder="e.g. +92 3XX XXXXXXX"
                        />
                      </div>
                    </div>
                    <div className="mt-4">
                      <label htmlFor="contact-city" className="block text-sm font-medium text-[#1E293B] mb-1.5">
                        Delivery City <span className="text-[#F59E0B]">*</span>
                      </label>
                      <input
                        id="contact-city"
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className={inputClasses}
                        placeholder="e.g. Lahore, Karachi, Islamabad"
                      />
                    </div>
                  </div>

                  {/* Step 2: Furniture Details */}
                  <div className={currentStep === 2 ? 'block' : 'hidden'}>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] font-heading mb-5 text-center">
                      Furniture Details
                    </h2>

                    {prefilledProduct && (
                      <div className="mb-4 p-3.5 bg-[#F0F9FF] rounded-xl border border-[#E0F2FE]">
                        <p className="text-sm text-[#1E293B]">
                          <ClipboardList className="inline-block w-4 h-4 mr-1 text-[#0EA5E9] -mt-0.5" /> Inquiring about:{' '}
                          <span className="font-bold">{prefilledProduct}</span>
                        </p>
                      </div>
                    )}

                    <label className="block text-sm font-medium text-[#1E293B] mb-1.5">
                      Dimensions (inches)
                    </label>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <input
                        type="number"
                        name="length"
                        value={formData.length}
                        onChange={handleInputChange}
                        className={inputClasses}
                        placeholder="Length"
                      />
                      <input
                        type="number"
                        name="width"
                        value={formData.width}
                        onChange={handleInputChange}
                        className={inputClasses}
                        placeholder="Width"
                      />
                      <input
                        type="number"
                        name="height"
                        value={formData.height}
                        onChange={handleInputChange}
                        className={inputClasses}
                        placeholder="Height"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[#1E293B] mb-1.5">
                          Color Choice
                        </label>
                        <input
                          type="text"
                          name="color"
                          value={formData.color}
                          onChange={handleInputChange}
                          className={inputClasses}
                          placeholder="e.g. White, Sky Blue, Natural Wood"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#1E293B] mb-1.5">
                          Wood / Material Type
                        </label>
                        <select
                          name="material"
                          value={formData.material}
                          onChange={handleInputChange}
                          className={inputClasses}
                        >
                          <option value="">Select material</option>
                          <option value="pine">Pine Wood</option>
                          <option value="oak">Oak Wood</option>
                          <option value="birch">Birch Plywood</option>
                          <option value="mdf">MDF Board</option>
                          <option value="plywood">Plywood</option>
                          <option value="other">Other (specify in notes)</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-4">
                      <label className="block text-sm font-medium text-[#1E293B] mb-1.5">
                        Child&apos;s Name{' '}
                        <span className="text-slate-500 font-normal">(for optional engraving)</span>
                      </label>
                      <input
                        type="text"
                        name="childName"
                        value={formData.childName}
                        onChange={handleInputChange}
                        className={inputClasses}
                        placeholder="Leave blank if not needed"
                      />
                    </div>

                    <div className="mt-4">
                      <label className="block text-sm font-medium text-[#1E293B] mb-1.5">
                        Special Requests / Notes
                      </label>
                      <textarea
                        rows="3"
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        className={`${inputClasses} resize-none`}
                        placeholder="Any specific requirements, design preferences, questions, or reference links..."
                      />
                    </div>
                  </div>

                  {/* Step 3: Reference Design */}
                  <div className={currentStep === 3 ? 'block' : 'hidden'}>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] font-heading mb-5 text-center">
                      Reference Design
                    </h2>

                    <div className="border-2 border-dashed border-[#E0F2FE] rounded-2xl p-8 text-center hover:border-[#0EA5E9]/50 transition-colors duration-200 bg-[#F8FAFC]">
                      <div className="mb-3 flex justify-center">
                        <Paperclip className="w-9 h-9 text-[#0EA5E9] opacity-70" aria-hidden="true" />
                      </div>
                      <p className="font-medium text-[#1E293B]">
                        Share design links in Notes or send photos directly on WhatsApp
                      </p>
                      <p className="text-sm text-slate-500 mt-1">
                        Submit this request and we&apos;ll continue on WhatsApp if you have reference photos.
                      </p>
                    </div>
                  </div>

                  {/* Wizard Navigation */}
                  <div className="flex items-center justify-between pt-5 mt-5 border-t border-slate-100">
                    {currentStep > 1 ? (
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="px-6 py-2.5 rounded-full border border-[#E0F2FE] text-[#1E293B] font-bold hover:bg-[#F0F9FF] transition-colors cursor-pointer"
                      >
                        Back
                      </button>
                    ) : (
                      <div />
                    )}

                    {currentStep < 3 ? (
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="px-7 py-2.5 rounded-full bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-bold transition-colors shadow-sm ml-auto cursor-pointer"
                      >
                        Next Step
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-7 py-2.5 rounded-full bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold transition-colors shadow-sm disabled:opacity-50 ml-auto cursor-pointer"
                      >
                        {isSubmitting ? 'Sending...' : 'Submit Request'}
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Full-width Find Us Section */}
          <section aria-labelledby="find-us-heading" className="mt-10 md:mt-12">
            <div className="mb-5">
              <h2 id="find-us-heading" className="text-2xl md:text-3xl font-bold text-[#1E293B] font-heading">
                Find Us
              </h2>
              <div className="w-14 h-1 bg-[#F59E0B] rounded-full mt-2" aria-hidden="true" />
            </div>

            <div
              className={`grid grid-cols-1 ${
                validEmbedUrl ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]' : ''
              } gap-5 items-stretch`}
            >
              <div className="bg-white rounded-[20px] border border-[#E0F2FE] p-6 shadow-sm flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Address</p>
                      <p className="text-sm sm:text-base font-medium text-[#1E293B] mt-0.5">{storeAddress}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Phone</p>
                      <p className="text-sm sm:text-base font-medium text-[#1E293B] mt-0.5">{phoneDisplay}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Email</p>
                      <p className="text-sm sm:text-base font-medium text-[#1E293B] mt-0.5">{emailAddress}</p>
                    </div>
                  </div>
                  {businessHours && (
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] flex items-center justify-center shrink-0">
                        <Clock className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Hours</p>
                        <p className="text-sm sm:text-base font-medium text-[#1E293B] mt-0.5">{businessHours}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-bold text-sm px-5 py-2.5 rounded-full shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
                  >
                    <span>Open in Google Maps</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {validEmbedUrl && (
                <div className="w-full overflow-hidden rounded-[20px] border border-[#E0F2FE] shadow-sm bg-[#F8FAFC]">
                  <iframe
                    src={validEmbedUrl}
                    title="HappyBunk Kids Furniture Location Map"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="w-full h-[360px] md:h-[420px] border-0 block"
                  />
                </div>
              )}
            </div>
          </section>
        </div>
      </section>

      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={() => setAlertModal({ ...alertModal, isOpen: false })}
        title={alertModal.title}
        message={alertModal.message}
        type={alertModal.type}
      />
    </PageTransition>
  );
}

export default ContactPage;
