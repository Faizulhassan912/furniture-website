import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useCart } from '../../context/CartContext';
import { getDirectionsUrl } from '../../utils/location';

export const LOCATION_BUTTON_HIDDEN_ROUTES = ['/faizi-portal', '/collection'];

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
      className="group fixed bottom-[calc(1rem+48px+12px+env(safe-area-inset-bottom,0px))] sm:bottom-[calc(1.5rem+64px+12px+env(safe-area-inset-bottom,0px))] right-[calc(1rem+env(safe-area-inset-right,0px))] sm:right-[calc(1.5rem+env(safe-area-inset-right,0px))] z-40 w-[52px] h-[52px] rounded-full bg-gradient-to-br from-[#38BDF8] to-[#0EA5E9] hover:from-[#0EA5E9] hover:to-[#0284C7] focus-visible:from-[#0EA5E9] focus-visible:to-[#0284C7] text-white ring-[3px] ring-white shadow-[0_8px_20px_rgba(14,165,233,0.35)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0EA5E9]/60 flex items-center justify-center transition-all duration-200 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <MapPin className="w-[26px] h-[26px]" aria-hidden="true" />
      <span
        role="tooltip"
        className="hidden md:block pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#1E293B] px-3 py-1 text-xs font-semibold text-white shadow-md opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 motion-reduce:transition-none"
      >
        Get directions
      </span>
    </a>
  );
}

export default LocationButton;
