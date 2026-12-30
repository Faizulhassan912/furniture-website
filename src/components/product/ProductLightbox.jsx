import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import OptimizedImage from '../ui/OptimizedImage';

function ProductLightbox({
  isOpen,
  productName,
  galleryImages,
  zoomedImage,
  onSelectImage,
  onClose,
}) {
  const currentIndex = Math.max(0, galleryImages.indexOf(zoomedImage));

  const showPrev = () => {
    if (galleryImages.length <= 1) return;
    const prevIdx = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
    onSelectImage(galleryImages[prevIdx]);
  };

  const showNext = () => {
    if (galleryImages.length <= 1) return;
    const nextIdx = (currentIndex + 1) % galleryImages.length;
    onSelectImage(galleryImages[nextIdx]);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && galleryImages.length > 1) {
        onSelectImage(
          galleryImages[(currentIndex - 1 + galleryImages.length) % galleryImages.length]
        );
      } else if (e.key === 'ArrowRight' && galleryImages.length > 1) {
        onSelectImage(galleryImages[(currentIndex + 1) % galleryImages.length]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, galleryImages, onSelectImage, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Product image gallery"
    >
      <div className="flex items-center justify-between w-full max-w-7xl mx-auto shrink-0 z-10">
        <span className="text-white/80 text-sm font-semibold px-3 py-1 rounded-full bg-white/10">
          {galleryImages.length > 0 ? `${currentIndex + 1} / ${galleryImages.length}` : ''}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="w-11 h-11 bg-white/10 hover:bg-white/25 text-white rounded-full flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close Lightbox"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div
        className="relative flex-1 w-full max-w-7xl mx-auto flex items-center justify-center min-h-0 my-3"
        onClick={(e) => e.stopPropagation()}
      >
        {galleryImages.length > 1 && (
          <button
            type="button"
            onClick={showPrev}
            aria-label="Previous image"
            className="absolute left-1 sm:left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}

        <OptimizedImage
          src={zoomedImage}
          alt={`${productName} - view ${currentIndex + 1}`}
          className="max-w-[92vw] max-h-[82vh] w-auto h-auto object-contain rounded-2xl shadow-2xl animate-modal-in"
          onClick={(e) => e.stopPropagation()}
          width={1200}
          sizes="(max-width: 1280px) 92vw, 1200px"
        />

        {galleryImages.length > 1 && (
          <button
            type="button"
            onClick={showNext}
            aria-label="Next image"
            className="absolute right-1 sm:right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>

      {galleryImages.length > 1 && (
        <div
          className="w-full max-w-4xl mx-auto shrink-0 flex items-center justify-center gap-2.5 overflow-x-auto py-2 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {galleryImages.map((img, idx) => {
            const isActive = img === zoomedImage;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectImage(img)}
                aria-label={`View image ${idx + 1}`}
                aria-current={isActive ? 'true' : undefined}
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer bg-white ${
                  isActive
                    ? 'border-[#0EA5E9] ring-2 ring-[#0EA5E9]/50 scale-105 opacity-100'
                    : 'border-white/25 opacity-60 hover:opacity-100 hover:border-white/60'
                }`}
              >
                <OptimizedImage
                  src={img}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  width={120}
                  sizes="64px"
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>,
    document.body
  );
}

export default ProductLightbox;
