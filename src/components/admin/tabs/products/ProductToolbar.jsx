import { Plus } from 'lucide-react';
import { PRODUCT_BADGES } from '../../../../constants/productBadges';

function ProductToolbar({
  filteredCount,
  badgeSummaryCounts,
  categories,
  filterParentCategory,
  onParentCategoryChange,
  filterSubCategory,
  onSubCategoryChange,
  filterBadge,
  onBadgeChange,
  overflowBadges,
  badgeToast,
  onAddProduct,
}) {
  const selectClass =
    'w-full md:w-auto px-3 md:px-4 py-2.5 md:py-3 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors text-text text-sm md:text-base';

  return (
    <div className="bg-bg-card p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-border space-y-3">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-text">Manage Products</h2>
          <p className="text-text-light text-xs md:text-sm mt-1">
            {filteredCount} products
            <span className="mx-2 text-border">·</span>
            <span>
              New Arrivals: {badgeSummaryCounts['new-arrival']} · Best Sellers:{' '}
              {badgeSummaryCounts['best-seller']} · Featured: {badgeSummaryCounts.featured}
            </span>
          </p>
        </div>

        <div className="flex flex-col md:flex-row w-full xl:w-auto items-stretch md:items-center gap-3 flex-wrap">
          <select
            value={filterParentCategory}
            onChange={(e) => onParentCategoryChange(e.target.value)}
            className={selectClass}
          >
            <option value="All">All Categories</option>
            {categories
              .filter((c) => c.parent === 'None' || !c.parent)
              .map((cat) => (
                <option key={cat._id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
          </select>

          {filterParentCategory !== 'All' && (
            <select
              value={filterSubCategory}
              onChange={(e) => onSubCategoryChange(e.target.value)}
              className={selectClass}
            >
              <option value="All">All Sub Categories</option>
              {categories
                .filter((c) => c.parent === filterParentCategory)
                .map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
            </select>
          )}

          <select
            value={filterBadge}
            onChange={(e) => onBadgeChange(e.target.value)}
            aria-label="Filter by badge"
            className={selectClass}
          >
            <option value="all">All badges</option>
            {PRODUCT_BADGES.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
            <option value="none">No badge</option>
          </select>

          <button
            type="button"
            onClick={onAddProduct}
            className="w-full md:w-auto justify-center bg-primary text-white font-bold py-2.5 md:py-3 px-6 rounded-xl hover:bg-primary-dark transition-colors shadow-md hover:shadow-lg flex items-center gap-2 cursor-pointer mt-2 md:mt-0"
          >
            <Plus size={18} className="md:w-5 md:h-5" /> Add Product
          </button>
        </div>
      </div>

      {overflowBadges.length > 0 && (
        <p className="text-xs text-[#0369A1] bg-[#F0F9FF] border border-[#E0F2FE] rounded-xl px-3 py-2">
          Only the 8 newest items are shown on the home page for {overflowBadges.join(' and ')}.
        </p>
      )}

      {badgeToast && (
        <div
          role="status"
          className={`text-xs font-semibold px-3 py-2 rounded-xl border ${
            badgeToast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          {badgeToast.text}
        </div>
      )}
    </div>
  );
}

export default ProductToolbar;
