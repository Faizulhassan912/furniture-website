import { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import Logo from '../ui/Logo';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';

import { ShoppingCart, ChevronRight, MessageSquare, Circle } from 'lucide-react';
import { iconMap } from '../ui/DynamicIcon';

const navLinks = [
  { to: '/', label: 'Home', icon: 'Home' },
  { to: '/collection', label: 'Shop', icon: 'LayoutGrid' },
  { to: '/about', label: 'About', icon: 'Info' },
  { to: '/contact', label: 'Contact', icon: 'MessageSquare' },
];

function Header() {
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.scrollY > 40;
  });
  const [bannersData, setBannersData] = useState(null);
  const { cartItems, setIsCartOpen } = useCart();
  const { settings } = useSettings();
  const headerWrapperRef = useRef(null);
  const navHeaderRef = useRef(null);
  const saleBarRef = useRef(null);

  const isTransparent = isHomePage && !isScrolled && !mobileMenuOpen;

  useEffect(() => {
    const updateScrollState = () => {
      setIsScrolled(window.scrollY > 40);
    };
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, [pathname]);

  // Measure actual header + sale bar heights so hero & inner pages never clip or leave gaps
  useEffect(() => {
    const syncHeaderMetrics = () => {
      const root = document.documentElement;
      const totalHeight = headerWrapperRef.current?.getBoundingClientRect().height || 0;
      const navHeight = navHeaderRef.current?.getBoundingClientRect().height || 0;
      const saleHeight = saleBarRef.current?.getBoundingClientRect().height || 0;

      if (totalHeight > 0) root.style.setProperty('--header-height', `${Math.round(totalHeight)}px`);
      if (navHeight > 0) root.style.setProperty('--navbar-height', `${Math.round(navHeight)}px`);
      root.style.setProperty('--sale-bar-height', `${Math.round(saleHeight)}px`);
    };

    syncHeaderMetrics();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncHeaderMetrics) : null;
    if (observer && headerWrapperRef.current) {
      observer.observe(headerWrapperRef.current);
    }
    window.addEventListener('resize', syncHeaderMetrics, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncHeaderMetrics);
    };
  }, [bannersData, isTransparent]);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await fetch('/api/content/banners');
        if (res.ok) {
          const data = await res.json();
          setBannersData(data);
        }
      } catch (err) {
        console.error('Error fetching banners:', err);
      }
    };
    fetchBanners();
  }, []);

  useEffect(() => {
    const preventScroll = (e) => {
      // Allow scrolling inside the menu if needed, but generally block it
      const target = e.target;
      if (!target.closest('.mobile-menu-scrollable')) {
        e.preventDefault();
      }
    };

    if (mobileMenuOpen) {
      document.addEventListener('touchmove', preventScroll, { passive: false });
      document.addEventListener('wheel', preventScroll, { passive: false });
    }

    return () => {
      document.removeEventListener('touchmove', preventScroll);
      document.removeEventListener('wheel', preventScroll);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <div ref={headerWrapperRef} className="fixed top-0 left-0 right-0 z-[60] flex flex-col">
        {/* Top Promo Bar */}
        {/* {bannersData?.promoText && (
          <div ref={saleBarRef} className="bg-primary text-text-on-primary text-center py-2 text-sm font-bold tracking-wide w-full shadow-md shrink-0">
            {bannersData.promoText}
          </div>
        )} */}

        <header
          ref={navHeaderRef}
          className={`relative z-50 transition-all duration-300 shrink-0 ${isTransparent
              ? 'bg-[linear-gradient(to_bottom,rgba(15,23,42,0.55)_0%,rgba(15,23,42,0.28)_65%,transparent_100%)] border-0 shadow-none'
              : 'bg-bg-card/90 backdrop-blur-md border-0 shadow-[0_1px_12px_rgba(15,23,42,0.08)]'
            }`}
        >
          <nav className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-2 md:py-1.5">
              {/* Logo */}
              <div className="flex shrink-0 items-center">
                <Link
                  to="/"
                  className="flex items-center gap-2 hover:opacity-90 transition-opacity"
                  aria-label="HappyBunk Kids Furniture Home"
                >
                  <Logo
                    className="h-8 md:h-14 w-auto"
                    text={settings?.settings?.siteName || 'HappyBunk Kids Furniture'}
                    logoUrl={settings?.logo || null}
                    isTransparentHeader={isTransparent}
                  />
                </Link>
              </div>

              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center gap-8">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      `relative text-sm font-semibold transition-colors duration-300 py-1 ${isTransparent
                        ? isActive
                          ? 'text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.55)]'
                          : 'text-white/95 hover:text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.55)]'
                        : isActive
                          ? 'text-primary'
                          : 'text-text-light hover:text-primary'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {link.label}
                        <span
                          className={`absolute -bottom-1 left-0 h-0.5 rounded-full transition-all duration-300 ${isTransparent ? 'bg-white' : 'bg-primary'
                            } ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`}
                        />
                      </>
                    )}
                  </NavLink>
                ))}

                {/* CTA Button & Cart */}
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setIsCartOpen(true)}
                    className={`relative p-2 rounded-full transition-colors border shadow-sm cursor-pointer ${isTransparent
                        ? 'bg-slate-900/30 text-white border-white/30 backdrop-blur-sm hover:bg-white/25'
                        : 'bg-bg-alt text-text hover:bg-accent hover:text-white border-border'
                      }`}
                    aria-label="Open Cart"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    {cartItems?.length > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border border-bg-card">
                        {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                      </span>
                    )}
                  </button>

                  <Link
                    to="/collection"
                    className="bg-accent hover:bg-accent-dark text-text-on-accent text-sm font-semibold px-5 py-2.5 rounded-full transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
                  >
                    Shop Now
                  </Link>
                </div>
              </div>

              {/* Mobile Cart & Hamburger (36px buttons for compact ~56px mobile header) */}
              <div className="flex items-center gap-2 md:hidden">
                <button
                  onClick={() => setIsCartOpen(true)}
                  className={`relative w-9 h-9 flex items-center justify-center rounded-full transition-colors border shadow-sm cursor-pointer ${isTransparent
                      ? 'bg-slate-900/30 text-white border-white/30 backdrop-blur-sm'
                      : 'bg-bg-alt text-text hover:bg-accent hover:text-white border-border'
                    }`}
                  aria-label="Open Cart"
                >
                  <ShoppingCart className="w-[18px] h-[18px]" />
                  {cartItems?.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border border-bg-card shadow-sm">
                      {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors cursor-pointer border shadow-sm z-[110] ${isTransparent
                      ? 'bg-slate-900/30 text-white border-white/30 backdrop-blur-sm'
                      : 'text-text bg-bg-alt hover:bg-primary hover:text-white border-border'
                    }`}
                  aria-label="Toggle navigation menu"
                  aria-expanded={mobileMenuOpen}
                >
                  <div className="w-5 h-4 relative flex flex-col justify-between">
                    <span className={`w-full h-0.5 bg-current rounded-full transition-all duration-300 origin-center ${mobileMenuOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
                    <span className={`w-full h-0.5 bg-current rounded-full transition-all duration-300 ${mobileMenuOpen ? 'opacity-0 scale-0' : ''}`} />
                    <span className={`w-full h-0.5 bg-current rounded-full transition-all duration-300 origin-center ${mobileMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
                  </div>
                </button>
              </div>
            </div>
          </nav>

          {/* Full-Page Backdrop & Dropdown Menu */}
          <div
            className={`md:hidden absolute top-full left-0 right-0 h-[100dvh] z-[100] ${mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none delay-500'
              }`}
          >
            {/* Dark Shadow Backdrop covering the page */}
            <div
              className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-all duration-500 ease-in-out ${mobileMenuOpen ? 'opacity-100' : 'opacity-0'
                }`}
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Dropdown Menu Container */}
            <div
              className={`absolute top-2 right-2 left-2 bg-bg border border-border shadow-2xl rounded-2xl overflow-hidden transition-all duration-500 origin-top-right mobile-menu-scrollable ${mobileMenuOpen ? 'scale-100 opacity-100 visible' : 'scale-0 opacity-0 invisible'
                }`}
            >
              <div className="flex flex-col py-2 px-2 gap-1">
                {navLinks.map((link, index) => {
                  const Icon = iconMap[link.icon] || Circle;
                  return (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.to === '/'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 ${isActive
                          ? 'bg-primary/10 text-primary'
                          : 'text-text hover:bg-bg-alt'
                        }`
                      }
                      style={{ transitionDelay: mobileMenuOpen ? `${index * 50}ms` : '0ms' }}
                    >
                      {({ isActive }) => (
                        <>
                          <div className={`p-2 rounded-xl transition-colors ${isActive ? 'bg-primary text-white' : 'bg-bg-card text-primary shadow-sm'}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="font-semibold text-lg">{link.label}</span>
                          <ChevronRight className={`w-4 h-4 ml-auto transition-transform ${isActive ? 'text-primary' : 'text-text-light group-hover:translate-x-1'}`} />
                        </>
                      )}
                    </NavLink>
                  );
                })}

                <div className="mt-4 pt-4 border-t border-border/50">
                  <Link
                    to="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center w-full gap-2 bg-primary hover:bg-primary-dark text-white font-semibold py-4 rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                  >
                    <MessageSquare className="w-5 h-5" />
                    Get a Custom Quote
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </header>
      </div>
    </>
  );
}

export default Header;
