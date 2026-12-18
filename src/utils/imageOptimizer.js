/**
 * optimizeCloudinaryUrl — Automatically optimizes Cloudinary image URLs.
 *
 * Inserts `f_auto,q_auto,w_XXX` after `/upload/` so Cloudinary serves the
 * optimal format (WebP/AVIF) and size deterministically for CDN caching.
 */
export function optimizeCloudinaryUrl(url, width = 800) {
  if (!url || typeof url !== 'string') return url;

  // Only transform Cloudinary URLs
  if (!url.includes('res.cloudinary.com')) return url;

  // Don't double-transform if already optimized
  if (url.includes('f_auto') || url.includes('q_auto')) return url;

  return url.replace(
    '/upload/',
    `/upload/f_auto,q_auto,w_${width}/`
  );
}

/**
 * Get a srcSet string for responsive Cloudinary images.
 * Callers can override `widths` (e.g. [400, 600, 800] for cards, [160, 320] for thumbnails).
 */
export function getCloudinarySrcSet(url, widths = [400, 600, 800, 1200]) {
  if (!url || typeof url !== 'string' || !url.includes('res.cloudinary.com')) return undefined;
  if (!Array.isArray(widths) || widths.length === 0) return undefined;

  return widths
    .map((w) => `${optimizeCloudinaryUrl(url, w)} ${w}w`)
    .join(', ');
}
