import { useState, useEffect } from 'react';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import SkeletonCard from '../components/ui/SkeletonCard';
import ProductCard from '../components/ui/ProductCard';
import CollectionFilters from '../components/collection/CollectionFilters';
import ActiveFilterChips from '../components/collection/ActiveFilterChips';
import { useCart } from '../context/CartContext';
import { useProducts } from '../hooks/useProducts';
import { useCollectionParams } from '../hooks/useCollectionParams';
import { BedDouble } from 'lucide-react';

function CollectionPage() {
  const { addToCart } = useCart();
  const [isPaginating, setIsPaginating] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [rawCategories, setRawCategories] = useState([]);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/categories')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data) && isMounted) {
          setRawCategories(data.filter((c) => c.status === 'Active'));
        }
      })
      .catch((err) => console.error('Error fetching categories:', err));
    return () => { isMounted = false; };
  }, []);

  const params = useCollectionParams(rawCategories);
  const parentCategories = rawCategories.filter((c) => c.parent === 'None' || !c.parent);
  const matchedCategoryObj = rawCategories.find((c) => c.name.toLowerCase() === params.activeCategory.toLowerCase());
  const selectedParent =
    params.activeCategory === 'All'
      ? 'All'
      : matchedCategoryObj
        ? matchedCategoryObj.parent === 'None' || !matchedCategoryObj.parent ? matchedCategoryObj.name : matchedCategoryObj.parent
        : rawCategories.length > 0 ? 'All' : params.activeCategory;
  const selectedSubCategory =
    matchedCategoryObj && matchedCategoryObj.parent && matchedCategoryObj.parent !== 'None' ? matchedCategoryObj.name : '';

  const { products, loading: productsLoading, error: productsError, total, hasMore } = useProducts({
    category: params.activeCategory,
    badge: params.activeBadge,
    search: params.debouncedSearch,
    minPrice: params.appliedMinPrice,
    maxPrice: params.appliedMaxPrice,
    page: params.page,
    limit: 24,
  });

  const filteredProducts = products ? [...products] : [];
  if (params.sortBy === 'name-asc') filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
  else if (params.sortBy === 'name-desc') filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
  else if (params.sortBy === 'featured' && !params.activeBadge) {
    filteredProducts.sort((a, b) => (b.featured === a.featured ? 0 : b.featured ? 1 : -1));
  }

  const handleLoadMore = () => {
    setIsPaginating(true);
    params.setPage((prev) => prev + 1);
    setTimeout(() => setIsPaginating(false), 500);
  };

  const hasActivePriceFilter = Boolean(!params.isPriceInvalid && (params.appliedMinPrice || params.appliedMaxPrice));
  const totalDisplay = total || filteredProducts.length;
  const showSheetResultCount = !productsLoading && !params.isPriceInvalid && !productsError;
  const countText =
    productsLoading && params.page === 1
      ? 'Loading products...'
      : filteredProducts.length === 0
        ? '0 products'
        : hasMore && totalDisplay > filteredProducts.length
          ? `Showing ${filteredProducts.length} of ${totalDisplay} products`
          : `${totalDisplay} ${totalDisplay === 1 ? 'product' : 'products'}`;

  return (
    <PageTransition>
      <SEO
        title={params.activeCategory && params.activeCategory !== 'All' ? `${params.activeCategory} — Kids Furniture` : 'Our Collection'}
        description="Browse handcrafted kids bunk beds, race car beds, babycots, study tables, and wardrobes by HappyBunk Kids Furniture. Delivery within 7 working days in Lahore and 10 working days across Pakistan."
      />
      <section id="products-section" className="bg-[#F8FAFC] section-y min-h-[70vh]">
        <div className="site-container">
          <div className="mb-4 sm:mb-5">
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1E293B]">
              {params.activeCategory && params.activeCategory !== 'All' ? params.activeCategory : 'Kids Furniture Collection'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1 max-w-2xl">
              Explore safe, sturdy kids bunk beds, race car beds, babycots, study tables, and wardrobes crafted for families across Pakistan.
            </p>
          </div>

          <CollectionFilters
            searchTerm={params.searchTerm} onSearchChange={params.setSearchTerm} onClearSearch={params.handleClearSearch}
            sortBy={params.sortBy} onSortChange={params.handleSortChange}
            parentCategories={parentCategories} rawCategories={rawCategories}
            selectedParent={selectedParent} selectedSubCategory={selectedSubCategory}
            onSelectCategory={params.handleSelectCategory}
            activeBadge={params.activeBadge} onSelectBadge={params.handleSelectBadge}
            minPrice={params.minPrice} maxPrice={params.maxPrice}
            onMinPriceChange={params.handleMinPriceChange} onMaxPriceChange={params.handleMaxPriceChange}
            onClearPrice={params.handleClearPrice} priceError={params.priceError}
            hasActivePriceFilter={hasActivePriceFilter}
            totalResults={total} showSheetResultCount={showSheetResultCount}
            isMobileSheetOpen={isMobileSheetOpen}
            onOpenMobileSheet={() => setIsMobileSheetOpen(true)}
            onCloseMobileSheet={() => setIsMobileSheetOpen(false)}
          />

          <ActiveFilterChips
            countText={countText}
            debouncedSearch={params.debouncedSearch}
            selectedParent={selectedParent}
            selectedSubCategory={selectedSubCategory}
            activeBadge={params.activeBadge}
            appliedMinPrice={params.appliedMinPrice}
            appliedMaxPrice={params.appliedMaxPrice}
            sortBy={params.sortBy}
            onClearSearch={params.handleClearSearch}
            onSelectCategory={params.handleSelectCategory}
            onClearBadge={params.handleClearBadge}
            onClearPrice={params.handleClearPrice}
            onResetSort={() => params.handleSortChange('featured')}
            onClearAll={params.handleClearAll}
          />

          {productsLoading && params.page === 1 ? (
            <div className="card-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16 px-4 bg-white rounded-[20px] border border-[#E0F2FE] shadow-sm flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-[#F0F9FF] text-[#0EA5E9] flex items-center justify-center mb-4">
                <BedDouble className="w-8 h-8" aria-hidden="true" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] mb-2 font-heading">No products found</h2>
              <p className="text-slate-500 text-sm sm:text-base max-w-md mx-auto">
                Try clearing a filter or searching for another furniture style like bunk beds, car beds, or wardrobes.
              </p>
              <button type="button" onClick={params.handleClearAll} className="mt-6 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] px-6 py-2.5 rounded-full font-bold text-sm transition-colors shadow-sm cursor-pointer">
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <div className="card-grid">
                {filteredProducts.map((product, index) => (
                  <ProductCard key={product._id || product.id} product={product} priority={index < 4} onAddToCart={addToCart} />
                ))}
              </div>
              {hasMore && (
                <div className="mt-8 md:mt-10 flex flex-col items-center gap-3 w-full">
                  <p className="text-xs font-medium text-slate-500">Showing {filteredProducts.length} of {totalDisplay} products</p>
                  <button
                    type="button" onClick={handleLoadMore} disabled={isPaginating || productsLoading}
                    className="group relative overflow-hidden px-5 py-2.5 sm:px-10 sm:py-3.5 bg-white border-2 border-[#0EA5E9] text-[#0EA5E9] font-bold rounded-full hover:bg-[#0EA5E9] hover:text-white transition-all duration-300 shadow-sm active:scale-95 disabled:opacity-70 cursor-pointer"
                  >
                    <span className="flex items-center justify-center gap-2 tracking-wide uppercase text-xs sm:text-sm">
                      {isPaginating || (productsLoading && params.page > 1) ? 'Loading...' : 'Load More Products'}
                    </span>
                  </button>
                </div>
              )}
            </>
          )}

          <p className="mt-8 text-xs sm:text-sm text-slate-500 max-w-3xl">
            Every HappyBunk Kids Furniture piece is built with smooth rounded edges and child-safe finishes. Orders in Lahore are delivered within 7 working days and nationwide across Pakistan within 10 working days.
          </p>
        </div>
      </section>
    </PageTransition>
  );
}

export default CollectionPage;
