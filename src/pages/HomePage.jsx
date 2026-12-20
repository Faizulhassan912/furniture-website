import { useState, useEffect } from 'react';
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
import WhyChooseUs from '../components/home/WhyChooseUs';
import Testimonials from '../components/home/Testimonials';
import FAQSection from '../components/home/FAQSection';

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

const WhatsAppStrip = () => {
  const { settings } = useSettings();
  const rawWhatsapp = settings?.settings?.whatsapp || settings?.settings?.phone || '';
  const whatsappUrl = getWhatsAppUrl(
    rawWhatsapp,
    'Hello! I have a question about a product on HappyBunk.'
  );

  return (
    <section className="bg-white section-y">
      <div className="site-container">
        <div className="bg-[#F0F9FF] rounded-[24px] p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#E0F2FE]">
          <div>
            <h2 className="font-heading font-bold text-[#1E293B] text-xl sm:text-2xl">
              Have a question about a product?
            </h2>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-sm sm:text-base px-6 py-3 rounded-full shadow-sm transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Chat on WhatsApp</span>
          </a>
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

          if (section.id === 'categories') {
            return (
              <SectionComponent
                key={`${section.id}-${idx}`}
                title={homeData?.categoriesTitle}
                subtitle={homeData?.categoriesSubtitle}
              />
            );
          }
          if (section.id === 'why') {
            return (
              <SectionComponent
                key={`${section.id}-${idx}`}
                title={homeData?.whyChooseUsTitle}
                subtitle={homeData?.whyChooseUsSubtitle}
                featuresData={homeData?.whyChooseUs}
              />
            );
          }

          return <SectionComponent key={`${section.id}-${idx}`} data={homeData} />;
        })}
    </PageTransition>
  );
}

export default HomePage;
