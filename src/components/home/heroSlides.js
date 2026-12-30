export const HERO_SLIDES = [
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

export function mergeHeroSlideData(savedSlides) {
  return HERO_SLIDES.map((baseSlide) => {
    const saved = Array.isArray(savedSlides) ? savedSlides.find((s) => s.id === baseSlide.id) : null;
    if (!saved) return baseSlide;
    return {
      ...baseSlide,
      image: saved.image?.trim() ? saved.image.trim() : baseSlide.image,
      headlineBefore: saved.headlineBefore !== undefined ? saved.headlineBefore : baseSlide.headlineBefore,
      headlineHighlight: saved.headlineHighlight !== undefined ? saved.headlineHighlight : baseSlide.headlineHighlight,
      headlineAfter: saved.headlineAfter !== undefined ? saved.headlineAfter : baseSlide.headlineAfter,
      subtext: saved.subtext !== undefined ? saved.subtext : baseSlide.subtext,
      shopLabel: saved.shopLabel?.trim() ? saved.shopLabel.trim() : baseSlide.shopLabel,
    };
  });
}

export function getDesktopOverlayClass(layoutType) {
  if (layoutType === 'light-upper-left') return 'hero-overlay-light';
  if (layoutType === 'frosted-card') return '';
  return 'hero-overlay-dark';
}

export function getDesktopAlignmentClass(layoutType) {
  if (layoutType === 'light-upper-left') {
    return 'md:items-start md:justify-start md:pt-[calc(var(--header-height,73px)+28px)] lg:pt-[calc(var(--header-height,73px)+36px)]';
  }
  return 'md:items-center md:justify-start md:pt-[var(--header-height,73px)]';
}

export function getTextContainerClass(layoutType) {
  if (layoutType === 'frosted-card') {
    return 'w-full max-w-md md:max-w-[340px] md:bg-[rgba(15,23,42,0.55)] md:backdrop-blur-[8px] md:rounded-[20px] md:p-6 md:border md:border-white/15 md:shadow-xl';
  }
  if (layoutType === 'dark-left-narrow') return 'w-full max-w-md md:max-w-[34%]';
  if (layoutType === 'light-upper-left') return 'w-full max-w-md md:max-w-lg';
  return 'w-full max-w-md md:max-w-xl';
}
