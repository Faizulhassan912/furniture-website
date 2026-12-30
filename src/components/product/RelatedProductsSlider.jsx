import { useRef } from 'react';
import ProductCard from '../ui/ProductCard';

function RelatedProductsSlider({ relatedList, onAddToCart }) {
  const sliderRef = useRef(null);

  if (!relatedList || relatedList.length === 0) return null;

  const scrollSlider = (direction) => {
    if (!sliderRef.current) return;
    const scrollAmount = sliderRef.current.clientWidth * 0.8;
    sliderRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <div className="mt-10 pt-8 md:mt-12 md:pt-10 border-t border-border">
      <h2 className="text-2xl md:text-3xl font-bold text-text font-heading mb-5 md:mb-6">
        You May Also Like
      </h2>

      <div className="relative group/slider">
        <button
          type="button"
          onClick={() => scrollSlider('left')}
          className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-bg-card border-2 border-border shadow-lg items-center justify-center text-text hover:text-primary hover:border-primary transition-all duration-300 opacity-0 group-hover/slider:opacity-100 cursor-pointer"
          aria-label="Scroll left"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => scrollSlider('right')}
          className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-bg-card border-2 border-border shadow-lg items-center justify-center text-text hover:text-primary hover:border-primary transition-all duration-300 opacity-0 group-hover/slider:opacity-100 cursor-pointer"
          aria-label="Scroll right"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <div
          ref={sliderRef}
          className="flex overflow-x-auto card-grid-gap pb-4 pt-2 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden -mx-[var(--container-gutter)] px-[var(--container-gutter)] md:mx-0 md:px-0 scroll-smooth items-stretch"
        >
          {relatedList.map((related) => (
            <ProductCard
              key={related._id || related.id}
              product={related}
              onAddToCart={onAddToCart}
              className="flex-none w-[72vw] max-w-[270px] sm:w-[calc((100%-20px)/2.5)] sm:max-w-none md:w-[calc((100%-32px)/3)] xl:w-[calc((100%-48px)/4)] snap-start"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default RelatedProductsSlider;
