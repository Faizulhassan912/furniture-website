import { motion, AnimatePresence } from 'framer-motion';
import { Edit, Trash2, Loader2 } from 'lucide-react';
import { PRODUCT_BADGE_MAP, resolveProductBadges } from '../../../../constants/productBadges';
import ProductBadgePopover from './ProductBadgePopover';
import ProductMobileList from './ProductMobileList';

function ProductTable({
  isLoading,
  displayedProducts,
  filteredCount,
  pageSize,
  hasMoreProducts,
  isLoadingMore,
  onLoadMore,
  quickEditId,
  setQuickEditId,
  quickPopoverRef,
  savingBadgeId,
  onQuickBadgeToggle,
  onEdit,
  onDelete,
}) {
  if (isLoading) {
    return (
      <div className="bg-bg-card rounded-3xl shadow-sm border border-border flex justify-center items-center p-10 text-primary">
        <Loader2 size={32} className="animate-spin" />
      </div>
    );
  }

  const renderBadgeChips = (pBadges, emptyNode) =>
    pBadges.length > 0
      ? pBadges.map((val) => {
          const b = PRODUCT_BADGE_MAP[val];
          return b ? (
            <span
              key={b.value}
              className={`px-2 py-0.5 md:px-2.5 md:py-1 rounded-full text-[10px] md:text-[10.5px] leading-none font-semibold uppercase tracking-wide ${b.chipClass}`}
            >
              {b.label}
            </span>
          ) : null;
        })
      : emptyNode;

  return (
    <div className="bg-bg-card rounded-3xl shadow-sm border border-border">
      <ProductMobileList
        displayedProducts={displayedProducts}
        filteredCount={filteredCount}
        quickEditId={quickEditId}
        setQuickEditId={setQuickEditId}
        quickPopoverRef={quickPopoverRef}
        savingBadgeId={savingBadgeId}
        onQuickBadgeToggle={onQuickBadgeToggle}
        onEdit={onEdit}
        onDelete={onDelete}
        renderBadgeChips={renderBadgeChips}
      />

      {/* Desktop Table View */}
      <div className={`hidden md:block ${quickEditId ? 'overflow-visible' : 'overflow-x-auto'}`}>
        <table className="w-full text-left">
          <thead className="bg-bg-alt text-text-light text-sm">
            <tr>
              <th className="p-4 font-semibold w-24 rounded-tl-3xl">Image</th>
              <th className="p-4 font-semibold">Product Name</th>
              <th className="p-4 font-semibold">Category</th>
              <th className="p-4 font-semibold">Badges</th>
              <th className="p-4 font-semibold">Price / Stock</th>
              <th className="p-4 font-semibold text-right rounded-tr-3xl">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <AnimatePresence mode="popLayout">
              {displayedProducts.map((product, rowIdx) => {
                const pBadges = resolveProductBadges(product);
                const isQuickOpen = quickEditId === product._id;
                const openUpward = displayedProducts.length > 3 && rowIdx >= displayedProducts.length - 2;
                return (
                  <motion.tr
                    layout
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.3 } }}
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                    key={product._id}
                    className="hover:bg-bg-alt/50 transition-colors"
                  >
                    <td className="p-4">
                      {product.image ? (
                        <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="w-16 h-12 object-cover rounded-lg border border-border" />
                      ) : (
                        <div className="w-16 h-12 bg-bg-alt rounded-lg border border-border flex items-center justify-center text-xs text-text-light">No Img</div>
                      )}
                    </td>
                    <td className="p-4 font-bold text-text">{product.name}</td>
                    <td className="p-4">
                      <span className="bg-bg-alt text-text-light text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap border border-border">{product.category}</span>
                    </td>
                    <td className="p-4 relative">
                      <div ref={isQuickOpen ? quickPopoverRef : null} className="inline-block">
                        <button
                          type="button"
                          onClick={() => setQuickEditId(isQuickOpen ? null : product._id)}
                          aria-expanded={isQuickOpen}
                          title="Click to edit badges"
                          className="inline-flex flex-wrap items-center gap-1.5 rounded-xl px-2 py-1 -mx-2 -my-1 hover:bg-[#F0F9FF] transition-colors cursor-pointer text-left"
                        >
                          {renderBadgeChips(pBadges, <span className="text-sm text-text-light px-1">—</span>)}
                        </button>
                        {isQuickOpen && (
                          <ProductBadgePopover
                            product={product}
                            pBadges={pBadges}
                            isSavingThis={savingBadgeId === product._id}
                            onToggleBadge={onQuickBadgeToggle}
                            className={`left-4 ${openUpward ? 'bottom-full mb-1' : 'top-full mt-1'}`}
                          />
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-sm text-text-light">
                      <span className="font-bold text-text">{product.price ? `Rs ${product.price}` : 'Rs 0'}</span>
                      <br />
                      <span className="text-xs opacity-70">Stock: {product.stock || 0}</span>
                    </td>
                    <td className="p-4 text-right">
                      <button type="button" onClick={() => onEdit(product)} className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition-colors mr-2 cursor-pointer" title="Edit"><Edit size={18} /></button>
                      <button type="button" onClick={() => onDelete(product._id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors cursor-pointer" title="Delete"><Trash2 size={18} /></button>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
            {filteredCount === 0 && (
              <tr><td colSpan="6" className="p-8 text-center text-text-light">No products found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {filteredCount > 0 && (
        <div className="border-t border-border px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-text-light">
            Showing <span className="font-bold text-text">{displayedProducts.length}</span> of{' '}
            <span className="font-bold text-text">{filteredCount}</span> products
          </p>
          {hasMoreProducts && (
            <button
              type="button"
              onClick={onLoadMore}
              disabled={isLoadingMore}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer disabled:opacity-60"
            >
              {isLoadingMore && <Loader2 size={16} className="animate-spin" />}
              {isLoadingMore ? 'Loading...' : `Load More (${Math.min(pageSize, filteredCount - displayedProducts.length)} more)`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ProductTable;
