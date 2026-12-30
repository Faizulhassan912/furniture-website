import { ZoomIn } from 'lucide-react';
import OptimizedImage from '../ui/OptimizedImage';

function ProductGallery({
  productName,
  galleryImages,
  selectedImage,
  onSelectImage,
  onOpenLightbox,
}) {
  const mainSrc =
    selectedImage === '/images/placeholder.jpg' || !selectedImage
      ? '/images/placeholder.svg'
      : selectedImage;

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => onOpenLightbox(selectedImage)}
        className="w-[calc(100%+var(--container-gutter)*2)] -mx-[var(--container-gutter)] rounded-none border-x-0 aspect-square sm:w-full sm:mx-0 sm:rounded-3xl sm:border-x sm:aspect-[4/3] bg-[#F8FAFC] flex items-center justify-center overflow-hidden shadow-sm border border-[#E0F2FE] relative group cursor-pointer"
        aria-label="View full size image"
      >
        <OptimizedImage
          src={mainSrc}
          alt={productName}
          className="w-full h-full object-contain cursor-pointer"
          width={1200}
          height={900}
          sizes="(max-width: 1023px) 100vw, 54vw"
          loading="eager"
        />
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
          <div className="bg-white/90 text-primary p-4 rounded-full transform scale-50 group-hover:scale-100 transition-transform duration-300 shadow-xl">
            <ZoomIn className="w-8 h-8" />
          </div>
        </div>
      </button>

      {galleryImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {galleryImages.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectImage(img)}
              className={`bg-bg-alt rounded-2xl aspect-square flex items-center justify-center shadow-sm cursor-pointer border-2 transition-all duration-300 overflow-hidden ${
                selectedImage === img
                  ? 'border-primary shadow-md'
                  : 'border-transparent hover:border-primary/50'
              }`}
            >
              <OptimizedImage
                src={img}
                alt={`Gallery thumbnail ${idx + 1}`}
                className={`w-full h-full object-cover transition-opacity duration-300 ${
                  selectedImage === img ? 'opacity-100' : 'opacity-60 hover:opacity-100'
                }`}
                width={150}
                height={150}
                sizes="(max-width: 1023px) 25vw, 120px"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductGallery;
