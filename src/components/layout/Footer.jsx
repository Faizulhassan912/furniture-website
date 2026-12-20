import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Heart, ArrowUpRight, MessageCircle } from 'lucide-react';
import Logo from '../ui/Logo';
import { useSettings } from '../../context/SettingsContext';
import { getDirectionsUrl } from '../../utils/location';
import { formatWhatsAppDisplay, getWhatsAppUrl } from '../../utils/contentCleanup';

const quickLinks = [
  { to: '/', label: 'Home' },
  { to: '/collection', label: 'Shop' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Custom Order' },
  { to: '/contact', label: 'Contact' },
];

const supportLinks = [
  { to: '/faq', label: 'FAQs' },
  { to: '/testimonials', label: 'Testimonials' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms & Conditions' },
];

function Footer() {
  const currentYear = new Date().getFullYear();
  const { settings } = useSettings();
  const siteSettings = settings?.settings || {};

  const directionsUrl = getDirectionsUrl(siteSettings);
  const displayAddress = siteSettings.address || 'Lahore, Pakistan';
  const rawPhone = siteSettings.phone || '+92 300 1234567';
  const displayPhone = formatWhatsAppDisplay(rawPhone) || rawPhone;
  const telHref = `tel:${rawPhone.replace(/[^+\d]/g, '')}`;
  const displayEmail = siteSettings.email || 'info@sskids.com';
  const rawWhatsapp = siteSettings.whatsapp || '';
  const whatsappUrl = rawWhatsapp
    ? getWhatsAppUrl(rawWhatsapp, 'Hello! I am interested in custom kids furniture.')
    : '';

  const socialItems = [
    {
      label: 'Facebook',
      url: typeof siteSettings.facebook === 'string' ? siteSettings.facebook.trim() : '',
      hoverClass: 'hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white',
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
        </svg>
      ),
    },
    {
      label: 'Instagram',
      url: typeof siteSettings.instagram === 'string' ? siteSettings.instagram.trim() : '',
      hoverClass: 'hover:bg-[#E4405F] hover:border-[#E4405F] hover:text-white',
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      label: 'WhatsApp',
      url: whatsappUrl,
      hoverClass: 'hover:bg-[#25D366] hover:border-[#25D366] hover:text-white',
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z" />
        </svg>
      ),
    },
  ].filter((item) => Boolean(item.url));

  const footerLinkClass =
    'text-[14.5px] text-slate-600 hover:text-[#0EA5E9] hover:underline underline-offset-4 transition-colors duration-150 inline-block';

  return (
    <footer className="bg-[#F0F9FF] text-[#1E293B]">
      {/* Thin 3px top gradient line */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#0EA5E9] to-[#F59E0B]" aria-hidden="true" />

      {/* Main Footer Content */}
      <div className="site-container py-10 md:py-12">
        <div className="grid grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)] gap-8 lg:gap-10">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" className="inline-block hover:opacity-90 transition-opacity">
              <Logo
                className="h-12 md:h-14 w-auto"
                text={siteSettings.siteName || 'HappyBunk Kids Furniture'}
                logoUrl={settings?.logo || null}
              />
            </Link>
            <p className="mt-3 text-slate-600 text-sm leading-relaxed max-w-xs line-clamp-2">
              Premium, safe, and beautifully crafted custom furniture designed especially for kids&apos; rooms.
            </p>
            {socialItems.length > 0 && (
              <div className="mt-4 flex items-center gap-2.5">
                {socialItems.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow us on ${social.label}`}
                    className={`w-10 h-10 rounded-full bg-white border border-[#E0F2FE] text-slate-600 shadow-sm flex items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2 ${social.hoverClass}`}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links Column */}
          <div className="col-span-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1E293B] mb-3.5">
              Quick Links
            </h2>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className={footerLinkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Legal Column */}
          <div className="col-span-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1E293B] mb-3.5">
              Support &amp; Legal
            </h2>
            <ul className="space-y-2.5">
              {supportLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={footerLinkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="col-span-2 lg:col-span-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1E293B] mb-3.5">
              Contact
            </h2>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#0EA5E9] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col items-start gap-0.5">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0EA5E9] transition-colors leading-snug"
                  >
                    {displayAddress}
                  </a>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#0EA5E9] hover:text-[#0284C7] transition-colors"
                  >
                    <span>Get Directions</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#0EA5E9] shrink-0" aria-hidden="true" />
                <a href={telHref} className="hover:text-[#0EA5E9] hover:underline underline-offset-4 transition-colors">
                  {displayPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#0EA5E9] shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${displayEmail}`}
                  className="hover:text-[#0EA5E9] hover:underline underline-offset-4 transition-colors break-all"
                >
                  {displayEmail}
                </a>
              </li>
            </ul>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-xs sm:text-sm font-bold px-4 py-2 rounded-full shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
              >
                Request a Quote
              </Link>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 border border-[#0EA5E9] text-[#0284C7] hover:bg-[#0EA5E9] hover:text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-[#E0F2FE]">
        <div className="site-container py-4 flex flex-col sm:flex-row flex-wrap justify-between items-center gap-2 text-[13px] text-slate-500 text-center sm:text-left">
          <p>
            &copy; {currentYear} {siteSettings.siteName || 'HappyBunk Kids Furniture'}. All rights reserved.
          </p>
          <p className="inline-flex items-center justify-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-red-500 fill-current" aria-hidden="true" /> for little dreamers
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
