import { useState, useEffect } from 'react';
import Button from '../components/ui/Button';
import SectionHeading from '../components/ui/SectionHeading';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../context/CartContext';

import HeroSection from '../components/home/HeroSection';
import CategoriesShowcase from '../components/home/CategoriesShowcase';
import BadgeShowcaseSection from '../components/home/BadgeShowcaseSection';
// import PromoBanner from '../components/home/PromoBanner';
import WhyChooseUs from '../components/home/WhyChooseUs';
import Testimonials from '../components/home/Testimonials';
import FAQSection from '../components/home/FAQSection';

import DynamicIcon from '../components/ui/DynamicIcon';
import ProductCard from '../components/ui/ProductCard';
import { DEFAULT_HOME_LAYOUT, mergeHomeLayout } from '../utils/homeLayout';
// ==========================================
// 1. Extracted Inline Components
// ==========================================


const HowItWorks = ({ data }) => {
  const steps = data?.howItWorks || [
    { id: 1, step: '01', icon: 'Palette', title: 'Browse or Design', desc: "Explore our collection or upload your own design idea for a fully custom piece." },
    { id: 2, step: '02', icon: 'MessageCircle', title: 'Discuss & Customize', desc: "We'll work with you on dimensions, colors, materials, and every little detail." },
    { id: 3, step: '03', icon: 'Truck', title: 'We Build & Deliver', desc: 'Your custom furniture is handcrafted with care and delivered to your door.' },
  ];

  const renderIcon = (iconName) => {
    return <DynamicIcon name={iconName} className="w-8 h-8 text-primary mx-auto" />;
  };

  return (
    <section className="bg-bg-alt py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title={data?.howItWorksTitle || "How It Works"} subtitle={data?.howItWorksSubtitle || "Getting your dream furniture is easier than you think"} />
        <div className="flex overflow-x-auto gap-4 md:grid md:grid-cols-3 md:gap-8 pb-4 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden -mx-4 px-4 md:mx-0 md:px-0">
          {steps.map((item) => (
            <div key={item.step} className="relative bg-bg border border-border/50 rounded-2xl p-8 text-center shadow-md hover:shadow-lg hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 flex-none w-[85vw] sm:w-[60vw] md:w-auto snap-center sm:snap-start">
              <span className="absolute top-4 right-4 text-5xl font-extrabold text-text/5 font-heading pointer-events-none">{item.step}</span>
              <div className="mb-4 bg-primary/10 w-16 h-16 mx-auto rounded-2xl flex items-center justify-center">
                {renderIcon(item.icon)}
              </div>
              <h3 className="text-xl font-bold text-text mb-2 font-heading">{item.title}</h3>
              <p className="text-text-light">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const FeaturedCatalog = () => {
  const { products } = useProducts({ badge: 'featured', limit: 4, page: 1 });
  const { addToCart } = useCart();
  const featuredProducts = Array.isArray(products) ? products.slice(0, 4) : [];
  return (
    <section className="bg-bg py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Featured Designs" subtitle="Some of our most loved creations" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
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

const CTASection = ({ data }) => (
  <section className="bg-primary py-20">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <h2 className="text-3xl md:text-4xl font-bold text-text-on-primary font-heading">{data?.ctaTitle || 'Have a Unique Idea?'}</h2>
      <p className="mt-4 text-lg text-text-on-primary/80 max-w-2xl mx-auto">
        {data?.ctaSubtitle || "Send us your design or reference picture, and we'll bring it to life with premium craftsmanship. Every piece is custom-made just for you."}
      </p>
      <div className="mt-8">
        <Button href="/contact" variant="secondary" size="lg">{data?.ctaButton || 'Request Custom Build'}</Button>
      </div>
    </div>
  </section>
);

// ==========================================
// 2. Dynamic Page Builder Engine
// ==========================================

const componentMap = {
  hero: HeroSection,
  // banners: PromoBanner,
  categories: CategoriesShowcase,
  newArrivals: NewArrivalsSection,
  howItWorks: HowItWorks,
  why: WhyChooseUs,
  featured: FeaturedCatalog,
  bestSellers: BestSellersSection,
  testimonials: Testimonials,
  faq: FAQSection,
  cta: CTASection
};

function HomePage() {
  const [homeData, setHomeData] = useState(null);
  const [layout, setLayout] = useState(DEFAULT_HOME_LAYOUT);
  const [bannersData, setBannersData] = useState(null);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const res = await fetch('/api/content/home');
        if (res.ok) {
          const data = await res.json();
          setHomeData(data);
          if (data.layout) {
            setLayout(mergeHomeLayout(data.layout));
          }
        }
      } catch (err) {
        console.error('Error fetching home data:', err);
      }
    };
    fetchHomeData();
  }, []);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await fetch('/api/content/banners');
        if (res.ok) {
          const data = await res.json();
          setBannersData(data);
        }
      } catch (err) {
        console.error('Error fetching banners:', err);
      }
    };
    fetchBanners();
  }, []);

  return (
    <PageTransition>
      <SEO
        title="Custom Kids Furniture"
        description="Premium handcrafted custom furniture for kids. Explore our range of durable, beautiful, and safe beds, desks, and storage."
      />

      {/* 🚀 Dynamic Rendering Loop */}
      {layout
        .filter(section => section.visible)
        .map((section, idx) => {
          const SectionComponent = componentMap[section.id];
          if (!SectionComponent) return null;

          if (section.id === 'banners') {
            return <SectionComponent key={`${section.id}-${idx}`} bannersData={bannersData} />;
          }
          if (section.id === 'categories') {
            return <SectionComponent key={`${section.id}-${idx}`} title={homeData?.categoriesTitle} subtitle={homeData?.categoriesSubtitle} />;
          }
          if (section.id === 'why') {
            return <SectionComponent key={`${section.id}-${idx}`} title={homeData?.whyChooseUsTitle} subtitle={homeData?.whyChooseUsSubtitle} featuresData={homeData?.whyChooseUs} />;
          }

          return <SectionComponent key={`${section.id}-${idx}`} data={homeData} />;
        })}

    </PageTransition>
  );
}

export default HomePage;
