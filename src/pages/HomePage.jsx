import { useState, useEffect, lazy, Suspense } from 'react';
import { MessageCircle } from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { getWhatsAppUrl } from '../utils/contentCleanup';

import HeroSection from '../components/home/HeroSection';
import CategoriesShowcase from '../components/home/CategoriesShowcase';
import BadgeShowcaseSection from '../components/home/BadgeShowcaseSection';

const WhyChooseUs = lazy(() => import('../components/home/WhyChooseUs'));
const Testimonials = lazy(() => import('../components/home/Testimonials'));
const FAQSection = lazy(() => import('../components/home/FAQSection'));

const LAZY_SECTION_IDS = new Set(['why', 'testimonials', 'faq']);
const SectionFallback = () => <div className="min-h-[240px]" aria-hidden="true" />;

import ProductCard from '../components/ui/ProductCard';
import {
  DEFAULT_HOME_LAYOUT,
  REMOVED_HOME_SECTION_IDS,
  mergeHomeLayout,
} from '../utils/homeLayout';

const FeaturedCatalog = () => {
  const { products } = useProducts({ badge: 'featured', limit: 4, page: 1 });
  const { addToCart } = useCart();
  const featuredProducts = Array.isArray(products) ? products.slice(0, 4) : [];
  return (
    <section className="bg-bg section-y">
      <div className="site-container">
        <SectionHeading title="Featured Designs" subtitle="Some of our most loved creations" />
        <div className="card-grid">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product._id || product.id}
              product={product}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

const NewArrivalsSection = () => (
  <BadgeShowcaseSection
    badge="new-arrival"
    title="New Arrivals"
    subtitle="Fresh designs, just added to our collection"
    bgClass="bg-white"
  />
);

const BestSellersSection = () => (
  <BadgeShowcaseSection
    badge="best-seller"
    title="Best Sellers"
    subtitle="The designs families love the most"
    bgClass="bg-[#F0F9FF]"
  />
);

const WhatsAppStrip = ({ data }) => {
  const { settings } = useSettings();
  const rawWhatsapp = settings?.settings?.whatsapp || settings?.settings?.phone || '';
  const whatsappUrl = getWhatsAppUrl(
    rawWhatsapp,
    'Hello HappyBunk, I have a question about a product.'
  );

  return (
    <section className="bg-primary section-y">
      <div className="site-container text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-text-on-primary font-heading">
            {data?.whatsappStripTitle || 'Have a question about a product?'}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-text-on-primary/80 max-w-2xl mx-auto">
            {data?.whatsappStripSubtitle || 'Chat with us on WhatsApp.'}
          </p>
          <div className="mt-6">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-white font-semibold text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span>{data?.whatsappStripButton || 'Chat on WhatsApp'}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

// Dynamic Page Builder Engine
const componentMap = {
  hero: HeroSection,
  categories: CategoriesShowcase,
  newArrivals: NewArrivalsSection,
  why: WhyChooseUs,
  featured: FeaturedCatalog,
  bestSellers: BestSellersSection,
  testimonials: Testimonials,
  faq: FAQSection,
  whatsappStrip: WhatsAppStrip,
};

function HomePage() {
  const [homeData, setHomeData] = useState(null);
  const [layout, setLayout] = useState(DEFAULT_HOME_LAYOUT);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const res = await fetch('/api/content/home');
        if (res.ok) {
          const data = await res.json();
          if (data && Object.keys(data).length > 0) {
            setHomeData(data);
            setLayout(mergeHomeLayout(data.layout));
          }
        }
      } catch (err) {
        console.error('Error fetching home data:', err);
      }
    };
    fetchHomeData();
  }, []);

  return (
    <PageTransition>
      <SEO
        title="Custom Kids Furniture"
        description="Premium handcrafted custom furniture for kids. Explore our range of durable, beautiful, and safe beds, desks, and storage."
      />

      {layout
        .filter((section) => section.visible && !REMOVED_HOME_SECTION_IDS.has(section.id))
        .map((section, idx) => {
          const SectionComponent = componentMap[section.id];
          if (!SectionComponent) return null;

          const content = section.id === 'categories' ? (
            <SectionComponent
              key={`${section.id}-${idx}`}
              title={homeData?.categoriesTitle}
              subtitle={homeData?.categoriesSubtitle}
            />
          ) : section.id === 'why' ? (
            <SectionComponent
              key={`${section.id}-${idx}`}
              title={homeData?.whyChooseUsTitle}
              subtitle={homeData?.whyChooseUsSubtitle}
              featuresData={homeData?.whyChooseUs}
            />
          ) : (
            <SectionComponent key={`${section.id}-${idx}`} data={homeData} />
          );

          return LAZY_SECTION_IDS.has(section.id) ? (
            <Suspense key={`${section.id}-${idx}`} fallback={<SectionFallback />}>
              {content}
            </Suspense>
          ) : content;
        })}
    </PageTransition>
  );
}

export default HomePage;
