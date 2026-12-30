import {
  PRODUCT_BADGE_VALUES,
  MAX_PRODUCT_BADGES,
  normalizeBadgeList,
} from '../_constants/productBadges.js';

export const ALLOWED_SORTS = {
  newest: { createdAt: -1, _id: -1 },
  'price-asc': { price: 1, _id: 1 },
  'price-desc': { price: -1, _id: -1 },
  'name-asc': { name: 1, _id: 1 },
  'name-desc': { name: -1, _id: -1 },
};

export const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function parseAndValidateBadges(rawBadges) {
  if (rawBadges === undefined) return { provided: false };

  let parsed = rawBadges;
  if (typeof rawBadges === 'string') {
    const trimmed = rawBadges.trim();
    if (!trimmed) return { provided: true, badges: [] };
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return { error: 'Invalid badges format. Expected a JSON array of allowed badges.' };
    }
  }

  if (!Array.isArray(parsed)) return { error: 'Badges must be an array.' };
  if (parsed.length > MAX_PRODUCT_BADGES) {
    return { error: `Maximum ${MAX_PRODUCT_BADGES} badges allowed per product.` };
  }

  const seen = new Set();
  for (const item of parsed) {
    if (typeof item !== 'string' || !PRODUCT_BADGE_VALUES.includes(item)) {
      return { error: `Invalid badge value: ${String(item)}` };
    }
    if (seen.has(item)) {
      return { error: `Duplicate badge value: ${item}` };
    }
    seen.add(item);
  }

  return { provided: true, badges: normalizeBadgeList(parsed) };
}

export async function buildProductQuery(queryParams, Category) {
  const { search, category, minPrice, maxPrice, badge } = queryParams;
  const conditions = [];

  if (search) {
    const escapedSearch = escapeRegex(search.trim());
    const searchTerms = search.trim().split(/\s+/).filter(Boolean);
    const regexes = searchTerms.map((t) => new RegExp(escapeRegex(t), 'i'));
    conditions.push({
      $or: [
        { name: { $regex: escapedSearch, $options: 'i' } },
        { description: { $regex: escapedSearch, $options: 'i' } },
        { category: { $regex: escapedSearch, $options: 'i' } },
        { tags: { $in: regexes } },
      ],
    });
  }

  if (category && category !== 'All') {
    const subCategories = await Category.find({ parent: category }).select('name').lean();
    if (subCategories.length > 0) {
      const catNames = [...subCategories.map((c) => c.name), category];
      conditions.push({ category: { $in: catNames } });
    } else {
      conditions.push({ category });
    }
  }

  if (minPrice || maxPrice) {
    const priceFilter = {};
    if (minPrice) priceFilter.$gte = Number(minPrice);
    if (maxPrice) priceFilter.$lte = Number(maxPrice);
    conditions.push({ price: priceFilter });
  }

  const validBadge =
    typeof badge === 'string' && PRODUCT_BADGE_VALUES.includes(badge) ? badge : '';
  if (validBadge) {
    if (validBadge === 'featured') {
      conditions.push({ $or: [{ badges: 'featured' }, { featured: true }] });
    } else {
      conditions.push({ badges: validBadge });
    }
  }

  const query =
    conditions.length === 0 ? {} : conditions.length === 1 ? conditions[0] : { $and: conditions };
  return { query, validBadge };
}
