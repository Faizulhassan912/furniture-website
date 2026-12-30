import { NavLink } from 'react-router-dom';
import { ChevronRight, MessageSquare, Circle } from 'lucide-react';
import { iconMap } from '../ui/DynamicIcon';
import { getWhatsAppUrl } from '../../utils/contentCleanup';

function MobileMenuDrawer({ navLinks, mobileMenuOpen, onClose, settings }) {
  return (
    <div
      className={`md:hidden absolute top-full left-0 right-0 h-[100dvh] z-[100] ${
        mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none delay-500'
      }`}
    >
      <div
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-all duration-500 ease-in-out ${
          mobileMenuOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
      />

      <div
        className={`absolute top-2 right-2 left-2 bg-bg border border-border shadow-2xl rounded-2xl overflow-hidden transition-all duration-500 origin-top-right mobile-menu-scrollable ${
          mobileMenuOpen ? 'scale-100 opacity-100 visible' : 'scale-0 opacity-0 invisible'
        }`}
      >
        <div className="flex flex-col py-1.5 px-2 gap-0.5">
          {navLinks.map((link, index) => {
            const Icon = iconMap[link.icon] || Circle;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 ${
                    isActive ? 'bg-primary/10 text-primary' : 'text-text hover:bg-bg-alt'
                  }`
                }
                style={{ transitionDelay: mobileMenuOpen ? `${index * 50}ms` : '0ms' }}
              >
                {({ isActive }) => (
                  <>
                    <div className={`p-1.5 rounded-lg transition-colors ${isActive ? 'bg-primary text-white' : 'bg-bg-card text-primary shadow-sm'}`}>
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <span className="font-semibold text-[15px]">{link.label}</span>
                    <ChevronRight className={`w-4 h-4 ml-auto transition-transform ${isActive ? 'text-primary' : 'text-text-light group-hover:translate-x-1'}`} />
                  </>
                )}
              </NavLink>
            );
          })}

          <div className="mt-2 pt-2.5 border-t border-border/50">
            <a
              href={getWhatsAppUrl(
                settings?.settings?.whatsapp || settings?.settings?.phone || '',
                'Hello HappyBunk, I have a question about a product.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex items-center justify-center w-full gap-2 bg-primary hover:bg-primary-dark text-white font-semibold text-sm py-3 rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              <MessageSquare className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MobileMenuDrawer;
