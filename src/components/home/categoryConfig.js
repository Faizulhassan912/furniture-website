import { optimizeCloudinaryUrl, getCloudinarySrcSet } from '../../utils/imageOptimizer';

export const USE_LOCAL_CATEGORY_IMAGES = false;

export const CORE_CATEGORY_CONFIG = [
  { key: 'bunk-beds', order: 0, matcher: /bunk\s*beds?/i, localImage: '/images/categories/bunk-beds.webp', alt: 'Kids bunk bed in a bright room', fallbackName: 'Bunk Beds' },
  { key: 'car-beds', order: 1, matcher: /car\s*beds?/i, localImage: '/images/categories/car-beds.webp', alt: 'Kids race car bed in a bright room', fallbackName: 'Car Beds' },
  { key: 'babycots', order: 2, matcher: /baby\s*cots?|cribs?/i, localImage: '/images/categories/babycots.webp', alt: 'Convertible kids babycot with drawers in a bright room', fallbackName: 'Babycots' },
  { key: 'study-tables', order: 3, matcher: /study\s*(tables?|desks?)/i, localImage: '/images/categories/study-tables.webp', alt: 'Kids study table with shelves and chairs in a bright room', fallbackName: 'Study Table' },
  { key: 'wardrobes', order: 4, matcher: /wardrobes?|almirahs?|almary/i, localImage: '/images/categories/wardrobes.webp', alt: 'Colorful kids wardrobe in a sunlit room', fallbackName: 'Wardrobe' },
];

export const FALLBACK_CATEGORIES = CORE_CATEGORY_CONFIG.map((cfg) => ({
  name: cfg.fallbackName,
  image: cfg.localImage,
}));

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

export function buildCategoryCardData(cat) {
  const core = getCoreConfig(cat.name);
  const rawDbImage = !isBrokenKnownPath(cat.image) ? optimizeCloudinaryUrl(cat.image, 800) : '';
  const dbSrcSet = !isBrokenKnownPath(cat.image) ? getCloudinarySrcSet(cat.image, [400, 600, 800]) : undefined;
  const localImage = core?.localImage || '';
  const localSrcSet = localImage ? `${localImage.replace(/\.webp$/, '-600.webp')} 600w, ${localImage} 1200w` : undefined;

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
