import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutGrid, BedDouble } from 'lucide-react';
import { FALLBACK_CATEGORIES, buildCategoryCardData } from './categoryConfig';

function CategoryCard({ category }) {
  const [candidateIdx, setCandidateIdx] = useState(0);
  const candidatesKey = category.candidates.map((c) => c.src).join('|');

  useEffect(() => {
    setCandidateIdx(0);
  }, [candidatesKey]);

  const activeCandidate = category.candidates[candidateIdx] || null;
  const currentSrc = activeCandidate?.src || '';

  return (
    <Link
      to={`/collection?category=${encodeURIComponent(category.name)}`}
      className="group flex flex-col h-full bg-white rounded-[24px] overflow-hidden border border-[#E0F2FE] shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
      aria-label={`Explore ${category.name} category`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F0F9FF] shrink-0">
        {currentSrc ? (
          <img
            src={currentSrc}
            srcSet={activeCandidate?.srcSet}
            alt={category.alt}
            width={1200}
            height={900}
            loading="lazy"
            decoding="async"
            sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
            onError={() => setCandidateIdx((prev) => prev + 1)}
            className="w-full h-full object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#0EA5E9]/70 bg-[#F0F9FF]">
            <BedDouble className="w-10 h-10 md:w-12 md:h-12" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#475569]">{category.name}</span>
          </div>
        )}
      </div>
      <div className="p-3 md:p-3.5 flex items-center justify-between gap-2 mt-auto">
        <h3 className="font-heading font-bold text-[#1E293B] text-[0.95rem] md:text-[1.05rem] leading-tight">{category.name}</h3>
        <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-[#F59E0B] text-[#0F172A] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" aria-hidden="true">
          <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
        </span>
      </div>
    </Link>
  );
}

function CategoriesShowcase({ title, subtitle, initialCategories }) {
  const mapActiveParents = (list) =>
    list
      .filter((c) => c.status === 'Active' && (c.parent === 'None' || !c.parent))
      .map(buildCategoryCardData)
      .sort((a, b) => a.order - b.order);

  const [categories, setCategories] = useState(() => {
    if (Array.isArray(initialCategories) && initialCategories.length > 0) {
      return mapActiveParents(initialCategories);
    }
    return null;
  });

  useEffect(() => {
    if (Array.isArray(initialCategories) && initialCategories.length > 0) {
      setCategories(mapActiveParents(initialCategories));
      return;
    }
    let isMounted = true;
    fetch('/api/categories')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isMounted) return;
        const mapped = Array.isArray(data) ? mapActiveParents(data) : [];
        setCategories(mapped.length > 0 ? mapped : FALLBACK_CATEGORIES.map(buildCategoryCardData));
      })
      .catch(() => {
        if (isMounted) setCategories(FALLBACK_CATEGORIES.map(buildCategoryCardData));
      });
    return () => { isMounted = false; };
  }, [initialCategories]);

  return (
    <section className="section-y bg-gradient-to-b from-white to-[#F0F9FF]">
      <div className="site-container">
        <div className="text-center max-w-3xl mx-auto mb-6 md:mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1E293B] font-heading">{title || 'Explore by Category'}</h2>
          <div className="w-16 h-1 bg-[#F59E0B] rounded-full mx-auto mt-3" aria-hidden="true" />
          <p className="mt-3 text-base sm:text-lg text-[#475569]">
            {subtitle || "From magical car beds to functional study desks, find the perfect piece for every corner of your child's room."}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 card-grid-gap">
          {categories === null
            ? [1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="bg-white rounded-[24px] overflow-hidden border border-[#E0F2FE] animate-pulse">
                  <div className="aspect-[4/3] w-full bg-[#E0F2FE]/60" />
                  <div className="p-3.5 h-12" />
                </div>
              ))
            : categories.map((category) => <CategoryCard key={category.name} category={category} />)}

          <div className="flex flex-col justify-between h-full rounded-[24px] p-4 md:p-5 bg-gradient-to-br from-[#0EA5E9] to-[#38BDF8] text-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <div>
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-white/20 flex items-center justify-center mb-2.5 md:mb-3">
                <LayoutGrid className="w-4 h-4 md:w-5 md:h-5 text-white" aria-hidden="true" />
              </div>
              <h3 className="font-heading font-bold text-base sm:text-lg md:text-xl leading-snug text-white">All Products</h3>
              <p className="mt-1 md:mt-1.5 text-xs sm:text-sm text-white/95 leading-relaxed">Browse every design in our collection.</p>
            </div>
            <div className="mt-3 md:mt-4">
              <Link
                to="/collection"
                className="inline-flex items-center justify-center bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-xs sm:text-sm px-4 py-2 rounded-full shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0EA5E9]"
              >
                Shop Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CategoriesShowcase;
