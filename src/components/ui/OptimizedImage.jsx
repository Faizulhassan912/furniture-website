/**
 * OptimizedImage — Drop-in replacement for <img> that:
 * 1. Auto-optimizes Cloudinary URLs (f_auto, q_auto, deterministic w_XXX)
 * 2. Generates responsive srcSet matched to rendered image width
 * 3. Supports explicit local responsive srcSet (e.g. hero WebP variants)
 * 4. Defaults to lazy loading + async decoding with explicit dimensions
 */
import { optimizeCloudinaryUrl, getCloudinarySrcSet } from '../../utils/imageOptimizer';

export default function OptimizedImage({
  src,
  alt = '',
  className = '',
  width = 800,
  height,
  loading = 'lazy',
  fetchPriority = undefined,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  srcSet: explicitSrcSet = undefined,
  srcSetWidths = undefined,
  ...props
}) {
  const optimizedSrc = optimizeCloudinaryUrl(src, width);
  const autoWidths = srcSetWidths ?? (width <= 200 ? [160, 320] : undefined);
  const srcSet = explicitSrcSet ?? getCloudinarySrcSet(src, autoWidths);
  const effectivePriority = fetchPriority || (loading === 'eager' ? 'high' : undefined);
  const imgHeight = height || Math.round(width * 0.75);

  return (
    <img
      src={optimizedSrc}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      className={className}
      loading={loading}
      fetchPriority={effectivePriority}
      decoding="async"
      width={width}
      height={imgHeight}
      {...props}
    />
  );
}
