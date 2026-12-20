export const REMOVED_HOME_SECTION_IDS = new Set(['howItWorks', 'cta']);

export const DEFAULT_HOME_LAYOUT = [
  { id: 'hero', name: '1. Hero Section', visible: true },
  { id: 'categories', name: '2. Categories Showcase', visible: true },
  { id: 'newArrivals', name: '3. New Arrivals', visible: true },
  { id: 'why', name: '4. Why Choose Us', visible: true },
  { id: 'featured', name: '5. Featured Catalog', visible: true },
  { id: 'bestSellers', name: '6. Best Sellers', visible: true },
  { id: 'testimonials', name: '7. Testimonials (Global)', visible: true },
  { id: 'faq', name: '8. FAQ (Global)', visible: true },
  { id: 'whatsappStrip', name: '9. WhatsApp Strip', visible: true },
];

const MISSING_SECTION_ANCHORS = {
  newArrivals: 'categories',
  bestSellers: 'featured',
};

/**
 * Merges newly introduced home sections into a saved `/api/content/home` layout
 * without changing existing section order or visibility flags, and filters out
 * removed legacy sections (`howItWorks`, `cta`).
 */
export function mergeHomeLayout(savedLayout) {
  if (!Array.isArray(savedLayout) || savedLayout.length === 0) {
    return DEFAULT_HOME_LAYOUT.map((item) => ({ ...item }));
  }

  const merged = savedLayout
    .filter((item) => item && !REMOVED_HOME_SECTION_IDS.has(item.id))
    .map((item) => ({ ...item }));
  const existingIds = new Set(merged.map((item) => item.id));

  for (const def of DEFAULT_HOME_LAYOUT) {
    if (existingIds.has(def.id)) continue;

    if (def.id === 'whatsappStrip') {
      merged.push({ ...def });
    } else {
      const anchorId = MISSING_SECTION_ANCHORS[def.id];
      const anchorIdx = anchorId
        ? merged.findIndex((item) => item.id === anchorId)
        : -1;

      if (anchorIdx !== -1) {
        merged.splice(anchorIdx + 1, 0, { ...def });
      } else {
        const defaultIdx = DEFAULT_HOME_LAYOUT.findIndex((item) => item.id === def.id);
        const insertAt = Math.min(defaultIdx, merged.length);
        merged.splice(insertAt, 0, { ...def });
      }
    }
    existingIds.add(def.id);
  }

  return merged;
}
