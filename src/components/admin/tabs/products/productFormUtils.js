import {
  MAX_PRODUCT_BADGES,
  sortProductBadges,
} from '../../../../constants/productBadges';

export const ADMIN_PAGE_SIZE = 20;

export const EMPTY_FORM = {
  name: '',
  slug: '',
  parentCategory: 'Beds',
  subCategory: '',
  description: '',
  image: '',
  files: [],
  material: '',
  ageGroup: '',
  price: '',
  featured: false,
  badges: [],
  finish: '',
  length: '',
  width: '',
  height: '',
};

export function toggleBadgeList(current, badgeValue) {
  if (current.includes(badgeValue)) return current.filter((b) => b !== badgeValue);
  if (current.length >= MAX_PRODUCT_BADGES) return current;
  return sortProductBadges([...current, badgeValue]);
}

export function buildProductFormData(formData) {
  const submitData = new FormData();
  const badges = sortProductBadges(formData.badges || []);
  const genSlug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
  const fields = {
    name: formData.name,
    slug: formData.slug || genSlug,
    category: formData.subCategory || formData.parentCategory,
    description: formData.description,
    material: formData.material || '',
    ageGroup: formData.ageGroup || '',
    price: formData.price || 0,
    stock: 0,
    badges: JSON.stringify(badges),
    featured: badges.includes('featured'),
    finish: formData.finish || '',
    length: formData.length || '',
    width: formData.width || '',
    height: formData.height || '',
  };
  Object.entries(fields).forEach(([k, v]) => submitData.append(k, v));
  (formData.files || []).forEach((f) => submitData.append('images', f));
  return submitData;
}
