import { useEffect, useRef } from 'react';
import { PRODUCT_BADGES } from '../../../constants/productBadges';
import { scrollChipHorizontally } from './filterUtils';
import SubCategoryStrip from './SubCategoryStrip';

function CategoryChips({
  parentCategories,
  rawCategories,
  selectedParent,
  selectedSubCategory,
  onSelectCategory,
  activeBadge,
  onSelectBadge,
}) {
  const parentScrollRef = useRef(null);
  const chipRefs = useRef({});

  const childrenForSelectedParent =
    selectedParent !== 'All'
      ? rawCategories.filter(
          (c) => c.parent && c.parent.toLowerCase() === selectedParent.toLowerCase()
        )
      : [];

  const showSubStrip = selectedParent !== 'All' && childrenForSelectedParent.length > 1;

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      scrollChipHorizontally(parentScrollRef.current, chipRefs.current[selectedParent]);
    });
    return () => cancelAnimationFrame(rafId);
  }, [selectedParent, parentCategories.length]);

  const chipClass = (active) =>
    `h-9 px-3.5 rounded-full text-[13px] lg:text-sm font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-1 ${
      active
        ? 'bg-[#0EA5E9] text-white border-[#0EA5E9]'
        : 'bg-white text-[#1E293B] border-[#E0F2FE] hover:border-[#0EA5E9] hover:text-[#0EA5E9]'
    }`;

  return (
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
            className={chipClass(selectedParent === 'All')}
          >
            All
          </button>

          {parentCategories.map((cat) => (
            <button
              key={cat.name}
              ref={(el) => {
                chipRefs.current[cat.name] = el;
              }}
              type="button"
              aria-pressed={selectedParent === cat.name}
              onClick={() => onSelectCategory(cat.name)}
              className={chipClass(selectedParent === cat.name)}
            >
              {cat.name}
            </button>
          ))}
        </div>
        <div
          className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent md:hidden"
          aria-hidden="true"
        />
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <span className="text-[12px] font-medium text-slate-500 shrink-0">Show</span>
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

      <SubCategoryStrip
        show={showSubStrip}
        selectedParent={selectedParent}
        selectedSubCategory={selectedSubCategory}
        childrenCategories={childrenForSelectedParent}
        onSelectCategory={onSelectCategory}
      />
    </div>
  );
}

export default CategoryChips;
