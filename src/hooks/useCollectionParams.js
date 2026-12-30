import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { isValidProductBadge } from '../constants/productBadges';

const VALID_SORTS = ['featured', 'name-asc', 'name-desc'];
const sanitizeDigits = (val) => (typeof val === 'string' ? val.replace(/[^0-9]/g, '') : '');

export function useCollectionParams(rawCategories) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(() => searchParams.get('category') || 'All');
  const [activeBadge, setActiveBadge] = useState(() => {
    const b = searchParams.get('badge');
    return isValidProductBadge(b) ? b : '';
  });
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('q') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(() => (searchParams.get('q') || '').trim());
  const [minPrice, setMinPrice] = useState(() => sanitizeDigits(searchParams.get('minPrice') || ''));
  const [maxPrice, setMaxPrice] = useState(() => sanitizeDigits(searchParams.get('maxPrice') || ''));
  const [sortBy, setSortBy] = useState(() => {
    const s = searchParams.get('sort');
    return VALID_SORTS.includes(s) ? s : 'featured';
  });
  const [page, setPage] = useState(1);

  const isFirstDebounceRender = useRef(true);
  const prevUrlFiltersRef = useRef({
    category: searchParams.get('category') || 'All',
    badge: isValidProductBadge(searchParams.get('badge')) ? searchParams.get('badge') : '',
    q: (searchParams.get('q') || '').trim(),
    minPrice: sanitizeDigits(searchParams.get('minPrice') || ''),
    maxPrice: sanitizeDigits(searchParams.get('maxPrice') || ''),
  });

  const isPriceInvalid = minPrice !== '' && maxPrice !== '' && Number(minPrice) > Number(maxPrice);
  const priceError = isPriceInvalid ? 'Min price cannot be greater than Max price.' : '';
  const appliedMinPrice = isPriceInvalid ? '' : minPrice;
  const appliedMaxPrice = isPriceInvalid ? '' : maxPrice;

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
    [activeCategory, activeBadge, debouncedSearch, appliedMinPrice, appliedMaxPrice, sortBy, searchParams, setSearchParams]
  );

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
    if (prev.category !== urlCat || prev.badge !== urlBadge || prev.q !== urlTrimmedQ || prev.minPrice !== urlMin || prev.maxPrice !== urlMax) {
      setPage(1);
    }
    prevUrlFiltersRef.current = { category: urlCat, badge: urlBadge, q: urlTrimmedQ, minPrice: urlMin, maxPrice: urlMax };

    setActiveCategory(urlCat);
    setActiveBadge(urlBadge);
    setSearchTerm(urlQ);
    setDebouncedSearch(urlTrimmedQ);
    setMinPrice(urlMin);
    setMaxPrice(urlMax);
    setSortBy(validSort);
  }, [searchParams]);

  useEffect(() => {
    if (rawCategories.length === 0 || activeCategory === 'All') return;
    const matched = rawCategories.find((c) => c.name.toLowerCase() === activeCategory.toLowerCase());
    if (!matched) {
      setPage(1);
      setActiveCategory('All');
      syncUrlParams({ category: 'All' }, { replace: true });
    } else if (matched.name !== activeCategory) {
      setActiveCategory(matched.name);
      syncUrlParams({ category: matched.name }, { replace: true });
    }
  }, [rawCategories, activeCategory, syncUrlParams]);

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
    if (!(val !== '' && maxPrice !== '' && Number(val) > Number(maxPrice))) {
      syncUrlParams({ minPrice: val, maxPrice }, { replace: true });
    }
  };
  const handleMaxPriceChange = (val) => {
    setPage(1);
    setMaxPrice(val);
    if (!(minPrice !== '' && val !== '' && Number(minPrice) > Number(val))) {
      syncUrlParams({ minPrice, maxPrice: val }, { replace: true });
    }
  };
  const handleClearPrice = () => {
    setPage(1); setMinPrice(''); setMaxPrice('');
    syncUrlParams({ minPrice: '', maxPrice: '' }, { replace: true });
  };
  const handleClearSearch = () => {
    setPage(1); setSearchTerm(''); setDebouncedSearch('');
    syncUrlParams({ q: '' }, { replace: true });
  };
  const handleClearBadge = () => {
    setPage(1); setActiveBadge('');
    syncUrlParams({ badge: '' }, { replace: false });
  };
  const handleClearAll = () => {
    setPage(1); setActiveCategory('All'); setActiveBadge('');
    setSearchTerm(''); setDebouncedSearch(''); setMinPrice(''); setMaxPrice(''); setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  return {
    activeCategory, activeBadge, searchTerm, setSearchTerm, debouncedSearch,
    minPrice, maxPrice, appliedMinPrice, appliedMaxPrice, isPriceInvalid, priceError,
    sortBy, page, setPage,
    handleSelectCategory, handleSelectBadge, handleSortChange,
    handleMinPriceChange, handleMaxPriceChange, handleClearPrice,
    handleClearSearch, handleClearBadge, handleClearAll,
  };
}
