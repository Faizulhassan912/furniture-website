import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingBag, MessageCircle } from 'lucide-react';
import OptimizedImage from '../ui/OptimizedImage';

const HERO_SLIDES = [
  {
    id: 'bunk-beds',
    image: '/images/hero/hero-1-bunk-bed.webp',
    alt: 'Turbo Racing themed blue and white kids bunk bed with side storage stairs in a bright bedroom',
    mobileObjectPos: 'object-[62%_center]',
    desktopObjectPos: 'md:object-[center_50%]',
    layoutType: 'dark-left',
    headlineBefore: 'Racing Bunk Beds for ',
    headlineHighlight: 'Little Champions',
    headlineAfter: '',
    subtext: 'Safe, sturdy bunk beds made to order in Lahore.',
    shopLabel: 'Shop Bunk Beds',
    categoryMatcher: /bunk\s*bed/i,
  },
  {
    id: 'car-beds',
    image: '/images/hero/hero-2-car-bed.webp',
    alt: 'Glossy red and blue kids race car bed with sporty wheels next to a bright white wall',
    mobileObjectPos: 'object-[62%_center]',
    desktopObjectPos: 'md:object-[center_70%]',
    layoutType: 'light-upper-left',
    headlineBefore: 'Race Into ',
    headlineHighlight: 'Dreamland',
    headlineAfter: '',
    subtext: 'Fun car beds that make bedtime exciting.',
    shopLabel: 'Shop Car Beds',
    categoryMatcher: /car\s*bed/i,
  },
  {
    id: 'wardrobes',
    image: '/images/hero/hero-3-wardrobe.webp',
    alt: 'Cheerful penguin-themed white and yellow kids wardrobe with double doors and drawers',
    mobileObjectPos: 'object-[55%_center]',
    desktopObjectPos: 'md:object-[center_50%]',
    layoutType: 'dark-left-narrow',
    headlineBefore: 'Fun Wardrobes ',
    headlineHighlight: 'Kids Love',
    headlineAfter: ' to Open',
    subtext: 'Playful designs with plenty of space for clothes and toys.',
    shopLabel: 'Shop Wardrobes',
    categoryMatcher: /wardrobe|almary|door/i,
  },
  {
    id: 'study-tables',
    image: '/images/hero/hero-4-study-table.webp',
    alt: 'Colorful kids study nook desk with overhead shelves, drawers, and red and blue chairs',
    mobileObjectPos: 'object-[50%_center]',
    desktopObjectPos: 'md:object-[center_50%]',
    layoutType: 'frosted-card',
    headlineBefore: 'Study Spaces ',
    headlineHighlight: 'Kids Love',
    headlineAfter: '',
    subtext: 'Desks with storage that keep rooms tidy.',
    shopLabel: 'Shop Study Tables',
    categoryMatcher: /study|table|desk|chair/i,
  },
  {
    id: 'babycots',
    image: '/images/hero/hero-5-babycot.webp',
    alt: 'Bright blue and white wooden babycot with protective railings, storage drawers, and side shelves',
    mobileObjectPos: 'object-[50%_center]',
    desktopObjectPos: 'md:object-[center_60%]',
    layoutType: 'frosted-card',
    headlineBefore: 'Gentle Babycots for ',
    headlineHighlight: 'Sweet Sleep',
    headlineAfter: '',
    subtext: 'Non-toxic paint and rounded edges for peaceful nights.',
    shopLabel: 'Shop Babycots',
    categoryMatcher: /baby\s*cot|crib|cabin/i,
  },
];

const AUTOPLAY_INTERVAL_MS = 5000;
const FADE_DURATION_MS = 700;
const SWIPE_THRESHOLD_PX = 45;

function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  const [categoryLinks, setCategoryLinks] = useState({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const touchStartRef = useRef({ x: 0, y: 0 });
  const transitionTimeoutRef = useRef(null);

  // Resolve exact category names from /api/categories for /collection?category=... links
  useEffect(() => {
    let isMounted = true;
    const fetchCategoryLinks = async () => {
      try {
        const res = await fetch('/api/categories');
        if (!res.ok) return;
        const categories = await res.json();
        if (!Array.isArray(categories) || !isMounted) return;

        const active = categories.filter((c) => c.status === 'Active');
        const parentsFirst = [
          ...active.filter((c) => c.parent === 'None' || !c.parent),
          ...active.filter((c) => c.parent && c.parent !== 'None'),
        ];

        const resolved = {};
        for (const slide of HERO_SLIDES) {
          const match = parentsFirst.find((c) => slide.categoryMatcher.test(c.name || ''));
          if (match?.name) {
            resolved[slide.id] = `/collection?category=${encodeURIComponent(match.name)}`;
          }
        }
        setCategoryLinks(resolved);
      } catch {
        // Fallback links point to /collection
      }
    };

    fetchCategoryLinks();
    return () => {
      isMounted = false;
    };
  }, []);

  // Listen for OS prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, []);

  const goToSlide = useCallback((targetIndex) => {
    setCurrentSlide((prev) => {
      const normalized = (targetIndex + HERO_SLIDES.length) % HERO_SLIDES.length;
      if (normalized === prev) return prev;

      setPrevSlide(prev);
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
      transitionTimeoutRef.current = setTimeout(() => {
        setPrevSlide(null);
      }, FADE_DURATION_MS + 50);

      return normalized;
    });
  }, []);

  const nextSlide = useCallback(() => {
    goToSlide(currentSlide + 1);
  }, [currentSlide, goToSlide]);

  const previousSlide = useCallback(() => {
    goToSlide(currentSlide - 1);
  }, [currentSlide, goToSlide]);

  // Autoplay every 5 seconds unless hovered or reduced motion is enabled
  useEffect(() => {
    if (isHovered || prefersReducedMotion) return;

    const timer = setInterval(() => {
      goToSlide(currentSlide + 1);
    }, AUTOPLAY_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [currentSlide, isHovered, prefersReducedMotion, goToSlide]);

  // Mobile touch swipe handlers
  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;

    if (Math.abs(deltaX) > SWIPE_THRESHOLD_PX && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        nextSlide();
      } else {
        previousSlide();
      }
    }
  };

  const getDesktopOverlayClass = (layoutType) => {
    if (layoutType === 'light-upper-left') return 'hero-overlay-light';
    if (layoutType === 'frosted-card') return '';
    return 'hero-overlay-dark';
  };

  const getDesktopAlignmentClass = (layoutType) => {
    if (layoutType === 'light-upper-left') {
      return 'md:items-start md:justify-start md:pt-[calc(var(--header-height,73px)+28px)] lg:pt-[calc(var(--header-height,73px)+36px)]';
    }
    return 'md:items-center md:justify-start md:pt-[var(--header-height,73px)]';
  };

  const getTextContainerClass = (layoutType) => {
    if (layoutType === 'frosted-card') {
      return 'w-full max-w-md md:max-w-[340px] md:bg-[rgba(15,23,42,0.55)] md:backdrop-blur-[8px] md:rounded-[20px] md:p-6 md:border md:border-white/15 md:shadow-xl';
    }
    if (layoutType === 'dark-left-narrow') {
      return 'w-full max-w-md md:max-w-[34%]';
    }
    if (layoutType === 'light-upper-left') {
      return 'w-full max-w-md md:max-w-lg';
    }
    return 'w-full max-w-md md:max-w-xl';
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Kids Furniture"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative z-0 w-full overflow-hidden bg-[#F0F9FF] md:bg-[#0F172A] select-none md:h-[min(56.25vw,100svh)] md:min-h-[520px] md:max-h-[900px]"
    >
      {/* CSS Grid stack so all slides overlap cleanly in both mobile stacked mode and desktop full-bleed mode */}
      <div className="grid w-full md:h-full">
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === currentSlide;
          const isExiting = index === prevSlide && prevSlide !== currentSlide;
          const shouldAnimateZoom = (isActive || isExiting) && !prefersReducedMotion;
          const isLightDesktop = slide.layoutType === 'light-upper-left';
          const isFrosted = slide.layoutType === 'frosted-card';
          const HeadingTag = isActive ? 'h1' : 'h2';
          const shopHref = categoryLinks[slide.id] || '/collection';

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`col-start-1 row-start-1 relative w-full flex flex-col md:block md:h-full transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${
                isActive
                  ? 'opacity-100 z-10 pointer-events-auto'
                  : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {/* Mobile: 75vw + header height so area below navbar is a full 4:3 frame; Desktop: full-bleed */}
              <div className="relative w-full h-[calc(75vw+var(--header-height,56px))] shrink-0 overflow-hidden md:absolute md:inset-0 md:h-full">
                <OptimizedImage
                  src={slide.image}
                  srcSet={`${slide.image.replace(/\.webp$/, '-768.webp')} 768w, ${slide.image.replace(/\.webp$/, '-1280.webp')} 1280w, ${slide.image} 1672w`}
                  alt={slide.alt}
                  width={1672}
                  height={941}
                  sizes="100vw"
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'low'}
                  className={`w-full h-full object-cover ${slide.mobileObjectPos} ${slide.desktopObjectPos} ${
                    shouldAnimateZoom ? 'hero-ken-burns' : ''
                  }`}
                />
              </div>

              {/* Desktop-only directional gradient overlay */}
              {slide.layoutType !== 'frosted-card' && (
                <div
                  className={`hidden md:block md:absolute md:inset-0 md:z-[1] pointer-events-none ${getDesktopOverlayClass(
                    slide.layoutType
                  )}`}
                  aria-hidden="true"
                />
              )}

              {/* Content Layer: #F0F9FF panel on mobile, aligned to .site-container left edge on desktop */}
              <div
                className={`relative z-10 flex-1 bg-[#F0F9FF] site-container pt-5 pb-10 flex items-center justify-center md:flex-none md:bg-transparent md:h-full md:py-0 ${getDesktopAlignmentClass(
                  slide.layoutType
                )}`}
              >
                <div
                  key={isActive ? `${slide.id}-active` : `${slide.id}-idle`}
                  className={`text-center md:text-left flex flex-col items-center md:items-start ${getTextContainerClass(
                    slide.layoutType
                  )} ${isActive && !prefersReducedMotion ? 'hero-text-enter' : ''}`}
                >
                  {/* Headline */}
                  <HeadingTag
                    className={`font-heading font-extrabold leading-[1.08] tracking-tight ${
                      isFrosted
                        ? 'text-[clamp(1.5rem,5.4vw,2rem)] md:text-[clamp(2rem,2.5vw,2.35rem)]'
                        : 'text-[clamp(1.6rem,5.6vw,2.15rem)] md:text-[clamp(2rem,4vw,3.6rem)]'
                    } ${
                      isLightDesktop
                        ? 'text-[#0F172A] md:text-[#0F172A]'
                        : 'text-[#0F172A] md:text-white md:drop-shadow-sm'
                    }`}
                  >
                    {slide.headlineBefore}
                    <span
                      className={
                        isLightDesktop
                          ? 'text-[#D97706] md:text-[#D97706]'
                          : 'text-[#D97706] md:text-[#F59E0B]'
                      }
                    >
                      {slide.headlineHighlight}
                    </span>
                    {slide.headlineAfter}
                  </HeadingTag>

                  {/* Subtext */}
                  <p
                    className={`mt-1.5 sm:mt-2.5 leading-snug ${
                      isFrosted
                        ? 'text-xs sm:text-sm md:text-sm'
                        : 'text-xs sm:text-sm md:text-base lg:text-lg'
                    } ${
                      isLightDesktop
                        ? 'text-[#475569] md:text-slate-700'
                        : 'text-[#475569] md:text-slate-100/95'
                    }`}
                  >
                    {slide.subtext}
                  </p>

                  {/* Buttons */}
                  <div
                    className={`mt-3.5 sm:mt-5 flex flex-row flex-wrap items-center justify-center md:justify-start ${
                      isFrosted ? 'gap-2.5' : 'gap-2.5 sm:gap-3.5'
                    }`}
                  >
                    <Link
                      to={shopHref}
                      tabIndex={isActive ? 0 : -1}
                      className={`inline-flex items-center justify-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold rounded-full shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer ${
                        isFrosted
                          ? 'text-xs sm:text-sm px-4 py-2 sm:px-5 sm:py-2.5'
                          : 'text-xs sm:text-sm md:text-base px-4 py-2 sm:px-6 sm:py-3 md:px-7 md:py-3.5'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      {slide.shopLabel}
                    </Link>

                    <Link
                      to="/contact"
                      tabIndex={isActive ? 0 : -1}
                      className={`inline-flex items-center justify-center gap-1.5 border-2 font-bold rounded-full backdrop-blur-sm shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer ${
                        isFrosted
                          ? 'text-xs sm:text-sm px-4 py-2 sm:px-5 sm:py-2.5'
                          : 'text-xs sm:text-sm md:text-base px-4 py-2 sm:px-6 sm:py-3 md:px-7 md:py-3.5'
                      } ${
                        isLightDesktop
                          ? 'border-[#0F172A] text-[#0F172A] bg-white/70 hover:bg-[#0F172A] hover:text-white md:border-[#0F172A] md:text-[#0F172A] md:bg-white/40 md:hover:bg-[#0F172A] md:hover:text-white'
                          : 'border-[#0F172A] text-[#0F172A] bg-white/70 hover:bg-[#0F172A] hover:text-white md:border-white md:text-white md:bg-white/10 md:hover:bg-white md:hover:text-[#0F172A]'
                      }`}
                    >
                      <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      Custom Order
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Left / Right Arrow Buttons (hidden on mobile; bottom-aligned below 1536px to stay clear of left-aligned text) */}
      <button
        type="button"
        onClick={previousSlide}
        aria-label="Previous slide"
        className="hidden md:flex items-center justify-center absolute left-4 bottom-4 2xl:left-6 2xl:top-1/2 2xl:bottom-auto 2xl:-translate-y-1/2 z-20 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-slate-900/45 hover:bg-slate-900/75 text-white border border-white/20 backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5 lg:w-6 lg:h-6" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="hidden md:flex items-center justify-center absolute right-4 bottom-4 2xl:right-6 2xl:top-1/2 2xl:bottom-auto 2xl:-translate-y-1/2 z-20 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-slate-900/45 hover:bg-slate-900/75 text-white border border-white/20 backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer"
      >
        <ChevronRight className="w-5 h-5 lg:w-6 lg:h-6" />
      </button>

      {/* Bottom Center Dot Indicators */}
      <div
        className="absolute bottom-3.5 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5"
        role="tablist"
        aria-label="Hero slide navigation"
      >
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Go to slide ${index + 1}: ${slide.shopLabel}`}
              onClick={() => goToSlide(index)}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                isActive
                  ? 'w-8 bg-[#F59E0B] shadow-sm'
                  : 'w-2.5 bg-slate-300 hover:bg-slate-400 md:bg-white/60 md:hover:bg-white/95'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}

export default HeroSection;
