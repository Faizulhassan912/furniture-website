import { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import Logo from '../ui/Logo';
import MobileMenuDrawer from './MobileMenuDrawer';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';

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
  const [isScrolled, setIsScrolled] = useState(() => (typeof window !== 'undefined' ? window.scrollY > 40 : false));
  const { cartItems, setIsCartOpen } = useCart();
  const { settings } = useSettings();
  const headerWrapperRef = useRef(null);
  const navHeaderRef = useRef(null);
  const saleBarRef = useRef(null);

  const isTransparent = isHomePage && !isScrolled && !mobileMenuOpen;
  const cartCount = cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 40);
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, [pathname]);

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
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncHeaderMetrics) : null;
    if (observer && headerWrapperRef.current) observer.observe(headerWrapperRef.current);
    window.addEventListener('resize', syncHeaderMetrics, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncHeaderMetrics);
    };
  }, [isTransparent]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const preventScroll = (e) => {
      if (!e.target.closest('.mobile-menu-scrollable')) e.preventDefault();
    };
    document.addEventListener('touchmove', preventScroll, { passive: false });
    document.addEventListener('wheel', preventScroll, { passive: false });
    return () => {
      document.removeEventListener('touchmove', preventScroll);
      document.removeEventListener('wheel', preventScroll);
    };
  }, [mobileMenuOpen]);

  return (
    <div ref={headerWrapperRef} data-mobile-menu-open={mobileMenuOpen ? 'true' : undefined} className="fixed top-0 left-0 right-0 z-[60] flex flex-col">
      <header
        ref={navHeaderRef}
        className={`relative z-50 transition-all duration-300 shrink-0 ${
          isTransparent
            ? 'bg-[linear-gradient(to_bottom,rgba(15,23,42,0.55)_0%,rgba(15,23,42,0.28)_65%,transparent_100%)] border-0 shadow-none'
            : 'bg-bg-card/90 backdrop-blur-md border-0 shadow-[0_1px_12px_rgba(15,23,42,0.08)]'
        }`}
      >
        <nav className="site-container">
          <div className="flex items-center justify-between py-2 md:py-1.5">
            <div className="flex shrink-0 items-center">
              <Link
                to="/"
                onClick={(e) => {
                  if (pathname === '/') {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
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

            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to} to={link.to} end={link.to === '/'}
                  className={({ isActive }) =>
                    `relative text-sm font-semibold transition-colors duration-300 py-1 ${
                      isTransparent
                        ? isActive
                          ? 'text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.55)]'
                          : 'text-white/95 hover:text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.55)]'
                        : isActive ? 'text-primary' : 'text-text-light hover:text-primary'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {link.label}
                      <span className={`absolute -bottom-1 left-0 h-0.5 rounded-full transition-all duration-300 ${isTransparent ? 'bg-white' : 'bg-primary'} ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                    </>
                  )}
                </NavLink>
              ))}

              <div className="flex items-center gap-4">
                <button
                  onClick={() => setIsCartOpen(true)}
                  className={`relative p-2 rounded-full transition-colors border shadow-sm cursor-pointer ${
                    isTransparent
                      ? 'bg-slate-900/30 text-white border-white/30 backdrop-blur-sm hover:bg-white/25'
                      : 'bg-bg-alt text-text hover:bg-accent hover:text-white border-border'
                  }`}
                  aria-label="Open Cart"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border border-bg-card">
                      {cartCount}
                    </span>
                  )}
                </button>
                <Link to="/collection" className="bg-accent hover:bg-accent-dark text-text-on-accent text-sm font-semibold px-5 py-2.5 rounded-full transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
                  Shop Now
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={() => setIsCartOpen(true)}
                className={`relative w-9 h-9 flex items-center justify-center rounded-full transition-colors border shadow-sm cursor-pointer ${
                  isTransparent ? 'bg-slate-900/30 text-white border-white/30 backdrop-blur-sm' : 'bg-bg-alt text-text hover:bg-accent hover:text-white border-border'
                }`}
                aria-label="Open Cart"
              >
                <ShoppingCart className="w-[18px] h-[18px]" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border border-bg-card shadow-sm">
                    {cartCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors cursor-pointer border shadow-sm z-[110] ${
                  isTransparent ? 'bg-slate-900/30 text-white border-white/30 backdrop-blur-sm' : 'text-text bg-bg-alt hover:bg-primary hover:text-white border-border'
                }`}
                aria-label="Toggle navigation menu" aria-expanded={mobileMenuOpen}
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

        <MobileMenuDrawer
          navLinks={navLinks}
          mobileMenuOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          settings={settings}
        />
      </header>
    </div>
  );
}

export default Header;
