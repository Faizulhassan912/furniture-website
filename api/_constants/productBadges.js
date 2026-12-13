// Canonical product badge allowlist (kept in sync with src/constants/productBadges.js).
// Kept inside api/ so serverless bundling on Vercel never misses files outside api/.

export const MAX_PRODUCT_BADGES = 3;

export const PRODUCT_BADGES = [
  { value: 'new-arrival', label: 'New Arrival' },
  { value: 'best-seller', label: 'Best Seller' },
  { value: 'featured', label: 'Featured' },
];

export const PRODUCT_BADGE_VALUES = PRODUCT_BADGES.map((b) => b.value);

export const BADGE_PRIORITY = PRODUCT_BADGES.reduce((acc, badge, index) => {
  acc[badge.value] = index;
  return acc;
}, {});

export function normalizeBadgeList(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const valid = [];
  for (const item of list) {
    if (
      typeof item === 'string' &&
      PRODUCT_BADGE_VALUES.includes(item) &&
      !seen.has(item)
    ) {
      seen.add(item);
      valid.push(item);
    }
  }
  return valid
    .sort((a, b) => BADGE_PRIORITY[a] - BADGE_PRIORITY[b])
    .slice(0, MAX_PRODUCT_BADGES);
}
