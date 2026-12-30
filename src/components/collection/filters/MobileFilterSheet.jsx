import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { sanitizeNumericInput } from './filterUtils';

function MobileFilterSheet({
  isOpen,
  onClose,
  triggerRef,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  onClearPrice,
  priceError,
  totalResults,
  showSheetResultCount,
}) {
  const dialogRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef?.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const getFocusable = () => {
      if (!dialogRef.current) return [];
      return Array.from(
        dialogRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const timer = setTimeout(() => getFocusable()[0]?.focus(), 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current?.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current?.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] md:hidden flex items-end justify-center">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        id="mobile-price-dialog"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-price-title"
        className="relative z-10 w-full bg-white rounded-t-[24px] shadow-2xl border-t border-[#E0F2FE] max-h-[82dvh] flex flex-col overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#E0F2FE] flex items-center justify-between shrink-0">
          <h2 id="mobile-price-title" className="text-lg font-bold font-heading text-[#1E293B]">
            Price Range
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close price filter"
            className="w-9 h-9 rounded-full bg-[#F0F9FF] text-[#1E293B] flex items-center justify-center hover:bg-[#E0F2FE] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="mobile-min-price" className="block text-xs font-medium text-slate-500 mb-1">
                Min Price (Rs)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 pointer-events-none">
                  Rs
                </span>
                <input
                  id="mobile-min-price"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="0"
                  value={minPrice}
                  onChange={(e) => onMinPriceChange(sanitizeNumericInput(e.target.value))}
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-[#F8FAFC] border border-[#E0F2FE] text-sm text-[#1E293B] focus:outline-none focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#0EA5E9]/20"
                />
              </div>
            </div>
            <div>
              <label htmlFor="mobile-max-price" className="block text-xs font-medium text-slate-500 mb-1">
                Max Price (Rs)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 pointer-events-none">
                  Rs
                </span>
                <input
                  id="mobile-max-price"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Any"
                  value={maxPrice}
                  onChange={(e) => onMaxPriceChange(sanitizeNumericInput(e.target.value))}
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-[#F8FAFC] border border-[#E0F2FE] text-sm text-[#1E293B] focus:outline-none focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#0EA5E9]/20"
                />
              </div>
            </div>
          </div>
          {priceError && (
            <p className="mt-2.5 text-xs font-medium text-red-600" role="alert">
              {priceError}
            </p>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#E0F2FE] bg-white flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClearPrice}
            className="px-5 h-11 rounded-full border border-[#E0F2FE] text-sm font-semibold text-[#1E293B] hover:bg-[#F0F9FF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-full bg-[#0EA5E9] hover:bg-[#0284C7] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
          >
            {showSheetResultCount ? `Show results (${totalResults})` : 'Show results'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default MobileFilterSheet;
