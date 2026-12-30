import { useState, useEffect, lazy, Suspense } from 'react';
import { MessageCircle } from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { getWhatsAppUrl } from '../utils/contentCleanup';
import HeroSection from '../components/home/HeroSection';
import CategoriesShowcase from '../components/home/CategoriesShowcase';
import BadgeShowcaseSection from '../components/home/BadgeShowcaseSection';
import ProductCard from '../components/ui/ProductCard';
import { DEFAULT_HOME_LAYOUT, REMOVED_HOME_SECTION_IDS, mergeHomeLayout } from '../utils/homeLayout';

const WhyChooseUs = lazy(() => import('../components/home/WhyChooseUs'));
const Testimonials = lazy(() => import('../components/home/Testimonials'));
const FAQSection = lazy(() => import('../components/home/FAQSection'));

const LAZY_SECTION_IDS = new Set(['why', 'testimonials', 'faq']);
const SectionFallback = () => <div className="min-h-[240px]" aria-hidden="true" />;

const FeaturedCatalog = ({ bundle }) => {
  const { addToCart } = useCart();
  const featuredProducts = Array.isArray(bundle?.featured) ? bundle.featured.slice(0, 4) : [];
  if (featuredProducts.length === 0) return null;
  return (
    <section className="bg-bg section-y">
      <div className="site-container">
        <SectionHeading title="Featured Designs" subtitle="Some of our most loved creations" />
        <div className="card-grid">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id || product.id} product={product} onAddToCart={addToCart} />
          ))}
        </div>
      </div>
    </section>
  );
};

const WhatsAppStrip = ({ data }) => {
  const { settings } = useSettings();
  const rawWhatsapp = settings?.settings?.whatsapp || settings?.settings?.phone || '';
  const whatsappUrl = getWhatsAppUrl(rawWhatsapp, 'Hello HappyBunk, I have a question about a product.');
  return (
    <section className="bg-primary py-7 md:section-y">
      <div className="site-container text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-xl sm:text-2xl md:text-4xl font-bold text-text-on-primary font-heading leading-snug">
            {data?.whatsappStripTitle || 'Have a question about a product?'}
          </h2>
          <p className="mt-2 md:mt-3 text-sm sm:text-base md:text-lg text-text-on-primary/85 max-w-2xl mx-auto">
            {data?.whatsappStripSubtitle || 'Chat with us on WhatsApp.'}
          </p>
          <div className="mt-4 md:mt-6">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-white font-semibold text-sm sm:text-base md:text-lg px-5 py-2.5 md:px-8 md:py-4 rounded-full shadow-md md:shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <MessageCircle className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" />
              <span>{data?.whatsappStripButton || 'Chat on WhatsApp'}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

function HomePage() {
  const [bundle, setBundle] = useState(null);
  const [layout, setLayout] = useState(DEFAULT_HOME_LAYOUT);

  useEffect(() => {
    fetch('/api/home-bundle')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setBundle(data);
        if (data.home && Object.keys(data.home).length > 0) {
          setLayout(mergeHomeLayout(data.home.layout));
        }
      })
      .catch((err) => console.error('Error fetching home bundle:', err));
  }, []);

  const homeData = bundle?.home || null;

  const renderSection = (section, idx) => {
    const key = `${section.id}-${idx}`;
    switch (section.id) {
      case 'hero':
        return <HeroSection key={key} data={homeData} />;
      case 'categories':
        return (
          <CategoriesShowcase
            key={key}
            title={homeData?.categoriesTitle}
            subtitle={homeData?.categoriesSubtitle}
            initialCategories={bundle?.categories}
          />
        );
      case 'newArrivals':
        return (
          <BadgeShowcaseSection
            key={key}
            badge="new-arrival"
            title="New Arrivals"
            subtitle="Fresh designs, just added to our collection"
            bgClass="bg-white"
            initialProducts={bundle?.newArrivals}
          />
        );
      case 'bestSellers':
        return (
          <BadgeShowcaseSection
            key={key}
            badge="best-seller"
            title="Best Sellers"
            subtitle="The designs families love the most"
            bgClass="bg-[#F0F9FF]"
            initialProducts={bundle?.bestSellers}
          />
        );
      case 'featured':
        return <FeaturedCatalog key={key} bundle={bundle} />;
      case 'why':
        return (
          <WhyChooseUs
            key={key}
            title={homeData?.whyChooseUsTitle}
            subtitle={homeData?.whyChooseUsSubtitle}
            featuresData={homeData?.whyChooseUs}
          />
        );
      case 'testimonials':
        return <Testimonials key={key} initialReviews={bundle?.reviews} />;
      case 'faq':
        return <FAQSection key={key} initialFaqData={bundle?.faq} />;
      case 'whatsappStrip':
        return <WhatsAppStrip key={key} data={homeData} />;
      default:
        return null;
    }
  };

  return (
    <PageTransition>
      <SEO
        title="Custom Kids Furniture"
        description="Premium handcrafted custom furniture for kids. Explore our range of durable, beautiful, and safe beds, desks, and storage."
      />
      {layout
        .filter((section) => section.visible && !REMOVED_HOME_SECTION_IDS.has(section.id))
        .map((section, idx) => {
          const content = renderSection(section, idx);
          if (!content) return null;
          return LAZY_SECTION_IDS.has(section.id) ? (
            <Suspense key={`${section.id}-${idx}`} fallback={<SectionFallback />}>
              {content}
            </Suspense>
          ) : (
            content
          );
        })}
    </PageTransition>
  );
}

export default HomePage;
