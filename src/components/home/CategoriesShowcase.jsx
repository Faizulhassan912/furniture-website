import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Hammer, BedDouble } from 'lucide-react';
import { optimizeCloudinaryUrl, getCloudinarySrcSet } from '../../utils/imageOptimizer';

// Set to `true` to prioritize the local optimized WebP images for the 5 core categories.
// Set to `false` later once you upload the new images via Admin Panel -> Categories.
const USE_LOCAL_CATEGORY_IMAGES = true;

const CORE_CATEGORY_CONFIG = [
  {
    key: 'bunk-beds',
    order: 0,
    matcher: /bunk\s*beds?/i,
    localImage: '/images/categories/bunk-beds.webp',
    alt: 'Kids bunk bed in a bright room',
    fallbackName: 'Bunk Beds',
  },
  {
    key: 'car-beds',
    order: 1,
    matcher: /car\s*beds?/i,
    localImage: '/images/categories/car-beds.webp',
    alt: 'Kids race car bed in a bright room',
    fallbackName: 'Car Beds',
  },
  {
    key: 'babycots',
    order: 2,
    matcher: /baby\s*cots?|cribs?/i,
    localImage: '/images/categories/babycots.webp',
    alt: 'Convertible kids babycot with drawers in a bright room',
    fallbackName: 'Babycots',
  },
  {
    key: 'study-tables',
    order: 3,
    matcher: /study\s*(tables?|desks?)/i,
    localImage: '/images/categories/study-tables.webp',
    alt: 'Kids study table with shelves and chairs in a bright room',
    fallbackName: 'Study Table',
  },
  {
    key: 'wardrobes',
    order: 4,
    matcher: /wardrobes?|almirahs?|almary/i,
    localImage: '/images/categories/wardrobes.webp',
    alt: 'Colorful kids wardrobe in a sunlit room',
    fallbackName: 'Wardrobe',
  },
];

function getCoreConfig(name = '') {
  return CORE_CATEGORY_CONFIG.find((cfg) => cfg.matcher.test(name.trim())) || null;
}

function isBrokenKnownPath(url = '') {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.includes('/images/placeholder.jpg') || trimmed.includes('/images/placeholder.svg')) return true;
  return /\/images\/(bunk-bed|car-bed|baby-cot|almary|single-bed)-[12]\.(jpg|webp)/i.test(trimmed);
}

function buildCategoryCardData(cat) {
  const core = getCoreConfig(cat.name);
  const rawDbImage = !isBrokenKnownPath(cat.image) ? optimizeCloudinaryUrl(cat.image, 800) : '';
  const dbSrcSet = !isBrokenKnownPath(cat.image) ? getCloudinarySrcSet(cat.image, [400, 600, 800]) : undefined;
  const localImage = core?.localImage || '';
  const localSrcSet = localImage
    ? `${localImage.replace(/\.webp$/, '-600.webp')} 600w, ${localImage} 1200w`
    : undefined;

  const candidates = [];
  if (USE_LOCAL_CATEGORY_IMAGES) {
    if (localImage) candidates.push({ src: localImage, srcSet: localSrcSet });
    if (rawDbImage) candidates.push({ src: rawDbImage, srcSet: dbSrcSet });
  } else {
    if (rawDbImage) candidates.push({ src: rawDbImage, srcSet: dbSrcSet });
    if (localImage) candidates.push({ src: localImage, srcSet: localSrcSet });
  }

  return {
    name: cat.name,
    order: core ? core.order : 100,
    alt: core ? core.alt : `${cat.name} kids furniture in a bright room`,
    candidates,
  };
}

function CategoryCard({ category }) {
  const [candidateIdx, setCandidateIdx] = useState(0);
  const candidatesKey = category.candidates.map((c) => c.src).join('|');

  useEffect(() => {
    setCandidateIdx(0);
  }, [candidatesKey]);

  const activeCandidate = category.candidates[candidateIdx] || null;
  const currentSrc = activeCandidate?.src || '';

  const handleImageError = () => {
    setCandidateIdx((prev) => prev + 1);
  };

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
            sizes="(max-width: 767px) 50vw, 33vw"
            onError={handleImageError}
            className="w-full h-full object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#0EA5E9]/70 bg-[#F0F9FF]">
            <BedDouble className="w-10 h-10 md:w-12 md:h-12" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#475569]">{category.name}</span>
          </div>
        )}
      </div>

      <div className="p-[14px] md:p-[18px] flex items-center justify-between gap-2 mt-auto">
        <h3 className="font-heading font-bold text-[#1E293B] text-[1rem] md:text-[1.25rem] leading-tight">
          {category.name}
        </h3>
        <span
          className="w-8 h-8 rounded-full bg-[#F59E0B] text-[#0F172A] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
          aria-hidden="true"
        >
          <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
}

const FALLBACK_CATEGORIES = CORE_CATEGORY_CONFIG.map((cfg) => ({
  name: cfg.fallbackName,
  image: cfg.localImage,
}));

function CategoriesShowcase({ title, subtitle }) {
  const [categories, setCategories] = useState(() =>
    FALLBACK_CATEGORIES.map(buildCategoryCardData)
  );

  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
      try {
        const res = await fetch('/api/categories');
        if (!res.ok) return;
        const data = await res.json();
        if (!Array.isArray(data) || !isMounted) return;

        const activeParents = data.filter(
          (c) => c.status === 'Active' && (c.parent === 'None' || !c.parent)
        );
        if (activeParents.length === 0) return;

        const mapped = activeParents
          .map(buildCategoryCardData)
          .sort((a, b) => a.order - b.order);

        setCategories(mapped);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="section-y bg-gradient-to-b from-white to-[#F0F9FF]">
      <div className="site-container">
        <div className="text-center max-w-3xl mx-auto mb-6 md:mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1E293B] font-heading">
            {title || 'Explore by Category'}
          </h2>
          <div className="w-16 h-1 bg-[#F59E0B] rounded-full mx-auto mt-3" aria-hidden="true" />
          <p className="mt-3 text-base sm:text-lg text-[#475569]">
            {subtitle ||
              "From magical car beds to functional study desks, find the perfect piece for every corner of your child's room."}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 card-grid-gap">
          {categories.map((category) => (
            <CategoryCard key={category.name} category={category} />
          ))}

          {/* Custom Order Tile — always last */}
          <div className="flex flex-col justify-between h-full rounded-[24px] p-4 sm:p-5 md:p-6 bg-gradient-to-br from-[#0EA5E9] to-[#38BDF8] text-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <div>
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 flex items-center justify-center mb-3 md:mb-4">
                <Hammer className="w-5 h-5 md:w-6 md:h-6 text-white" aria-hidden="true" />
              </div>
              <h3 className="font-heading font-bold text-base sm:text-lg md:text-2xl leading-snug text-white">
                Have a Unique Idea?
              </h3>
              <p className="mt-1.5 md:mt-2 text-xs sm:text-sm md:text-base text-white/95 leading-relaxed">
                Send us your design and we will build it for your child&apos;s room.
              </p>
            </div>

            <div className="mt-4 md:mt-6">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-xs sm:text-sm px-3.5 py-2 md:px-5 md:py-2.5 rounded-full shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0EA5E9]"
              >
                Request Custom Build
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-7 md:mt-8 text-center">
          <Link
            to="/collection"
            className="inline-flex items-center justify-center border-2 border-[#F59E0B] text-[#D97706] hover:bg-[#F59E0B] hover:text-[#0F172A] font-bold text-sm sm:text-base px-7 py-3 rounded-full transition-all duration-300 hover:-translate-y-0.5 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
          >
            View All Products
          </Link>
        </div>
      </div>
    </section>
  );
}

export default CategoriesShowcase;
