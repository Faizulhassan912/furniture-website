import { useEffect, useRef } from 'react';
import { Banknote, ChevronDown } from 'lucide-react';
import { sanitizeNumericInput } from './filterUtils';

function PriceFilterPopover({
  isOpen,
  setIsOpen,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  onClearPrice,
  priceError,
  hasActivePriceFilter,
}) {
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, setIsOpen]);

  const label = hasActivePriceFilter
    ? minPrice && maxPrice
      ? `Rs ${Number(minPrice).toLocaleString()} – ${Number(maxPrice).toLocaleString()}`
      : minPrice
        ? `From Rs ${Number(minPrice).toLocaleString()}`
        : `Up to Rs ${Number(maxPrice).toLocaleString()}`
    : 'Price';

  return (
    <div className="hidden md:block relative shrink-0" ref={popoverRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`h-11 px-4 rounded-full border text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] ${
          hasActivePriceFilter
            ? 'bg-[#F0F9FF] border-[#0EA5E9] text-[#0369A1] font-semibold'
            : 'bg-white border-[#E0F2FE] text-[#1E293B] hover:border-[#0EA5E9]'
        }`}
      >
        <Banknote className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
        <span>{label}</span>
        {hasActivePriceFilter && (
          <span className="w-2 h-2 rounded-full bg-[#F59E0B] shrink-0" aria-label="Price filter active" />
        )}
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 motion-reduce:transition-none ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Filter by price range"
          className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-[#E0F2FE] shadow-lg p-4 z-30"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1E293B]">
              Price Range (Rs)
            </span>
            {(minPrice || maxPrice) && (
              <button
                type="button"
                onClick={onClearPrice}
                className="text-xs font-semibold text-[#0EA5E9] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] rounded"
              >
                Reset
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="desktop-min-price" className="block text-[11px] font-semibold text-slate-500 mb-1">
                Min (Rs)
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 pointer-events-none">
                  Rs
                </span>
                <input
                  id="desktop-min-price"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="0"
                  value={minPrice}
                  onChange={(e) => onMinPriceChange(sanitizeNumericInput(e.target.value))}
                  className="w-full h-9 pl-8 pr-2.5 rounded-xl bg-[#F8FAFC] border border-[#E0F2FE] text-sm text-[#1E293B] focus:outline-none focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#0EA5E9]/20"
                />
              </div>
            </div>
            <div>
              <label htmlFor="desktop-max-price" className="block text-[11px] font-semibold text-slate-500 mb-1">
                Max (Rs)
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 pointer-events-none">
                  Rs
                </span>
                <input
                  id="desktop-max-price"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Any"
                  value={maxPrice}
                  onChange={(e) => onMaxPriceChange(sanitizeNumericInput(e.target.value))}
                  className="w-full h-9 pl-8 pr-2.5 rounded-xl bg-[#F8FAFC] border border-[#E0F2FE] text-sm text-[#1E293B] focus:outline-none focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#0EA5E9]/20"
                />
              </div>
            </div>
          </div>

          {priceError && (
            <p className="mt-2 text-xs font-medium text-red-600" role="alert">
              {priceError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default PriceFilterPopover;
