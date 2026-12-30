import { Check } from 'lucide-react';
import { PRODUCT_BADGES } from '../../../../constants/productBadges';

function ProductBadgePopover({
  product,
  pBadges,
  isSavingThis,
  onToggleBadge,
  className = 'left-0 top-full mt-1.5',
}) {
  return (
    <div
      className={`absolute ${className} w-56 bg-white rounded-2xl shadow-xl border border-[#E0F2FE] p-3 z-40`}
    >
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
        Show this product in
      </p>
      <div className="space-y-1.5">
        {PRODUCT_BADGES.map((b) => {
          const checked = pBadges.includes(b.value);
          return (
            <button
              key={b.value}
              type="button"
              disabled={isSavingThis}
              onClick={() => onToggleBadge(product, b.value)}
              className={`w-full px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer disabled:opacity-60 ${
                checked
                  ? b.ringClass
                  : 'bg-white border-[#E0F2FE] text-[#1E293B] hover:border-[#0EA5E9]'
              }`}
            >
              <span>{b.label}</span>
              <span
                className={`w-4 h-4 rounded flex items-center justify-center border ${
                  checked
                    ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white'
                    : 'border-slate-300 bg-white'
                }`}
              >
                {checked && <Check size={11} strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ProductBadgePopover;
