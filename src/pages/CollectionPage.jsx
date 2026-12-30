import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import SkeletonCard from '../components/ui/SkeletonCard';
import ProductCard from '../components/ui/ProductCard';
import CollectionFilters from '../components/collection/CollectionFilters';
import { useCart } from '../context/CartContext';
import { useProducts } from '../hooks/useProducts';
import { BedDouble, X } from 'lucide-react';
import {
  isValidProductBadge,
  PRODUCT_BADGE_MAP,
} from '../constants/productBadges';

const VALID_SORTS = ['featured', 'name-asc', 'name-desc'];

function sanitizeDigits(val) {
  return typeof val === 'string' ? val.replace(/[^0-9]/g, '') : '';
}

function CollectionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();

  // Initialize filter state from URL query params
  const [activeCategory, setActiveCategory] = useState(
    () => searchParams.get('category') || 'All'
  );
  const [activeBadge, setActiveBadge] = useState(() => {
    const b = searchParams.get('badge');
    return isValidProductBadge(b) ? b : '';
  });
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('q') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(
    () => (searchParams.get('q') || '').trim()
  );
  const [minPrice, setMinPrice] = useState(() =>
    sanitizeDigits(searchParams.get('minPrice') || '')
  );
  const [maxPrice, setMaxPrice] = useState(() =>
    sanitizeDigits(searchParams.get('maxPrice') || '')
  );
  const [sortBy, setSortBy] = useState(() => {
    const s = searchParams.get('sort');
    return VALID_SORTS.includes(s) ? s : 'featured';
  });

  const [page, setPage] = useState(1);
  const [isPaginating, setIsPaginating] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [rawCategories, setRawCategories] = useState([]);

  const isFirstDebounceRender = useRef(true);
  const prevUrlFiltersRef = useRef({
    category: searchParams.get('category') || 'All',
    badge: isValidProductBadge(searchParams.get('badge')) ? searchParams.get('badge') : '',
    q: (searchParams.get('q') || '').trim(),
    minPrice: sanitizeDigits(searchParams.get('minPrice') || ''),
    maxPrice: sanitizeDigits(searchParams.get('maxPrice') || ''),
  });

  // Fetch active categories for chips + hierarchy resolution
  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
      try {
        const res = await fetch('/api/categories');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && isMounted) {
            setRawCategories(data.filter((c) => c.status === 'Active'));
          }
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  const parentCategories = rawCategories.filter(
    (c) => c.parent === 'None' || !c.parent
  );

  // Price validation: do not apply invalid range (Min > Max)
  const isPriceInvalid =
    minPrice !== '' && maxPrice !== '' && Number(minPrice) > Number(maxPrice);
  const priceError = isPriceInvalid
    ? 'Min price cannot be greater than Max price.'
    : '';
  const appliedMinPrice = isPriceInvalid ? '' : minPrice;
  const appliedMaxPrice = isPriceInvalid ? '' : maxPrice;

  // Helper to build clean URLSearchParams (omitting default values)
  const syncUrlParams = useCallback(
    (nextValues, { replace = false } = {}) => {
      const nextParams = new URLSearchParams();
      const cat = nextValues.category ?? activeCategory;
      const badge = nextValues.badge !== undefined ? nextValues.badge : activeBadge;
      const q = nextValues.q ?? debouncedSearch;
      const min = nextValues.minPrice ?? appliedMinPrice;
      const max = nextValues.maxPrice ?? appliedMaxPrice;
      const sort = nextValues.sort ?? sortBy;

      if (cat && cat !== 'All') nextParams.set('category', cat);
      if (badge && isValidProductBadge(badge)) nextParams.set('badge', badge);
      if (q) nextParams.set('q', q);
      if (min) nextParams.set('minPrice', min);
      if (max) nextParams.set('maxPrice', max);
      if (sort && sort !== 'featured') nextParams.set('sort', sort);

      if (nextParams.toString() !== searchParams.toString()) {
        setSearchParams(nextParams, { replace });
      }
    },
    [
      activeCategory,
      activeBadge,
      debouncedSearch,
      appliedMinPrice,
      appliedMaxPrice,
      sortBy,
      searchParams,
      setSearchParams,
    ]
  );

  // Sync local states whenever URL query params change (links, Back/Forward, or /collection reset)
  useEffect(() => {
    const urlCat = searchParams.get('category') || 'All';
    const rawUrlBadge = searchParams.get('badge');
    const urlBadge = isValidProductBadge(rawUrlBadge) ? rawUrlBadge : '';
    const urlQ = searchParams.get('q') || '';
    const urlTrimmedQ = urlQ.trim();
    const urlMin = sanitizeDigits(searchParams.get('minPrice') || '');
    const urlMax = sanitizeDigits(searchParams.get('maxPrice') || '');
    const urlSort = searchParams.get('sort');
    const validSort = VALID_SORTS.includes(urlSort) ? urlSort : 'featured';

    const prev = prevUrlFiltersRef.current;
    if (
      prev.category !== urlCat ||
      prev.badge !== urlBadge ||
      prev.q !== urlTrimmedQ ||
      prev.minPrice !== urlMin ||
      prev.maxPrice !== urlMax
    ) {
      setPage(1);
    }
    prevUrlFiltersRef.current = {
      category: urlCat,
      badge: urlBadge,
      q: urlTrimmedQ,
      minPrice: urlMin,
      maxPrice: urlMax,
    };

    setActiveCategory(urlCat);
    setActiveBadge(urlBadge);
    setSearchTerm(urlQ);
    setDebouncedSearch(urlTrimmedQ);
    setMinPrice(urlMin);
    setMaxPrice(urlMax);
    setSortBy(validSort);
  }, [searchParams]);

  // If URL ?category= does not match any loaded category, fall back cleanly to 'All'
  useEffect(() => {
    if (rawCategories.length === 0 || activeCategory === 'All') return;

    const matched = rawCategories.find(
      (c) => c.name.toLowerCase() === activeCategory.toLowerCase()
    );

    if (!matched) {
      setPage(1);
      setActiveCategory('All');
      syncUrlParams({ category: 'All' }, { replace: true });
    } else if (matched.name !== activeCategory) {
      // Normalize casing if URL had slightly different case
      setActiveCategory(matched.name);
      syncUrlParams({ category: matched.name }, { replace: true });
    }
  }, [rawCategories, activeCategory, syncUrlParams]);

  // Resolve parent chip & sub-category selection from activeCategory
  const matchedCategoryObj = rawCategories.find(
    (c) => c.name.toLowerCase() === activeCategory.toLowerCase()
  );
  const selectedParent =
    activeCategory === 'All'
      ? 'All'
      : matchedCategoryObj
        ? matchedCategoryObj.parent === 'None' || !matchedCategoryObj.parent
          ? matchedCategoryObj.name
          : matchedCategoryObj.parent
        : rawCategories.length > 0
          ? 'All'
          : activeCategory;
  const selectedSubCategory =
    matchedCategoryObj &&
    matchedCategoryObj.parent &&
    matchedCategoryObj.parent !== 'None'
      ? matchedCategoryObj.name
      : '';

  // Debounce search text by 300ms and update URL with replace: true
  useEffect(() => {
    if (isFirstDebounceRender.current) {
      isFirstDebounceRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      const trimmed = searchTerm.trim();
      setPage(1);
      setDebouncedSearch(trimmed);
      syncUrlParams({ q: trimmed }, { replace: true });
    }, 300);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  // Fetch products using existing useProducts hook (backend supports search, category, minPrice, maxPrice, page, limit)
  const {
    products,
    loading: productsLoading,
    error: productsError,
    total,
    hasMore,
  } = useProducts({
    category: activeCategory,
    badge: activeBadge,
    search: debouncedSearch,
    minPrice: appliedMinPrice,
    maxPrice: appliedMaxPrice,
    page,
    limit: 24,
  });

  // Client-side sort over loaded products (API currently returns randomSeed order)
  const filteredProducts = products ? [...products] : [];
  if (sortBy === 'name-asc') {
    filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === 'name-desc') {
    filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sortBy === 'featured' && !activeBadge) {
    filteredProducts.sort((a, b) =>
      b.featured === a.featured ? 0 : b.featured ? 1 : -1
    );
  }

  // Filter change handlers (reset page to 1 synchronously in same render)
  const handleSelectCategory = (nextCategory) => {
    setPage(1);
    setActiveCategory(nextCategory);
    syncUrlParams({ category: nextCategory }, { replace: false });
  };

  const handleSelectBadge = (nextBadge) => {
    const normalized = nextBadge === activeBadge ? '' : nextBadge;
    setPage(1);
    setActiveBadge(normalized);
    syncUrlParams({ badge: normalized }, { replace: false });
  };

  const handleSortChange = (nextSort) => {
    setSortBy(nextSort);
    syncUrlParams({ sort: nextSort }, { replace: true });
  };

  const handleMinPriceChange = (val) => {
    setPage(1);
    setMinPrice(val);
    const nextInvalid = val !== '' && maxPrice !== '' && Number(val) > Number(maxPrice);
    if (!nextInvalid) {
      syncUrlParams({ minPrice: val, maxPrice }, { replace: true });
    }
  };

  const handleMaxPriceChange = (val) => {
    setPage(1);
    setMaxPrice(val);
    const nextInvalid = minPrice !== '' && val !== '' && Number(minPrice) > Number(val);
    if (!nextInvalid) {
      syncUrlParams({ minPrice, maxPrice: val }, { replace: true });
    }
  };

  const handleClearPrice = () => {
    setPage(1);
    setMinPrice('');
    setMaxPrice('');
    syncUrlParams({ minPrice: '', maxPrice: '' }, { replace: true });
  };

  const handleClearSearch = () => {
    setPage(1);
    setSearchTerm('');
    setDebouncedSearch('');
    syncUrlParams({ q: '' }, { replace: true });
  };

  const handleClearBadge = () => {
    setPage(1);
    setActiveBadge('');
    syncUrlParams({ badge: '' }, { replace: false });
  };

  const handleClearAll = () => {
    setPage(1);
    setActiveCategory('All');
    setActiveBadge('');
    setSearchTerm('');
    setDebouncedSearch('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  const handleLoadMore = () => {
    setIsPaginating(true);
    setPage((prev) => prev + 1);
    setTimeout(() => setIsPaginating(false), 500);
  };

  // Price filter badge state (only price range lives in the mobile sheet)
  const hasActivePriceFilter = Boolean(
    !isPriceInvalid && (appliedMinPrice || appliedMaxPrice)
  );

  // Active summary chips
  const activeChips = [];
  if (debouncedSearch) {
    activeChips.push({
      key: 'search',
      label: `Search: "${debouncedSearch}"`,
      onRemove: handleClearSearch,
    });
  }
  if (selectedParent !== 'All') {
    activeChips.push({
      key: 'category',
      label: `Category: ${selectedParent}`,
      onRemove: () => handleSelectCategory('All'),
    });
  }
  if (selectedSubCategory) {
    activeChips.push({
      key: 'subcategory',
      label: selectedSubCategory,
      onRemove: () => handleSelectCategory(selectedParent),
    });
  }
  if (activeBadge && PRODUCT_BADGE_MAP[activeBadge]) {
    activeChips.push({
      key: 'badge',
      label: PRODUCT_BADGE_MAP[activeBadge].label,
      onRemove: handleClearBadge,
    });
  }
  if (appliedMinPrice || appliedMaxPrice) {
    const priceLabel =
      appliedMinPrice && appliedMaxPrice
        ? `Price: Rs ${Number(appliedMinPrice).toLocaleString()} – ${Number(appliedMaxPrice).toLocaleString()}`
        : appliedMinPrice
          ? `Min: Rs ${Number(appliedMinPrice).toLocaleString()}`
          : `Max: Rs ${Number(appliedMaxPrice).toLocaleString()}`;
    activeChips.push({
      key: 'price',
      label: priceLabel,
      onRemove: handleClearPrice,
    });
  }
  if (sortBy !== 'featured') {
    activeChips.push({
      key: 'sort',
      label: sortBy === 'name-asc' ? 'Sort: A to Z' : 'Sort: Z to A',
      onRemove: () => handleSortChange('featured'),
    });
  }

  const totalDisplay = total || filteredProducts.length;
  const showSheetResultCount =
    !productsLoading && !isPriceInvalid && !productsError;
  const countText =
    productsLoading && page === 1
      ? 'Loading products...'
      : filteredProducts.length === 0
        ? '0 products'
        : hasMore && totalDisplay > filteredProducts.length
          ? `Showing ${filteredProducts.length} of ${totalDisplay} products`
          : `${totalDisplay} ${totalDisplay === 1 ? 'product' : 'products'}`;

  return (
    <PageTransition>
      <SEO
        title={activeCategory && activeCategory !== 'All' ? `${activeCategory} — Kids Furniture` : 'Our Collection'}
        description="Browse handcrafted kids bunk beds, race car beds, babycots, study tables, and wardrobes by HappyBunk Kids Furniture. Delivery within 7 working days in Lahore and 10 working days across Pakistan."
      />

      <section
        id="products-section"
        className="bg-[#F8FAFC] section-y min-h-[70vh]"
      >
        <div className="site-container">
          <div className="mb-4 sm:mb-5">
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1E293B]">
              {activeCategory && activeCategory !== 'All'
                ? activeCategory
                : 'Kids Furniture Collection'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1 max-w-2xl">
              Explore safe, sturdy kids bunk beds, race car beds, babycots, study tables, and wardrobes crafted for families across Pakistan.
            </p>
          </div>

          {/* Unified Search & Filter Toolbar Card */}
          <CollectionFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onClearSearch={handleClearSearch}
            sortBy={sortBy}
            onSortChange={handleSortChange}
            parentCategories={parentCategories}
            rawCategories={rawCategories}
            selectedParent={selectedParent}
            selectedSubCategory={selectedSubCategory}
            onSelectCategory={handleSelectCategory}
            activeBadge={activeBadge}
            onSelectBadge={handleSelectBadge}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onMinPriceChange={handleMinPriceChange}
            onMaxPriceChange={handleMaxPriceChange}
            onClearPrice={handleClearPrice}
            priceError={priceError}
            hasActivePriceFilter={hasActivePriceFilter}
            totalResults={total}
            showSheetResultCount={showSheetResultCount}
            isMobileSheetOpen={isMobileSheetOpen}
            onOpenMobileSheet={() => setIsMobileSheetOpen(true)}
            onCloseMobileSheet={() => setIsMobileSheetOpen(false)}
          />

          {/* Result Count & Active Filter Summary */}
          <div className="mt-3 mb-4 flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-sm font-semibold text-[#1E293B]">{countText}</p>

            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Remove ${chip.label}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E0F2FE] text-xs font-medium text-[#1E293B] hover:border-[#0EA5E9] hover:text-[#0EA5E9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-xs font-semibold text-[#0EA5E9] hover:text-[#0284C7] hover:underline px-1.5 py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] rounded"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Product Grid / Loading / Empty State */}
          {productsLoading && page === 1 ? (
            <div className="card-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16 px-4 bg-white rounded-[20px] border border-[#E0F2FE] shadow-sm flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-[#F0F9FF] text-[#0EA5E9] flex items-center justify-center mb-4">
                <BedDouble className="w-8 h-8" aria-hidden="true" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] mb-2 font-heading">
                No products found
              </h2>
              <p className="text-slate-500 text-sm sm:text-base max-w-md mx-auto">
                Try clearing a filter or searching for another furniture style like bunk beds, car beds, or wardrobes.
              </p>
              <button
                type="button"
                onClick={handleClearAll}
                className="mt-6 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] px-6 py-2.5 rounded-full font-bold text-sm transition-colors shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <div className="card-grid">
                {filteredProducts.map((product, index) => (
                  <ProductCard
                    key={product._id || product.id}
                    product={product}
                    priority={index < 4}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>

              {hasMore && (
                <div className="mt-8 md:mt-10 flex flex-col items-center gap-3 w-full">
                  <p className="text-xs font-medium text-slate-500">
                    Showing {filteredProducts.length} of {totalDisplay} products
                  </p>
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isPaginating || productsLoading}
                    className="group relative overflow-hidden px-6 py-3 sm:px-10 sm:py-3.5 bg-white border-2 border-[#0EA5E9] text-[#0EA5E9] font-bold rounded-full hover:bg-[#0EA5E9] hover:text-white transition-all duration-300 shadow-sm active:scale-95 disabled:opacity-70 disabled:active:scale-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
                  >
                    <span className="flex items-center justify-center gap-2 tracking-wide uppercase text-xs sm:text-sm">
                      {isPaginating || (productsLoading && page > 1) ? (
                        <>
                          <svg
                            className="animate-spin h-4 w-4 sm:h-5 sm:w-5 text-current"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          Loading...
                        </>
                      ) : (
                        'Load More Products'
                      )}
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
