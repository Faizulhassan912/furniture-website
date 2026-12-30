import { UploadCloud, Loader2, RotateCcw } from 'lucide-react';

export const DEFAULT_HERO_SLIDES_ADMIN = [
  { id: 'bunk-beds', label: 'Slide 1 — Bunk Beds', image: '/images/hero/hero-1-bunk-bed.webp', headlineBefore: 'Racing Bunk Beds for ', headlineHighlight: 'Little Champions', headlineAfter: '', subtext: 'Safe, sturdy bunk beds made to order in Lahore.', shopLabel: 'Shop Bunk Beds' },
  { id: 'car-beds', label: 'Slide 2 — Car Beds', image: '/images/hero/hero-2-car-bed.webp', headlineBefore: 'Race Into ', headlineHighlight: 'Dreamland', headlineAfter: '', subtext: 'Fun car beds that make bedtime exciting.', shopLabel: 'Shop Car Beds' },
  { id: 'wardrobes', label: 'Slide 3 — Wardrobes', image: '/images/hero/hero-3-wardrobe.webp', headlineBefore: 'Fun Wardrobes ', headlineHighlight: 'Kids Love', headlineAfter: ' to Open', subtext: 'Playful designs with plenty of space for clothes and toys.', shopLabel: 'Shop Wardrobes' },
  { id: 'study-tables', label: 'Slide 4 — Study Tables', image: '/images/hero/hero-4-study-table.webp', headlineBefore: 'Study Spaces ', headlineHighlight: 'Kids Love', headlineAfter: '', subtext: 'Desks with storage that keep rooms tidy.', shopLabel: 'Shop Study Tables' },
  { id: 'babycots', label: 'Slide 5 — Babycots', image: '/images/hero/hero-5-babycot.webp', headlineBefore: 'Gentle Babycots for ', headlineHighlight: 'Sweet Sleep', headlineAfter: '', subtext: 'Non-toxic paint and rounded edges for peaceful nights.', shopLabel: 'Shop Babycots' },
];

export function mergeHeroSlides(savedSlides) {
  return DEFAULT_HERO_SLIDES_ADMIN.map((def) => {
    const match = Array.isArray(savedSlides) ? savedSlides.find((s) => s.id === def.id) : null;
    return match ? { ...def, ...match, label: def.label } : { ...def };
  });
}

function HeroSlidesEditor({ homeData, setHomeData, uploadingSlideId, setUploadingSlideId, uploadImage }) {
  const updateSlide = (slideId, patch) => {
    setHomeData((prev) => ({
      ...prev,
      heroSlides: (prev.heroSlides || DEFAULT_HERO_SLIDES_ADMIN).map((s) =>
        s.id === slideId ? { ...s, ...patch } : s
      ),
    }));
  };

  const slides = homeData.heroSlides || DEFAULT_HERO_SLIDES_ADMIN;

  return (
    <>
      <p className="text-xs text-text-light mb-4">
        Upload new banner images (16:9 recommended, WebP/JPG/PNG) and edit slide text. Click &quot;Save Changes&quot; at top right after editing.
      </p>
      <div className="space-y-4">
        {slides.map((slide) => {
          const defaultSlide = DEFAULT_HERO_SLIDES_ADMIN.find((d) => d.id === slide.id);
          const isUploading = uploadingSlideId === slide.id;
          return (
            <div key={slide.id} className="bg-bg-card p-4 rounded-xl border border-border space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-bold text-sm text-text">{slide.label || slide.id}</h4>
                {defaultSlide && slide.image !== defaultSlide.image && (
                  <button
                    type="button"
                    onClick={() => updateSlide(slide.id, { image: defaultSlide.image })}
                    className="text-xs font-semibold text-slate-600 hover:text-primary flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw size={13} /> Reset default image
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-start">
                <div className="w-full sm:w-44 aspect-video rounded-lg overflow-hidden bg-bg-alt border border-border shrink-0">
                  <img src={slide.image || defaultSlide?.image} alt={slide.label || slide.id} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 w-full space-y-2">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-xs font-bold cursor-pointer transition-colors">
                    {isUploading ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />}
                    <span>{isUploading ? 'Uploading...' : 'Upload New Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={isUploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingSlideId(slide.id);
                        try {
                          const url = await uploadImage(file);
                          if (url) updateSlide(slide.id, { image: url });
                        } finally {
                          setUploadingSlideId(null);
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Headline (before highlight)"
                    value={slide.headlineBefore || ''}
                    onChange={(e) => updateSlide(slide.id, { headlineBefore: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg bg-bg-alt border border-border text-xs font-medium outline-none focus:border-primary"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Highlighted word (sky blue)"
                      value={slide.headlineHighlight || ''}
                      onChange={(e) => updateSlide(slide.id, { headlineHighlight: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg bg-bg-alt border border-border text-xs font-medium outline-none focus:border-primary"
                    />
                    <input
                      type="text"
                      placeholder="Button Label"
                      value={slide.shopLabel || ''}
                      onChange={(e) => updateSlide(slide.id, { shopLabel: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg bg-bg-alt border border-border text-xs font-medium outline-none focus:border-primary"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Subtext"
                    value={slide.subtext || ''}
                    onChange={(e) => updateSlide(slide.id, { subtext: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg bg-bg-alt border border-border text-xs outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default HeroSlidesEditor;
