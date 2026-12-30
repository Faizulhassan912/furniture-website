import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { validateMapsLink, getDirectionsUrl } from '../utils/location';

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://happybunk.com').replace(/\/+$/, '');

function SEO({
  title,
  description,
  name = 'HappyBunk Kids Furniture',
  type = 'website',
  image = '/og-default.jpg',
  noIndex = false,
  faqItems = null,
  productSchema = null,
}) {
  const { settings } = useSettings();
  const { pathname } = useLocation();
  const normalizedPath = pathname === '/' ? '/' : pathname;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const resolvedImage = image?.startsWith('http')
    ? image
    : `${SITE_URL}${image?.startsWith('/') ? image : `/${image || 'images/hero/hero-1-bunk-bed.webp'}`}`;

  const siteSettings = settings?.settings || {};
  const dynamicPhone = typeof siteSettings.phone === 'string' ? siteSettings.phone.trim() : '';
  const dynamicAddress = typeof siteSettings.address === 'string' ? siteSettings.address.trim() : '';
  const mapsLinkCheck = validateMapsLink(siteSettings.mapsLink);

  const schemaData = {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    "name": name,
    "description": description,
    "url": SITE_URL,
    "logo": `${SITE_URL}/icon-512x512.png`,
    "image": `${SITE_URL}/images/hero/hero-1-bunk-bed.webp`,
    ...(dynamicPhone ? { "telephone": dynamicPhone } : {}),
    ...(dynamicAddress
      ? {
          "address": {
            "@type": "PostalAddress",
            "streetAddress": dynamicAddress,
          },
        }
      : {}),
    ...(mapsLinkCheck.valid && mapsLinkCheck.value
      ? { "hasMap": getDirectionsUrl(siteSettings) }
      : {}),
    "priceRange": "PKR"
  };

  const faqSchema =
    Array.isArray(faqItems) && faqItems.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": faqItems
            .filter((item) => item?.question && item?.answer)
            .map((item) => ({
              "@type": "Question",
              "name": item.question,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": item.answer,
              },
            })),
        }
      : null;

  const productJsonLd =
    productSchema && productSchema.name
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          "name": productSchema.name,
          "description": productSchema.description || description,
          "image": Array.isArray(productSchema.images) && productSchema.images.length > 0
            ? productSchema.images
            : [resolvedImage],
          "brand": {
            "@type": "Brand",
            "name": name,
          },
          ...(productSchema.category ? { "category": productSchema.category } : {}),
          "offers": {
            "@type": "Offer",
            "url": canonicalUrl,
            "priceCurrency": "PKR",
            "price": Number(productSchema.price) > 0 ? Number(productSchema.price) : 0,
            "availability":
              productSchema.stock === 0
                ? "https://schema.org/OutOfStock"
                : "https://schema.org/InStock",
            "itemCondition": "https://schema.org/NewCondition",
          },
          ...(productSchema.reviewCount > 0
            ? {
                "aggregateRating": {
                  "@type": "AggregateRating",
                  "ratingValue": Number(productSchema.ratingValue).toFixed(1),
                  "reviewCount": productSchema.reviewCount,
                },
              }
            : {}),
        }
      : null;

  return (
    <Helmet>
      {/* Standard metadata tags */}
      <title>{title} | {name}</title>
      <meta name="description" content={description} />
      {noIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <link rel="canonical" href={canonicalUrl} />
      )}

      {/* Favicon */}
      {siteSettings.favicon && (
        <link rel="icon" href={siteSettings.favicon} />
      )}
      {siteSettings.favicon && (
        <link rel="apple-touch-icon" href={siteSettings.favicon} />
      )}

      {/* OpenGraph tags */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={`${title} | ${name}`} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={resolvedImage} />

      {/* Twitter tags */}
      <meta name="twitter:creator" content={name} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={`${title} | ${name}`} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={resolvedImage} />

      {/* Structured Data (JSON-LD) */}
      {!noIndex && (
        <script type="application/ld+json">
          {JSON.stringify(schemaData)}
        </script>
      )}
      {!noIndex && faqSchema && faqSchema.mainEntity.length > 0 && (
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
        </script>
      )}
      {!noIndex && productJsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(productJsonLd)}
        </script>
      )}
    </Helmet>
  );
}

export default SEO;
