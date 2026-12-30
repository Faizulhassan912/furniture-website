import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { SORT_OPTIONS } from './filterUtils';

function SortDropdown({ sortBy, onSortChange, onOpen }) {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [activeSortIndex, setActiveSortIndex] = useState(() => {
    const idx = SORT_OPTIONS.findIndex((o) => o.value === sortBy);
    return idx >= 0 ? idx : 0;
  });

  const sortContainerRef = useRef(null);
  const sortButtonRef = useRef(null);
  const sortListboxRef = useRef(null);

  useEffect(() => {
    if (!isSortOpen) return;
    const currentIdx = SORT_OPTIONS.findIndex((o) => o.value === sortBy);
    setActiveSortIndex(currentIdx >= 0 ? currentIdx : 0);

    const rafId = requestAnimationFrame(() => sortListboxRef.current?.focus());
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
    } else if (e.key === 'Tab') {
      setIsSortOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSortIndex((prev) => (prev + 1) % SORT_OPTIONS.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSortIndex((prev) => (prev - 1 + SORT_OPTIONS.length) % SORT_OPTIONS.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveSortIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveSortIndex(SORT_OPTIONS.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const chosen = SORT_OPTIONS[activeSortIndex];
      if (chosen) onSortChange(chosen.value);
      setIsSortOpen(false);
      sortButtonRef.current?.focus();
    }
  };

  const handleSelectOption = (value) => {
    onSortChange(value);
    setIsSortOpen(false);
    sortButtonRef.current?.focus();
  };

  return (
    <div ref={sortContainerRef} className="flex-1 min-w-0 md:relative md:flex-none md:w-52 shrink-0">
      <button
        ref={sortButtonRef}
        type="button"
        onClick={() => {
          onOpen?.();
          setIsSortOpen((prev) => !prev);
        }}
        onKeyDown={handleSortButtonKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isSortOpen}
        aria-controls="collection-sort-listbox"
        aria-label={`Sort products: ${currentSortOption.label}`}
        className={`w-full h-11 px-4 rounded-full bg-white border text-sm font-medium text-[#1E293B] flex items-center justify-between gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]/40 ${
          isSortOpen ? 'border-[#0EA5E9] ring-2 ring-[#0EA5E9]/20' : 'border-[#E0F2FE] hover:border-[#0EA5E9]'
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
                onClick={() => handleSelectOption(option.value)}
                className={`h-10 px-4 flex items-center justify-between gap-2 text-sm cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#F0F9FF] text-[#0284C7] font-semibold'
                    : isHighlighted
                      ? 'bg-slate-50 text-[#1E293B] font-medium'
                      : 'text-[#1E293B] font-medium hover:bg-slate-50'
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && <Check className="w-4 h-4 text-[#0EA5E9] shrink-0" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default SortDropdown;
