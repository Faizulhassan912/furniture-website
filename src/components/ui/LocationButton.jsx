import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useCart } from '../../context/CartContext';
import { getDirectionsUrl } from '../../utils/location';

export const LOCATION_BUTTON_HIDDEN_ROUTES = ['/portal', '/collection'];

function isHiddenRoute(pathname = '/') {
  return LOCATION_BUTTON_HIDDEN_ROUTES.some((route) => {
    if (route === '/collection') {
      return pathname === '/collection';
    }
    return pathname === route || pathname.startsWith(`${route}/`);
  });
}

function hasOpenOverlay() {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.querySelector(
      '[data-mobile-menu-open="true"], [aria-modal="true"], [role="dialog"], button[aria-label="Close lightbox"], button[aria-label="Close Lightbox"]'
    )
  );
}

function LocationButton() {
  const { pathname } = useLocation();
  const { settings } = useSettings();
  const { isCartOpen } = useCart();
  const [overlayOpen, setOverlayOpen] = useState(() => hasOpenOverlay());

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const updateOverlayState = () => setOverlayOpen(hasOpenOverlay());
    updateOverlayState();

    const observer = new MutationObserver(updateOverlayState);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-mobile-menu-open', 'aria-modal'],
    });
    return () => observer.disconnect();
  }, []);

  if (isHiddenRoute(pathname) || isCartOpen || overlayOpen) {
    return null;
  }

  const directionsUrl = getDirectionsUrl(settings?.settings);

  return (
    <a
      href={directionsUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Get directions to our location"
      className="group fixed bottom-[calc(1rem+48px+12px+env(safe-area-inset-bottom,0px))] sm:bottom-[calc(1.5rem+64px+12px+env(safe-area-inset-bottom,0px))] right-[calc(1rem+env(safe-area-inset-right,0px))] sm:right-[calc(1.5rem+env(safe-area-inset-right,0px))] z-40 w-11 h-11 rounded-full bg-white border border-[#E0F2FE] text-[#0EA5E9] shadow-md hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] focus-visible:bg-[#0EA5E9] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2 flex items-center justify-center transition-colors duration-200 motion-reduce:transition-none"
    >
      <MapPin className="w-5 h-5" aria-hidden="true" />
      <span
        role="tooltip"
        className="hidden md:block pointer-events-none absolute right-full mr-2.5 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#1E293B] px-2.5 py-1 text-xs font-semibold text-white shadow-md opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 motion-reduce:transition-none"
      >
        Get directions
      </span>
    </a>
  );
}

export default LocationButton;
