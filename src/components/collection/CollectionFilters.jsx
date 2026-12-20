import { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  ChevronDown,
  Banknote,
  Check,
} from 'lucide-react';
import { PRODUCT_BADGES } from '../../constants/productBadges';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured First' },
  { value: 'name-asc', label: 'Alphabetical: A to Z' },
  { value: 'name-desc', label: 'Alphabetical: Z to A' },
];

function sanitizeNumericInput(val) {
  return val.replace(/[^0-9]/g, '');
}

function scrollChipHorizontally(container, chipEl) {
  if (!container || !chipEl) return;
  if (container.scrollWidth <= container.clientWidth) return;

  const containerRect = container.getBoundingClientRect();
  const chipRect = chipEl.getBoundingClientRect();
  const targetLeft =
    container.scrollLeft +
    (chipRect.left - containerRect.left) -
    container.clientWidth / 2 +
    chipRect.width / 2;
  const clampedLeft = Math.max(
    0,
    Math.min(targetLeft, container.scrollWidth - container.clientWidth)
  );
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  container.scrollTo({
    left: clampedLeft,
    behavior: reduceMotion ? 'auto' : 'smooth',
  });
}

function CollectionFilters({
  searchTerm,
  onSearchChange,
  onClearSearch,
  sortBy,
  onSortChange,
  parentCategories,
  rawCategories,
  selectedParent,
  selectedSubCategory,
  onSelectCategory,
  activeBadge,
  onSelectBadge,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  onClearPrice,
  priceError,
  hasActivePriceFilter,
  totalResults,
  showSheetResultCount,
  isMobileSheetOpen,
  onOpenMobileSheet,
  onCloseMobileSheet,
}) {
  const [isPricePopoverOpen, setIsPricePopoverOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [activeSortIndex, setActiveSortIndex] = useState(() => {
    const idx = SORT_OPTIONS.findIndex((o) => o.value === sortBy);
    return idx >= 0 ? idx : 0;
  });

  const pricePopoverRef = useRef(null);
  const sortContainerRef = useRef(null);
  const sortButtonRef = useRef(null);
  const sortListboxRef = useRef(null);
  const parentScrollRef = useRef(null);
  const subScrollRef = useRef(null);
  const chipRefs = useRef({});
  const subChipRefs = useRef({});
  const mobilePriceButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const wasSheetOpenRef = useRef(false);

  // Sub-categories belonging exclusively to the active parent category
  const childrenForSelectedParent =
    selectedParent !== 'All'
      ? rawCategories.filter(
          (c) => c.parent && c.parent.toLowerCase() === selectedParent.toLowerCase()
        )
      : [];

  // Hide sub-category row when "All" is selected or parent has 0 or 1 sub-categories
  const showSubStrip = selectedParent !== 'All' && childrenForSelectedParent.length > 1;

  // Scroll active parent chip horizontally into view (for deep links / mobile overflow)
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      scrollChipHorizontally(parentScrollRef.current, chipRefs.current[selectedParent]);
    });
    return () => cancelAnimationFrame(rafId);
  }, [selectedParent, parentCategories.length]);

  // Scroll active sub-category chip horizontally into view when strip is shown
  useEffect(() => {
    if (!showSubStrip) return;
    const key = selectedSubCategory || '__ALL_SUB__';
    const rafId = requestAnimationFrame(() => {
      scrollChipHorizontally(subScrollRef.current, subChipRefs.current[key]);
    });
    return () => cancelAnimationFrame(rafId);
  }, [showSubStrip, selectedParent, selectedSubCategory, childrenForSelectedParent.length]);

  // Close desktop price popover on outside click or Escape
  useEffect(() => {
    if (!isPricePopoverOpen) return;

    const handlePointerDown = (e) => {
      if (pricePopoverRef.current && !pricePopoverRef.current.contains(e.target)) {
        setIsPricePopoverOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsPricePopoverOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPricePopoverOpen]);

  // Close custom sort dropdown on outside click and keep highlighted index synced when opened
  useEffect(() => {
    if (!isSortOpen) return;

    const currentIdx = SORT_OPTIONS.findIndex((o) => o.value === sortBy);
    setActiveSortIndex(currentIdx >= 0 ? currentIdx : 0);

    const rafId = requestAnimationFrame(() => {
      sortListboxRef.current?.focus();
    });

    const handlePointerDown = (e) => {
      if (sortContainerRef.current && !sortContainerRef.current.contains(e.target)) {
        setIsSortOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isSortOpen, sortBy]);

  // Mobile bottom sheet: body scroll lock, Escape, focus trap, and focus return
  useEffect(() => {
    if (!isMobileSheetOpen) {
      if (wasSheetOpenRef.current) {
        wasSheetOpenRef.current = false;
        mobilePriceButtonRef.current?.focus();
      }
      return;
    }

    wasSheetOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const getFocusableElements = () => {
      if (!dialogRef.current) return [];
      return Array.from(
        dialogRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const focusTimer = setTimeout(() => {
      const focusables = getFocusableElements();
      focusables[0]?.focus();
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseMobileSheet();
        return;
      }

      if (e.key === 'Tab') {
        const focusables = getFocusableElements();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current?.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current?.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileSheetOpen, onCloseMobileSheet]);

  const currentSortOption =
    SORT_OPTIONS.find((opt) => opt.value === sortBy) || SORT_OPTIONS[0];

  const handleSortButtonKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsSortOpen(true);
    }
  };

  const handleListboxKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsSortOpen(false);
      sortButtonRef.current?.focus();
      return;
    }
    if (e.key === 'Tab') {
      setIsSortOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSortIndex((prev) => (prev + 1) % SORT_OPTIONS.length);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSortIndex((prev) => (prev - 1 + SORT_OPTIONS.length) % SORT_OPTIONS.length);
      return;
    }
    if (e.key === 'Home') {
      e.preventDefault();
      setActiveSortIndex(0);
      return;
    }
    if (e.key === 'End') {
      e.preventDefault();
      setActiveSortIndex(SORT_OPTIONS.length - 1);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const chosen = SORT_OPTIONS[activeSortIndex];
      if (chosen) {
        onSortChange(chosen.value);
      }
      setIsSortOpen(false);
      sortButtonRef.current?.focus();
    }
  };

  const handleSelectSortOption = (value) => {
    onSortChange(value);
    setIsSortOpen(false);
    sortButtonRef.current?.focus();
  };

  const desktopPriceLabel = hasActivePriceFilter
    ? minPrice && maxPrice
      ? `Rs ${Number(minPrice).toLocaleString()} – ${Number(maxPrice).toLocaleString()}`
      : minPrice
        ? `From Rs ${Number(minPrice).toLocaleString()}`
        : `Up to Rs ${Number(maxPrice).toLocaleString()}`
    : 'Price';

  return (
    <>
      <div className="bg-white rounded-[20px] border border-[#E0F2FE] shadow-sm p-3 md:p-4">
        {/* Row 1: Desktop = Search + Price popover + Sort dropdown | Mobile = Search row + Price/Sort row */}
        <div className="flex flex-col md:flex-row md:items-center gap-2.5 md:gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 min-w-0">
            <label htmlFor="collection-search" className="sr-only">
              Search products
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="collection-search"
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search beds, wardrobes, study tables..."
              className="w-full h-11 pl-10 pr-10 rounded-full bg-white border border-[#E0F2FE] text-sm text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#0EA5E9]/20 transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-[#1E293B] hover:bg-[#F0F9FF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Mobile: Price + Sort side-by-side | Desktop: md:contents integrates both into Row 1 */}
          <div className="relative flex items-center gap-2 md:contents">
            {/* Mobile Price Sheet Trigger */}
            <button
              ref={mobilePriceButtonRef}
              type="button"
              onClick={onOpenMobileSheet}
              aria-expanded={isMobileSheetOpen}
              aria-controls="mobile-price-dialog"
              className={`md:hidden h-11 px-4 rounded-full border text-sm font-medium inline-flex items-center gap-2 shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] ${
                hasActivePriceFilter
                  ? 'bg-[#F0F9FF] border-[#0EA5E9] text-[#0369A1] font-semibold'
                  : 'bg-white border-[#E0F2FE] text-[#1E293B] hover:border-[#0EA5E9]'
              }`}
            >
              <Banknote className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
              <span>Price</span>
              {hasActivePriceFilter && (
                <span
                  className="w-2 h-2 rounded-full bg-[#F59E0B] shrink-0"
                  aria-label="Price filter active"
                />
              )}
            </button>

            {/* Desktop Price Range Popover */}
            <div className="hidden md:block relative shrink-0" ref={pricePopoverRef}>
              <button
                type="button"
                onClick={() => {
                  setIsSortOpen(false);
                  setIsPricePopoverOpen((prev) => !prev);
                }}
                aria-expanded={isPricePopoverOpen}
                aria-haspopup="dialog"
                className={`h-11 px-4 rounded-full border text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] ${
                  hasActivePriceFilter
                    ? 'bg-[#F0F9FF] border-[#0EA5E9] text-[#0369A1] font-semibold'
                    : 'bg-white border-[#E0F2FE] text-[#1E293B] hover:border-[#0EA5E9]'
                }`}
              >
                <Banknote className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
                <span>{desktopPriceLabel}</span>
                {hasActivePriceFilter && (
                  <span
                    className="w-2 h-2 rounded-full bg-[#F59E0B] shrink-0"
                    aria-label="Price filter active"
                  />
                )}
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 motion-reduce:transition-none ${
                    isPricePopoverOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isPricePopoverOpen && (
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
                      <label
                        htmlFor="desktop-min-price"
                        className="block text-[11px] font-semibold text-slate-500 mb-1"
                      >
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
                      <label
                        htmlFor="desktop-max-price"
                        className="block text-[11px] font-semibold text-slate-500 mb-1"
                      >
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

            {/* Custom Accessible Sort Dropdown */}
            <div
              ref={sortContainerRef}
              className="flex-1 min-w-0 md:relative md:flex-none md:w-52 shrink-0"
            >
              <button
                ref={sortButtonRef}
                type="button"
                onClick={() => {
                  setIsPricePopoverOpen(false);
                  setIsSortOpen((prev) => !prev);
                }}
                onKeyDown={handleSortButtonKeyDown}
                aria-haspopup="listbox"
                aria-expanded={isSortOpen}
                aria-controls="collection-sort-listbox"
                aria-label={`Sort products: ${currentSortOption.label}`}
                className={`w-full h-11 px-4 rounded-full bg-white border text-sm font-medium text-[#1E293B] flex items-center justify-between gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]/40 ${
                  isSortOpen
                    ? 'border-[#0EA5E9] ring-2 ring-[#0EA5E9]/20'
                    : 'border-[#E0F2FE] hover:border-[#0EA5E9]'
                }`}
              >
                <span className="truncate">{currentSortOption.label}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                    isSortOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isSortOpen && (
                <ul
                  ref={sortListboxRef}
                  id="collection-sort-listbox"
                  role="listbox"
                  aria-label="Sort products"
                  aria-activedescendant={`sort-option-${SORT_OPTIONS[activeSortIndex]?.value}`}
                  tabIndex={-1}
                  onKeyDown={handleListboxKeyDown}
                  className="absolute left-0 right-0 md:left-auto md:right-0 md:w-56 top-full mt-2 bg-white rounded-2xl shadow-lg border border-[#E0F2FE] py-1.5 z-30 focus:outline-none"
                >
                  {SORT_OPTIONS.map((option, idx) => {
                    const isSelected = sortBy === option.value;
                    const isHighlighted = activeSortIndex === idx;
                    return (
                      <li
                        key={option.value}
                        id={`sort-option-${option.value}`}
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setActiveSortIndex(idx)}
                        onClick={() => handleSelectSortOption(option.value)}
                        className={`h-10 px-4 flex items-center justify-between gap-2 text-sm cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#F0F9FF] text-[#0284C7] font-semibold'
                            : isHighlighted
                              ? 'bg-slate-50 text-[#1E293B] font-medium'
                              : 'text-[#1E293B] font-medium hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">{option.label}</span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#0EA5E9] shrink-0" aria-hidden="true" />
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Parent Category Chips (full width) */}
        <div className="mt-3 pt-3 border-t border-[#E0F2FE]/80">
          <div className="relative">
            <div
              ref={parentScrollRef}
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pr-8 md:pr-0 md:flex-wrap"
              role="group"
              aria-label="Filter by category"
            >
              <button
                ref={(el) => {
                  chipRefs.current['All'] = el;
                }}
                type="button"
                aria-pressed={selectedParent === 'All'}
                onClick={() => onSelectCategory('All')}
                className={`h-9 px-3.5 rounded-full text-[13px] lg:text-sm font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-1 ${
                  selectedParent === 'All'
                    ? 'bg-[#0EA5E9] text-white border-[#0EA5E9]'
                    : 'bg-white text-[#1E293B] border-[#E0F2FE] hover:border-[#0EA5E9] hover:text-[#0EA5E9]'
                }`}
              >
                All
              </button>

              {parentCategories.map((cat) => {
                const isActive = selectedParent === cat.name;
                return (
                  <button
                    key={cat.name}
                    ref={(el) => {
                      chipRefs.current[cat.name] = el;
                    }}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelectCategory(cat.name)}
                    className={`h-9 px-3.5 rounded-full text-[13px] lg:text-sm font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-1 ${
                      isActive
                        ? 'bg-[#0EA5E9] text-white border-[#0EA5E9]'
                        : 'bg-white text-[#1E293B] border-[#E0F2FE] hover:border-[#0EA5E9] hover:text-[#0EA5E9]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {/* Mobile subtle right fade indicating horizontal scroll */}
            <div
              className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent md:hidden"
              aria-hidden="true"
            />
          </div>

          {/* Badge Filter Row: "Show" toggle chips between parent categories and sub-category strip */}
          <div className="mt-2.5 flex items-center gap-2">
            <span className="text-[12px] font-medium text-slate-500 shrink-0">
              Show
            </span>
            <div className="relative flex-1 min-w-0">
              <div
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-8 md:pr-0 md:flex-wrap"
                role="group"
                aria-label="Filter by collection highlight"
              >
                <button
                  type="button"
                  aria-pressed={!activeBadge}
                  onClick={() => onSelectBadge('')}
                  className={`h-8 px-3 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-1 ${
                    !activeBadge
                      ? 'bg-[#0EA5E9] text-white border-[#0EA5E9]'
                      : 'bg-white text-[#1E293B] border-[#E0F2FE] hover:border-[#0EA5E9] hover:text-[#0EA5E9]'
                  }`}
                >
                  All
                </button>
                {PRODUCT_BADGES.map((badge) => {
                  const isActive = activeBadge === badge.value;
                  return (
                    <button
                      key={badge.value}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onSelectBadge(badge.value)}
                      className={`h-8 px-3 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-1 ${
                        isActive
                          ? `${badge.chipClass} border-transparent`
                          : 'bg-white text-[#1E293B] border-[#E0F2FE] hover:border-[#0EA5E9] hover:text-[#0EA5E9]'
                      }`}
                    >
                      {badge.label}
                    </button>
                  );
                })}
              </div>
              <div
                className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent md:hidden"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Row 3: Contextual Sub-category Chips Strip (hidden for All or parents with 0/1 sub-categories) */}
          <div
            className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out motion-reduce:transition-none ${
              showSubStrip
                ? 'grid-rows-[1fr] opacity-100 mt-2.5'
                : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
            }`}
            aria-hidden={!showSubStrip}
          >
            <div className="overflow-hidden min-h-0">
              <div className="relative bg-[#F0F9FF] rounded-[14px] border border-[#E0F2FE] px-[10px] py-2 flex items-center gap-2">
                <span className="text-[12px] font-medium text-slate-500 shrink-0 pl-1">
                  Type
                </span>

                <div className="relative flex-1 min-w-0">
                  <div
                    ref={subScrollRef}
                    className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-8 md:pr-0 md:flex-wrap"
                    role="group"
                    aria-label={`${selectedParent} types`}
                  >
                    <button
                      ref={(el) => {
                        subChipRefs.current['__ALL_SUB__'] = el;
                      }}
                      type="button"
                      tabIndex={showSubStrip ? 0 : -1}
                      aria-pressed={showSubStrip && selectedSubCategory === ''}
                      onClick={() => onSelectCategory(selectedParent)}
                      className={`h-8 px-3 rounded-full text-[13px] whitespace-nowrap shrink-0 border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] ${
                        selectedSubCategory === ''
                          ? 'bg-[#E0F2FE] border-[#0EA5E9] text-[#0369A1] font-semibold'
                          : 'bg-white border-[#E0F2FE] text-[#1E293B] font-medium hover:border-[#0EA5E9] hover:text-[#0369A1]'
                      }`}
                    >
                      All {selectedParent}
                    </button>

                    {childrenForSelectedParent.map((sub) => {
                      const isSubActive = selectedSubCategory === sub.name;
                      return (
                        <button
                          key={sub.name}
                          ref={(el) => {
                            subChipRefs.current[sub.name] = el;
                          }}
                          type="button"
                          tabIndex={showSubStrip ? 0 : -1}
                          aria-pressed={isSubActive}
                          onClick={() =>
                            onSelectCategory(isSubActive ? selectedParent : sub.name)
                          }
                          className={`h-8 px-3 rounded-full text-[13px] whitespace-nowrap shrink-0 border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] ${
                            isSubActive
                              ? 'bg-[#E0F2FE] border-[#0EA5E9] text-[#0369A1] font-semibold'
                              : 'bg-white border-[#E0F2FE] text-[#1E293B] font-medium hover:border-[#0EA5E9] hover:text-[#0369A1]'
                          }`}
                        >
                          {sub.name}
                        </button>
                      );
                    })}
                  </div>

                  {/* Mobile subtle right fade matching #F0F9FF strip */}
                  <div
                    className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#F0F9FF] to-transparent md:hidden"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sheet (Price Range only) */}
      {isMobileSheetOpen && (
        <div className="fixed inset-0 z-[80] md:hidden flex items-end justify-center">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
            onClick={onCloseMobileSheet}
            aria-hidden="true"
          />

          {/* Bottom Sheet Dialog */}
          <div
            id="mobile-price-dialog"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-price-title"
            className="relative z-10 w-full bg-white rounded-t-[24px] shadow-2xl border-t border-[#E0F2FE] max-h-[82dvh] flex flex-col overflow-hidden"
          >
            {/* Sheet Header */}
            <div className="px-5 py-4 border-b border-[#E0F2FE] flex items-center justify-between shrink-0">
              <h2
                id="mobile-price-title"
                className="text-lg font-bold font-heading text-[#1E293B]"
              >
                Price Range
              </h2>
              <button
                type="button"
                onClick={onCloseMobileSheet}
                aria-label="Close price filter"
                className="w-9 h-9 rounded-full bg-[#F0F9FF] text-[#1E293B] flex items-center justify-center hover:bg-[#E0F2FE] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Sheet Body */}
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

            {/* Sticky Footer */}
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
                onClick={onCloseMobileSheet}
                className="flex-1 h-11 rounded-full bg-[#0EA5E9] hover:bg-[#0284C7] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
              >
                {showSheetResultCount ? `Show results (${totalResults})` : 'Show results'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CollectionFilters;
