import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import OptimizedImage from '../ui/OptimizedImage';
import {
  HERO_SLIDES,
  mergeHeroSlideData,
  getDesktopOverlayClass,
  getDesktopAlignmentClass,
  getTextContainerClass,
} from './heroSlides';

const AUTOPLAY_INTERVAL_MS = 5000;
const FADE_DURATION_MS = 700;
const SWIPE_THRESHOLD_PX = 45;

function HeroSection({ data }) {
  const slides = mergeHeroSlideData(data?.heroSlides);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState(null);
  const [isHovered, setIsHovered] = useState(false);
  const [categoryLinks, setCategoryLinks] = useState({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const touchStartRef = useRef({ x: 0, y: 0 });
  const transitionTimeoutRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/categories')
      .then((res) => (res.ok ? res.json() : null))
      .then((categories) => {
        if (!Array.isArray(categories) || !isMounted) return;
        const active = categories.filter((c) => c.status === 'Active');
        const parentsFirst = [
          ...active.filter((c) => c.parent === 'None' || !c.parent),
          ...active.filter((c) => c.parent && c.parent !== 'None'),
        ];
        const resolved = {};
        for (const slide of HERO_SLIDES) {
          const match = parentsFirst.find((c) => slide.categoryMatcher.test(c.name || ''));
          if (match?.name) resolved[slide.id] = `/collection?category=${encodeURIComponent(match.name)}`;
        }
        setCategoryLinks(resolved);
      })
      .catch(() => {});
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => () => { if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current); }, []);

  const goToSlide = useCallback((targetIndex) => {
    setCurrentSlide((prev) => {
      const next = (targetIndex + HERO_SLIDES.length) % HERO_SLIDES.length;
      if (next === prev) return prev;
      setPrevSlide(prev);
      if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current);
      transitionTimeoutRef.current = setTimeout(() => setPrevSlide(null), FADE_DURATION_MS + 50);
      return next;
    });
  }, []);

  const nextSlide = useCallback(() => goToSlide(currentSlide + 1), [currentSlide, goToSlide]);
  const previousSlide = useCallback(() => goToSlide(currentSlide - 1), [currentSlide, goToSlide]);

  useEffect(() => {
    if (isHovered || prefersReducedMotion) return;
    const timer = setInterval(() => goToSlide(currentSlide + 1), AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [currentSlide, isHovered, prefersReducedMotion, goToSlide]);

  const handleTouchStart = (e) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };
  const handleTouchEnd = (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    if (Math.abs(dx) > SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) nextSlide();
      else previousSlide();
    }
  };

  return (
    <section
      aria-roledescription="carousel" aria-label="Featured Kids Furniture"
      onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}
      className="relative z-0 w-full overflow-hidden bg-[#F0F9FF] select-none md:h-[min(56.25vw,100svh)] md:min-h-[520px] md:max-h-[900px]"
    >
      <div className="grid w-full md:h-full">
        {slides.map((slide, index) => {
          const isActive = index === currentSlide;
          const isExiting = index === prevSlide && prevSlide !== currentSlide;
          const shouldZoom = (isActive || isExiting) && !prefersReducedMotion;
          const isLightDesktop = slide.layoutType === 'light-upper-left';
          const isFrosted = slide.layoutType === 'frosted-card';
          const HeadingTag = isActive ? 'h1' : 'h2';
          const shopHref = categoryLinks[slide.id] || '/collection';

          return (
            <div
              key={slide.id} aria-hidden={!isActive}
              className={`col-start-1 row-start-1 relative w-full flex flex-col md:block md:h-full transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${
                isActive ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <div className="relative w-full h-[calc(82vw+var(--header-height,56px))] shrink-0 overflow-hidden md:absolute md:inset-0 md:h-full">
                <OptimizedImage
                  src={slide.image}
                  srcSet={`${slide.image.replace(/\.webp$/, '-768.webp')} 768w, ${slide.image.replace(/\.webp$/, '-1280.webp')} 1280w, ${slide.image} 1672w`}
                  alt={slide.alt} width={1672} height={941} sizes="100vw"
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'low'}
                  className={`w-full h-full object-cover ${slide.mobileObjectPos} ${slide.desktopObjectPos} ${shouldZoom ? 'hero-ken-burns' : ''}`}
                />
                <div className="md:hidden absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#F0F9FF] to-transparent pointer-events-none" aria-hidden="true" />
              </div>

              {slide.layoutType !== 'frosted-card' && (
                <div className={`hidden md:block md:absolute md:inset-0 md:z-[1] pointer-events-none ${getDesktopOverlayClass(slide.layoutType)}`} aria-hidden="true" />
              )}

              <div className={`relative z-10 flex-1 bg-[#F0F9FF] site-container pt-3 pb-9 flex items-center justify-center md:flex-none md:bg-transparent md:h-full md:py-0 ${getDesktopAlignmentClass(slide.layoutType)}`}>
                <div
                  key={isActive ? `${slide.id}-active` : `${slide.id}-idle`}
                  className={`text-center md:text-left flex flex-col items-center md:items-start ${getTextContainerClass(slide.layoutType)} ${isActive && !prefersReducedMotion ? 'hero-text-enter' : ''}`}
                >
                  <HeadingTag
                    className={`font-heading font-extrabold leading-[1.08] tracking-tight ${
                      isFrosted ? 'text-[clamp(1.5rem,5.4vw,2rem)] md:text-[clamp(2rem,2.5vw,2.35rem)]' : 'text-[clamp(1.6rem,5.6vw,2.15rem)] md:text-[clamp(2rem,4vw,3.6rem)]'
                    } ${isLightDesktop ? 'text-[#0F172A] md:text-[#0F172A]' : 'text-[#0F172A] md:text-white md:drop-shadow-sm'}`}
                  >
                    {slide.headlineBefore}
                    <span className={isLightDesktop ? 'text-[#D97706] md:text-[#D97706]' : 'text-[#D97706] md:text-[#F59E0B]'}>
                      {slide.headlineHighlight}
                    </span>
                    {slide.headlineAfter}
                  </HeadingTag>

                  <p className={`mt-1.5 sm:mt-2.5 leading-snug ${isFrosted ? 'text-xs sm:text-sm md:text-sm' : 'text-xs sm:text-sm md:text-base lg:text-lg'} ${isLightDesktop ? 'text-[#475569] md:text-slate-700' : 'text-[#475569] md:text-slate-100/95'}`}>
                    {slide.subtext}
                  </p>

                  <div className={`mt-3.5 sm:mt-5 flex flex-row flex-wrap items-center justify-center md:justify-start ${isFrosted ? 'gap-2.5' : 'gap-2.5 sm:gap-3.5'}`}>
                    <Link
                      to={shopHref} tabIndex={isActive ? 0 : -1}
                      className={`inline-flex items-center justify-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold rounded-full shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer ${
                        isFrosted ? 'text-xs sm:text-sm px-4 py-2 sm:px-5 sm:py-2.5' : 'text-xs sm:text-sm md:text-base px-4 py-2 sm:px-6 sm:py-3 md:px-7 md:py-3.5'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      {slide.shopLabel}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button type="button" onClick={previousSlide} aria-label="Previous slide" className="hidden md:flex items-center justify-center absolute left-4 bottom-4 2xl:left-6 2xl:top-1/2 2xl:bottom-auto 2xl:-translate-y-1/2 z-20 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-slate-900/45 hover:bg-slate-900/75 text-white border border-white/20 backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
        <ChevronLeft className="w-5 h-5 lg:w-6 lg:h-6" />
      </button>
      <button type="button" onClick={nextSlide} aria-label="Next slide" className="hidden md:flex items-center justify-center absolute right-4 bottom-4 2xl:right-6 2xl:top-1/2 2xl:bottom-auto 2xl:-translate-y-1/2 z-20 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-slate-900/45 hover:bg-slate-900/75 text-white border border-white/20 backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
        <ChevronRight className="w-5 h-5 lg:w-6 lg:h-6" />
      </button>

      <div className="absolute bottom-3.5 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5" role="tablist" aria-label="Hero slide navigation">
        {slides.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <button
              key={slide.id} type="button" role="tab" aria-selected={isActive}
              aria-label={`Go to slide ${index + 1}: ${slide.shopLabel}`}
              onClick={() => goToSlide(index)}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                isActive ? 'w-8 bg-[#F59E0B] shadow-sm' : 'w-2.5 bg-slate-300 hover:bg-slate-400 md:bg-white/60 md:hover:bg-white/95'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}

export default HeroSection;
