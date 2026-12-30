import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check, Sparkles } from 'lucide-react';
import { PRODUCT_BADGES } from '../../../constants/productBadges';

const BADGE_OPTIONS = [
  { value: '', label: 'All Items' },
  ...PRODUCT_BADGES.map((b) => ({ value: b.value, label: b.label })),
];

function BadgeDropdown({ activeBadge, onSelectBadge, onOpen }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const currentOption =
    BADGE_OPTIONS.find((opt) => opt.value === (activeBadge || '')) || BADGE_OPTIONS[0];
  const hasFilter = Boolean(activeBadge);

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0 md:flex-none md:w-40 shrink-0">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          onOpen?.();
          setIsOpen((prev) => !prev);
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls="collection-badge-listbox"
        aria-label={`Filter by highlight: ${currentOption.label}`}
        className={`w-full h-11 px-4 rounded-full border text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]/40 ${
          isOpen
            ? 'bg-white border-[#0EA5E9] ring-2 ring-[#0EA5E9]/20 font-medium text-[#1E293B]'
            : hasFilter
              ? 'bg-[#F0F9FF] border-[#0EA5E9] text-[#0369A1] font-semibold'
              : 'bg-white border-[#E0F2FE] text-[#1E293B] font-medium hover:border-[#0EA5E9]'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-4 h-4 text-[#0EA5E9] shrink-0" aria-hidden="true" />
          <span className="truncate">{currentOption.label}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          id="collection-badge-listbox"
          role="listbox"
          aria-label="Filter by collection highlight"
          className="absolute left-0 right-0 md:left-auto md:right-0 md:w-48 top-full mt-2 bg-white rounded-2xl shadow-lg border border-[#E0F2FE] py-1.5 z-30 focus:outline-none"
        >
          {BADGE_OPTIONS.map((option) => {
            const isSelected = (activeBadge || '') === option.value;
            return (
              <li
                key={option.value || 'all'}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onSelectBadge(option.value);
                  setIsOpen(false);
                  buttonRef.current?.focus();
                }}
                className={`h-10 px-4 flex items-center justify-between gap-2 text-sm cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#F0F9FF] text-[#0284C7] font-semibold'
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

export default BadgeDropdown;
