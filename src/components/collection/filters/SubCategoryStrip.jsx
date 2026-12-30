import { useEffect, useRef } from 'react';
import { scrollChipHorizontally } from './filterUtils';

function SubCategoryStrip({
  show,
  selectedParent,
  selectedSubCategory,
  childrenCategories,
  onSelectCategory,
}) {
  const subScrollRef = useRef(null);
  const subChipRefs = useRef({});

  useEffect(() => {
    if (!show) return;
    const key = selectedSubCategory || '__ALL_SUB__';
    const rafId = requestAnimationFrame(() => {
      scrollChipHorizontally(subScrollRef.current, subChipRefs.current[key]);
    });
    return () => cancelAnimationFrame(rafId);
  }, [show, selectedParent, selectedSubCategory, childrenCategories.length]);

  return (
    <div
      className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out motion-reduce:transition-none ${
        show ? 'grid-rows-[1fr] opacity-100 mt-2.5' : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
      }`}
      aria-hidden={!show}
    >
      <div className="overflow-hidden min-h-0">
        <div className="relative bg-[#F0F9FF] rounded-[14px] border border-[#E0F2FE] px-[10px] py-2 flex items-center gap-2">
          <span className="text-[12px] font-medium text-slate-500 shrink-0 pl-1">Type</span>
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
                tabIndex={show ? 0 : -1}
                aria-pressed={show && selectedSubCategory === ''}
                onClick={() => onSelectCategory(selectedParent)}
                className={`h-8 px-3 rounded-full text-[13px] whitespace-nowrap shrink-0 border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] ${
                  selectedSubCategory === ''
                    ? 'bg-[#E0F2FE] border-[#0EA5E9] text-[#0369A1] font-semibold'
                    : 'bg-white border-[#E0F2FE] text-[#1E293B] font-medium hover:border-[#0EA5E9] hover:text-[#0369A1]'
                }`}
              >
                All {selectedParent}
              </button>

              {childrenCategories.map((sub) => {
                const isSubActive = selectedSubCategory === sub.name;
                return (
                  <button
                    key={sub.name}
                    ref={(el) => {
                      subChipRefs.current[sub.name] = el;
                    }}
                    type="button"
                    tabIndex={show ? 0 : -1}
                    aria-pressed={isSubActive}
                    onClick={() => onSelectCategory(isSubActive ? selectedParent : sub.name)}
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
            <div
              className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#F0F9FF] to-transparent md:hidden"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default SubCategoryStrip;
