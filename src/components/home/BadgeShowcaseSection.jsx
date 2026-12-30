import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../ui/ProductCard';
import SkeletonCard from '../ui/SkeletonCard';
import { useCart } from '../../context/CartContext';

function BadgeShowcaseSection({ badge, title, subtitle, bgClass = 'bg-white', initialProducts }) {
  const { addToCart } = useCart();
  const hasBundle = Array.isArray(initialProducts);
  const sentinelRef = useRef(null);
  const [hasEntered, setHasEntered] = useState(
    () => hasBundle || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined'
  );
  const [products, setProducts] = useState(() => (hasBundle ? initialProducts.slice(0, 8) : []));
  const [loading, setLoading] = useState(!hasBundle);
  const [hasFailed, setHasFailed] = useState(false);

  // Update when bundle arrives after mount
  useEffect(() => {
    if (Array.isArray(initialProducts)) {
      setProducts(initialProducts.slice(0, 8));
      setLoading(false);
      setHasEntered(true);
    }
  }, [initialProducts]);

  // Trigger fetch only when section approaches viewport
  useEffect(() => {
    if (hasEntered) return;
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasEntered]);

  // Fetch up to 8 newest products matching the badge (skipped when provided by /api/home-bundle)
  useEffect(() => {
    if (hasBundle || !hasEntered || !badge) return;
    const controller = new AbortController();

    const loadProducts = async () => {
      setLoading(true);
      setHasFailed(false);
      try {
        const params = new URLSearchParams({
          badge,
          limit: '8',
          page: '1',
        });
        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error('Failed to load section products');
        }
        const data = await res.json();
        const items = Array.isArray(data?.products)
          ? data.products
          : Array.isArray(data)
            ? data
            : [];
        setProducts(items.slice(0, 8));
      } catch (err) {
        if (err.name !== 'AbortError') {
          setHasFailed(true);
          setProducts([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadProducts();
    return () => controller.abort();
  }, [hasBundle, hasEntered, badge]);

  // Before approaching viewport, keep lightweight sentinel without heading/empty gap
  if (!hasEntered) {
    return <div ref={sentinelRef} className="h-px w-full" aria-hidden="true" />;
  }

  // Silently omit section if request failed or zero products have this badge
  if (!loading && (hasFailed || products.length === 0)) {
    return null;
  }

  return (
    <section className={`${bgClass} section-y`}>
      <div className="site-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 md:mb-8">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1E293B] font-heading">
              {title}
            </h2>
            <div className="w-16 h-1 bg-[#F59E0B] rounded-full mt-2.5" aria-hidden="true" />
            {subtitle && (
              <p className="mt-2.5 text-base sm:text-lg text-[#475569]">{subtitle}</p>
            )}
          </div>

          <Link
            to={`/collection?badge=${encodeURIComponent(badge)}`}
            className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-[#0284C7] hover:text-[#0EA5E9] transition-colors group shrink-0 self-start sm:self-end focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2 rounded"
          >
            <span>View all</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="card-grid">
          {loading
            ? [1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
                <div
                  key={idx}
                  className={idx > 6 ? 'hidden xl:block h-full' : idx > 4 ? 'hidden lg:block h-full' : 'h-full'}
                >
                  <SkeletonCard />
                </div>
              ))
            : products.map((product, idx) => (
                <div
                  key={product._id || product.id}
                  className={idx >= 6 ? 'hidden xl:block h-full' : idx >= 4 ? 'hidden lg:block h-full' : 'h-full'}
                >
                  <ProductCard product={product} onAddToCart={addToCart} />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
}

export default BadgeShowcaseSection;
