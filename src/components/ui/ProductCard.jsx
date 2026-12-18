import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Eye, ShoppingCart, Check, BedDouble } from 'lucide-react';
import OptimizedImage from './OptimizedImage';
import {
  resolveProductBadges,
  PRODUCT_BADGE_MAP,
  CARD_BADGE_LIMIT,
} from '../../constants/productBadges';

// 'contain' shows full product photos without cropping; 'cover' fills edge-to-edge with subtle hover zoom.
const CARD_IMAGE_FIT = 'contain';

function ProductCard({ product, onAddToCart, className = '', priority = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef(null);

  const productUrl = `/collection/${product.slug || product._id || product.id}`;
  const rawImage = typeof product.image === 'string' ? product.image.trim() : '';
  const hasValidImage =
    Boolean(rawImage) &&
    rawImage !== '/images/placeholder.jpg' &&
    rawImage !== '/images/placeholder.svg' &&
    !imageFailed;

  useEffect(() => {
    setImageFailed(false);
  }, [rawImage]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) {
        clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart(product);
    setJustAdded(true);
    if (addedTimerRef.current) {
      clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = setTimeout(() => {
      setJustAdded(false);
    }, 1200);
  };

  // Resolve priority-ordered badges (new `badges` array first, legacy `featured` fallback, max 2 on cards)
  const badges = resolveProductBadges(product)
    .slice(0, CARD_BADGE_LIMIT)
    .map((val) => PRODUCT_BADGE_MAP[val])
    .filter(Boolean);

  const isCoverFit = CARD_IMAGE_FIT === 'cover';
  const imageFitClass = isCoverFit
    ? 'object-cover object-center transition-transform duration-[400ms] ease-out md:group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100'
    : 'object-contain object-center';

  return (
    <article
      className={`group flex flex-col h-full bg-white rounded-[20px] overflow-hidden border border-[#E0F2FE] shadow-sm transition-all duration-300 md:hover:-translate-y-1 md:hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${className}`}
    >
      {/* 4:3 Product Image */}
      <Link
        to={productUrl}
        className="relative block aspect-[4/3] w-full overflow-hidden rounded-t-[20px] bg-[#F8FAFC] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0EA5E9]"
        aria-label={`View details of ${product.name}`}
      >
        {hasValidImage ? (
          <OptimizedImage
            src={rawImage}
            alt={product.name}
            width={800}
            height={600}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            srcSetWidths={[400, 600, 800]}
            sizes="(max-width: 1023px) 50vw, (max-width: 1279px) 33vw, (max-width: 1439px) 25vw, 340px"
            onError={() => setImageFailed(true)}
            className={`w-full h-full ${imageFitClass}`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-[#F8FAFC] text-[#0EA5E9]/70">
            <BedDouble className="w-10 h-10" aria-hidden="true" />
            <span className="text-[11px] font-medium text-[#475569] px-3 text-center line-clamp-1">
              {product.name}
            </span>
          </div>
        )}

        {badges.length > 0 && (
          <div className="absolute top-2.5 left-2.5 z-10 flex flex-wrap gap-1.5 pointer-events-none">
            {badges.map((b) => (
              <span
                key={b.value}
                className={`px-[10px] py-[4px] rounded-full text-[10.5px] leading-none font-semibold uppercase tracking-wide shadow-sm ${b.chipClass}`}
              >
                {b.label}
              </span>
            ))}
          </div>
        )}
      </Link>

      {/* Minimal Details */}
      <div className="p-3 md:p-[14px] flex flex-col flex-1">
        <span className="text-[10.5px] uppercase tracking-[0.06em] font-semibold text-[#D97706] truncate">
          {product.category}
        </span>

        <Link
          to={productUrl}
          title={product.name}
          className="mt-1 block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
        >
          <h3 className="font-heading font-semibold text-[#1E293B] text-[14px] md:text-[15px] leading-snug line-clamp-1 hover:text-[#0284C7] transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Bottom Row: Price + Round Icon Actions */}
        <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="min-h-[20px] flex items-center">
            {product.price > 0 && (
              <span className="text-[14px] md:text-[15px] font-bold text-[#0284C7] whitespace-nowrap">
                Rs {product.price.toLocaleString()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto shrink-0">
            <Link
              to={productUrl}
              aria-label={`View details of ${product.name}`}
              title={`View details of ${product.name}`}
              className="w-10 h-10 md:w-9 md:h-9 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] text-[#1E293B] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9] flex items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={handleAdd}
              aria-label={`Add ${product.name} to cart`}
              title={`Add ${product.name} to cart`}
              className="w-10 h-10 md:w-9 md:h-9 rounded-full bg-[#F59E0B] hover:bg-[#D97706] text-[#1E293B] flex items-center justify-center transition-colors duration-200 shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
            >
              {justAdded ? (
                <Check className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
