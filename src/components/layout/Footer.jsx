import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Heart, ArrowUpRight, ChevronDown } from 'lucide-react';
import Logo from '../ui/Logo';
import FooterSocialRow from './FooterSocialRow';
import { useSettings } from '../../context/SettingsContext';
import { getDirectionsUrl } from '../../utils/location';

const quickLinks = [
  { to: '/', label: 'Home' },
  { to: '/collection', label: 'Collection' },
  { to: '/about', label: 'About Us' },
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
  const [openSection, setOpenSection] = useState(null);
  const directionsUrl = getDirectionsUrl(siteSettings);
  const displayAddress = siteSettings.address || 'Lahore, Pakistan';
  const toggleSection = (section) => setOpenSection((prev) => (prev === section ? null : section));
  const ChevronIcon = ({ isOpen }) => (
    <ChevronDown className={`w-4 h-4 transition-transform duration-300 md:hidden ${isOpen ? 'rotate-180' : ''}`} />
  );

  return (
    <footer className="bg-bg-footer text-text border-t border-border">
      <div className="site-container py-8 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8">
          <div className="col-span-1 md:col-span-2 lg:col-span-2 text-center md:text-left pr-0 lg:pr-10 mb-4 md:mb-0">
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-block hover:opacity-90 transition-opacity"
            >
              <Logo className="h-14 sm:h-16 w-auto mx-auto md:mx-0" text={siteSettings.siteName || 'HappyBunk Kids Furniture'} logoUrl={settings?.logo || null} />
            </Link>
            <p className="mt-4 sm:mt-6 text-text-light text-sm leading-relaxed max-w-sm mx-auto md:mx-0">
              Premium, safe, and beautifully crafted custom furniture designed especially for kids&apos; rooms. Every piece is built with love.
            </p>
          </div>

          <div className="border-b border-border/50 md:border-none pb-4 md:pb-0">
            <button className="w-full flex items-center justify-between md:cursor-default" onClick={() => toggleSection('links')} aria-expanded={openSection === 'links'} aria-label="Toggle Quick Links section">
              <h2 className="text-sm font-bold uppercase tracking-wider text-text md:mb-5">Quick Links</h2>
              <ChevronIcon isOpen={openSection === 'links'} />
            </button>
            <div className={`overflow-hidden transition-all duration-300 ease-in-out md:!max-h-none md:!opacity-100 md:mt-0 ${openSection === 'links' ? 'max-h-[300px] opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
              <ul className="space-y-3">
                {quickLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-sm text-text-light hover:text-primary transition-colors duration-300 block py-1 md:py-0">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-b border-border/50 md:border-none pb-4 md:pb-0">
            <button className="w-full flex items-center justify-between md:cursor-default" onClick={() => toggleSection('support')} aria-expanded={openSection === 'support'} aria-label="Toggle Support & Legal section">
              <h2 className="text-sm font-bold uppercase tracking-wider text-text md:mb-5">Support &amp; Legal</h2>
              <ChevronIcon isOpen={openSection === 'support'} />
            </button>
            <div className={`overflow-hidden transition-all duration-300 ease-in-out md:!max-h-none md:!opacity-100 md:mt-0 ${openSection === 'support' ? 'max-h-[300px] opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
              <ul className="space-y-3">
                {supportLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-sm text-text-light hover:text-primary transition-colors duration-300 block py-1 md:py-0">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-b border-border/50 md:border-none pb-4 md:pb-0">
            <button className="w-full flex items-center justify-between md:cursor-default" onClick={() => toggleSection('contact')} aria-expanded={openSection === 'contact'} aria-label="Toggle Contact Us section">
              <h2 className="text-sm font-bold uppercase tracking-wider text-text md:mb-5">Contact Us</h2>
              <ChevronIcon isOpen={openSection === 'contact'} />
            </button>
            <div className={`overflow-hidden transition-all duration-300 ease-in-out md:!max-h-none md:!opacity-100 md:mt-0 ${openSection === 'contact' ? 'max-h-[300px] opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
              <ul className="space-y-3 text-sm text-text-light">
                <li className="flex items-start gap-3 py-1 md:py-0">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div className="flex flex-col items-start gap-1">
                    <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">{displayAddress}</a>
                    <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#0EA5E9] hover:text-[#0284C7] transition-colors">
                      <span>Get Directions</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3 py-1 md:py-0">
                  <Phone className="w-5 h-5 text-primary shrink-0" />
                  <span>{siteSettings.phone || '+92 300 1234567'}</span>
                </li>
                <li className="flex items-start gap-3 py-1 md:py-0">
                  <Mail className="w-5 h-5 text-primary shrink-0" />
                  <span>{siteSettings.email || 'info@sskids.com'}</span>
                </li>
              </ul>
            </div>
          </div>

          <FooterSocialRow siteSettings={siteSettings} />
        </div>
      </div>

      <div className="border-t border-border">
        <div className="site-container py-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-text-light">
          <p>&copy; {currentYear} {siteSettings.siteName || 'HappyBunk Kids Furniture'}. All rights reserved.</p>
          <p className="flex items-center justify-center sm:justify-start gap-1">Crafted with <Heart className="w-4 h-4 text-red-500 fill-current mx-1" /> for little dreamers</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
