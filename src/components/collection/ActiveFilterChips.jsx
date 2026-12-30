import { X } from 'lucide-react';
import { PRODUCT_BADGE_MAP } from '../../constants/productBadges';

function ActiveFilterChips({
  countText,
  debouncedSearch,
  selectedParent,
  selectedSubCategory,
  activeBadge,
  appliedMinPrice,
  appliedMaxPrice,
  sortBy,
  onClearSearch,
  onSelectCategory,
  onClearBadge,
  onClearPrice,
  onResetSort,
  onClearAll,
}) {
  const activeChips = [];
  if (debouncedSearch) {
    activeChips.push({ key: 'search', label: `Search: "${debouncedSearch}"`, onRemove: onClearSearch });
  }
  if (selectedParent !== 'All') {
    activeChips.push({ key: 'category', label: `Category: ${selectedParent}`, onRemove: () => onSelectCategory('All') });
  }
  if (selectedSubCategory) {
    activeChips.push({ key: 'subcategory', label: selectedSubCategory, onRemove: () => onSelectCategory(selectedParent) });
  }
  if (activeBadge && PRODUCT_BADGE_MAP[activeBadge]) {
    activeChips.push({ key: 'badge', label: PRODUCT_BADGE_MAP[activeBadge].label, onRemove: onClearBadge });
  }
  if (appliedMinPrice || appliedMaxPrice) {
    const priceLabel =
      appliedMinPrice && appliedMaxPrice
        ? `Price: Rs ${Number(appliedMinPrice).toLocaleString()} – ${Number(appliedMaxPrice).toLocaleString()}`
        : appliedMinPrice
          ? `Min: Rs ${Number(appliedMinPrice).toLocaleString()}`
          : `Max: Rs ${Number(appliedMaxPrice).toLocaleString()}`;
    activeChips.push({ key: 'price', label: priceLabel, onRemove: onClearPrice });
  }
  if (sortBy !== 'featured') {
    activeChips.push({ key: 'sort', label: sortBy === 'name-asc' ? 'Sort: A to Z' : 'Sort: Z to A', onRemove: onResetSort });
  }

  return (
    <div className="mt-3 mb-4 flex flex-wrap items-center justify-between gap-2.5">
      <p className="text-sm font-semibold text-[#1E293B]">{countText}</p>
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              aria-label={`Remove ${chip.label}`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E0F2FE] text-xs font-medium text-[#1E293B] hover:border-[#0EA5E9] hover:text-[#0EA5E9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]"
            >
              <span>{chip.label}</span>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold text-[#0EA5E9] hover:text-[#0284C7] hover:underline px-1.5 py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] rounded"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}

export default ActiveFilterChips;
