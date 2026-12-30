import { useState, useRef } from 'react';
import { Search, X, Banknote } from 'lucide-react';
import PriceFilterPopover from './filters/PriceFilterPopover';
import BadgeDropdown from './filters/BadgeDropdown';
import SortDropdown from './filters/SortDropdown';
import CategoryChips from './filters/CategoryChips';
import MobileFilterSheet from './filters/MobileFilterSheet';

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
  const mobilePriceButtonRef = useRef(null);

  return (
    <>
      <div className="bg-white rounded-[20px] border border-[#E0F2FE] shadow-sm p-3 md:p-4">
        <div className="flex flex-col md:flex-row md:items-center gap-2.5 md:gap-3">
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

          <div className="relative flex items-center gap-2 md:contents">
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
                <span className="w-2 h-2 rounded-full bg-[#F59E0B] shrink-0" aria-label="Price filter active" />
              )}
            </button>

            <PriceFilterPopover
              isOpen={isPricePopoverOpen}
              setIsOpen={setIsPricePopoverOpen}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onMinPriceChange={onMinPriceChange}
              onMaxPriceChange={onMaxPriceChange}
              onClearPrice={onClearPrice}
              priceError={priceError}
              hasActivePriceFilter={hasActivePriceFilter}
            />

            <BadgeDropdown
              activeBadge={activeBadge}
              onSelectBadge={onSelectBadge}
              onOpen={() => setIsPricePopoverOpen(false)}
            />

            <SortDropdown
              sortBy={sortBy}
              onSortChange={onSortChange}
              onOpen={() => setIsPricePopoverOpen(false)}
            />
          </div>
        </div>

        <CategoryChips
          parentCategories={parentCategories}
          rawCategories={rawCategories}
          selectedParent={selectedParent}
          selectedSubCategory={selectedSubCategory}
          onSelectCategory={onSelectCategory}
        />
      </div>

      <MobileFilterSheet
        isOpen={isMobileSheetOpen}
        onClose={onCloseMobileSheet}
        triggerRef={mobilePriceButtonRef}
        minPrice={minPrice}
        maxPrice={maxPrice}
        onMinPriceChange={onMinPriceChange}
        onMaxPriceChange={onMaxPriceChange}
        onClearPrice={onClearPrice}
        priceError={priceError}
        totalResults={totalResults}
        showSheetResultCount={showSheetResultCount}
      />
    </>
  );
}

export default CollectionFilters;
