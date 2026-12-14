import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://happybunk.com').replace(/\/+$/, '');

function SEO({
  title,
  description,
  name = 'HappyBunk Kids Furniture',
  type = 'website',
  image = '/images/hero/hero-1-bunk-bed.webp',
  noIndex = false,
}) {
  const { settings } = useSettings();
  const { pathname } = useLocation();
  const normalizedPath = pathname === '/' ? '/' : pathname;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const resolvedImage = image?.startsWith('http')
    ? image
    : `${SITE_URL}${image?.startsWith('/') ? image : `/${image || 'images/hero/hero-1-bunk-bed.webp'}`}`;

  const schemaData = {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    "name": name,
    "description": description,
    "url": SITE_URL,
    "logo": `${SITE_URL}/icon-512x512.png`,
    "image": `${SITE_URL}/images/hero/hero-1-bunk-bed.webp`,
    "telephone": "+923001234567",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Lahore",
      "addressRegion": "Punjab",
      "addressCountry": "PK"
    },
    "priceRange": "PKR"
  };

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
      {settings?.settings?.favicon && (
        <link rel="icon" href={settings.settings.favicon} />
      )}
      {settings?.settings?.favicon && (
        <link rel="apple-touch-icon" href={settings.settings.favicon} />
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
    </Helmet>
  );
}

export default SEO;
