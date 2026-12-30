import { motion, AnimatePresence } from 'framer-motion';
import { Edit, Trash2 } from 'lucide-react';
import { resolveProductBadges } from '../../../../constants/productBadges';
import ProductBadgePopover from './ProductBadgePopover';

function ProductMobileList({
  displayedProducts,
  filteredCount,
  quickEditId,
  setQuickEditId,
  quickPopoverRef,
  savingBadgeId,
  onQuickBadgeToggle,
  onEdit,
  onDelete,
  renderBadgeChips,
}) {
  return (
    <div className="md:hidden divide-y divide-border">
      <AnimatePresence mode="popLayout">
        {displayedProducts.map((product) => {
          const pBadges = resolveProductBadges(product);
          const isQuickOpen = quickEditId === product._id;
          return (
            <motion.div
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              key={product._id}
              className="flex items-start gap-3 p-3 hover:bg-bg-alt/50 transition-colors"
            >
              {product.image ? (
                <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="w-14 h-14 object-cover rounded-xl border border-border shrink-0" />
              ) : (
                <div className="w-14 h-14 bg-bg-alt rounded-xl border border-border flex items-center justify-center text-[10px] text-text-light shrink-0">No Img</div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-text truncate">{product.name}</p>
                <div className="relative mt-1" ref={isQuickOpen ? quickPopoverRef : null}>
                  <button
                    type="button"
                    onClick={() => setQuickEditId(isQuickOpen ? null : product._id)}
                    aria-expanded={isQuickOpen}
                    className="inline-flex flex-wrap items-center gap-1 text-left cursor-pointer"
                    title="Quick edit badges"
                  >
                    {renderBadgeChips(
                      pBadges,
                      <span className="text-[11px] text-text-light border border-dashed border-border rounded-full px-2 py-0.5">— Badges</span>
                    )}
                  </button>
                  {isQuickOpen && (
                    <ProductBadgePopover
                      product={product}
                      pBadges={pBadges}
                      isSavingThis={savingBadgeId === product._id}
                      onToggleBadge={onQuickBadgeToggle}
                    />
                  )}
                </div>
                <p className="text-[10px] text-text-light mt-1">{product.category}</p>
                <p className="text-xs font-bold text-primary mt-0.5">{product.price ? `Rs ${product.price}` : 'Rs 0'}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => onEdit(product)} className="text-blue-500 hover:text-blue-700 p-1.5 rounded-lg transition-colors cursor-pointer" title="Edit"><Edit size={16} /></button>
                <button type="button" onClick={() => onDelete(product._id)} className="text-red-500 hover:text-red-700 p-1.5 rounded-lg transition-colors cursor-pointer" title="Delete"><Trash2 size={16} /></button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
      {filteredCount === 0 && <p className="p-8 text-center text-text-light">No products found.</p>}
    </div>
  );
}

export default ProductMobileList;
