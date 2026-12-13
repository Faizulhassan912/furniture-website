// Shared product badge definitions and display priority order
// (kept in sync with api/_constants/productBadges.js).

export const MAX_PRODUCT_BADGES = 3;
export const CARD_BADGE_LIMIT = 2;

export const PRODUCT_BADGES = [
  {
    value: 'new-arrival',
    label: 'New Arrival',
    helper: 'Appears in the New Arrivals home section',
    chipClass: 'bg-[#0EA5E9] text-white',
    ringClass: 'border-[#0EA5E9] bg-[#0EA5E9]/10 text-[#0284C7]',
  },
  {
    value: 'best-seller',
    label: 'Best Seller',
    helper: 'Appears in the Best Sellers home section',
    chipClass: 'bg-[#F59E0B] text-[#1E293B]',
    ringClass: 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#B45309]',
  },
  {
    value: 'featured',
    label: 'Featured',
    helper: 'Appears in Featured Designs on the home page',
    chipClass: 'bg-[#1E293B] text-white',
    ringClass: 'border-[#1E293B] bg-[#1E293B] text-white',
  },
];

export const PRODUCT_BADGE_MAP = PRODUCT_BADGES.reduce((acc, badge) => {
  acc[badge.value] = badge;
  return acc;
}, {});

export const PRODUCT_BADGE_VALUES = PRODUCT_BADGES.map((b) => b.value);

export const BADGE_PRIORITY = PRODUCT_BADGES.reduce((acc, badge, index) => {
  acc[badge.value] = index;
  return acc;
}, {});

export function isValidProductBadge(value) {
  return typeof value === 'string' && PRODUCT_BADGE_VALUES.includes(value);
}

/**
 * Resolve product badges from `product.badges` first, falling back to legacy
 * `product.featured === true`, ordered by display priority.
 */
export function resolveProductBadges(product) {
  if (!product) return [];

  const seen = new Set();
  const resolved = [];

  if (Array.isArray(product.badges)) {
    for (const val of product.badges) {
      if (isValidProductBadge(val) && !seen.has(val)) {
        seen.add(val);
        resolved.push(val);
      }
    }
  }

  // Legacy featured fallback when `featured: true` is set without `'featured'` in `badges`
  if (product.featured === true && !seen.has('featured') && resolved.length < MAX_PRODUCT_BADGES) {
    seen.add('featured');
    resolved.push('featured');
  }

  return resolved
    .sort((a, b) => BADGE_PRIORITY[a] - BADGE_PRIORITY[b])
    .slice(0, MAX_PRODUCT_BADGES);
}

export function sortProductBadges(badges) {
  if (!Array.isArray(badges)) return [];
  const seen = new Set();
  return badges
    .filter((b) => {
      if (!isValidProductBadge(b) || seen.has(b)) return false;
      seen.add(b);
      return true;
    })
    .sort((a, b) => BADGE_PRIORITY[a] - BADGE_PRIORITY[b])
    .slice(0, MAX_PRODUCT_BADGES);
}
