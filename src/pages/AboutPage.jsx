import { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  Gem,
  Palette,
  Camera,
  FileCheck2,
  Truck,
} from 'lucide-react';
import Button from '../components/ui/Button';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import PageHeader from '../components/ui/PageHeader';
import { useSettings } from '../context/SettingsContext';
import {
  cleanBrandAndContactText,
  formatWhatsAppDisplay,
  isKnownBrokenLocalContentImage,
} from '../utils/contentCleanup';

const FALLBACK_STORY_IMAGE = '/images/categories/bunk-beds.webp';

function AboutPage() {
  const [aboutData, setAboutData] = useState(null);
  const { settings } = useSettings();
  const whatsappDisplay = formatWhatsAppDisplay(settings?.settings?.whatsapp);

  useEffect(() => {
    const fetchAbout = async () => {
      try {
        const res = await fetch('/api/content/about');
        if (res.ok) {
          const data = await res.json();
          setAboutData(data);
        }
      } catch (err) {
        console.error('Error fetching about data:', err);
      }
    };
    fetchAbout();
  }, []);

  const candidates = useMemo(() => {
    const list = [];
    const primary = aboutData?.image1;
    if (primary && !isKnownBrokenLocalContentImage(primary)) {
      list.push(primary);
    }
    list.push(FALLBACK_STORY_IMAGE);
    return list;
  }, [aboutData]);

  const [imgIndex, setImgIndex] = useState(0);
  useEffect(() => {
    setImgIndex(0);
  }, [candidates]);

  const activeImage = candidates[imgIndex] || '';
  const showStoryImage = Boolean(activeImage);

  const headerSubtitle = cleanBrandAndContactText(
    aboutData?.subtitle ||
      'We believe every child deserves a space that sparks joy, creativity, and safe comfort.',
    whatsappDisplay
  );

  const storyText = aboutData?.story
    ? cleanBrandAndContactText(aboutData.story, whatsappDisplay)
    : '';

  const statsList = Array.isArray(aboutData?.stats)
    ? aboutData.stats.filter((s) => s && (s.value || s.number) && s.label)
    : [];

  return (
    <PageTransition>
      <SEO
        title="About Us"
        description="Learn about HappyBunk Kids Furniture and our mission to create magical, safe spaces."
      />

      <PageHeader
        breadcrumbLabel="About Us"
        title="Crafting Joy For Little Dreamers"
        titleHighlight="Little Dreamers"
        subtitle={headerSubtitle}
      />

      {/* (a) Our Story */}
      <section className="bg-white section-y">
        <div className="site-container">
          <div
            className={
              showStoryImage
                ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-center'
                : 'max-w-[820px]'
            }
          >
            <div className={showStoryImage ? 'lg:col-span-7 max-w-[820px]' : ''}>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1E293B] font-heading mb-4">
                Our Story
              </h2>
              <div className="space-y-4 text-slate-600 text-base leading-relaxed whitespace-pre-line">
                {storyText ? (
                  <p>{storyText}</p>
                ) : (
                  <>
                    <p>
                      HappyBunk Kids Furniture was born from a simple idea: children&apos;s
                      furniture should be as imaginative as the kids who use it. Parents wanted
                      unique, safe, and durable pieces that fit their rooms instead of generic
                      off-the-shelf items.
                    </p>
                    <p>
                      Every piece we create is built to order with sturdy wood construction,
                      rounded edges, and child-safe finishes designed to grow with your child.
                    </p>
                    <p>
                      From racing bunk beds to custom study desks and wardrobes, our craftsmen in
                      Lahore bring each family&apos;s vision to life with care and precision.
                    </p>
                  </>
                )}
              </div>
            </div>

            {showStoryImage && (
              <div className="lg:col-span-5">
                <div className="aspect-[4/3] w-full rounded-[24px] overflow-hidden border border-[#E0F2FE] bg-[#F8FAFC] shadow-sm">
                  <img
                    src={activeImage}
                    alt="HappyBunk custom kids furniture showcase"
                    width={1200}
                    height={900}
                    loading="eager"
                    decoding="async"
                    onError={() => setImgIndex((prev) => prev + 1)}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>

          {/* (b) Compact stats strip — rendered ONLY when real stats exist in About content */}
          {statsList.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#E0F2FE] grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {statsList.map((stat, idx) => (
                <div
                  key={`${stat.label}-${idx}`}
                  className="bg-[#F0F9FF] border border-[#E0F2FE] rounded-2xl px-4 py-3.5"
                >
                  <p className="font-heading font-bold text-2xl sm:text-3xl text-[#0EA5E9]">
                    {stat.value ?? stat.number}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
                    {cleanBrandAndContactText(stat.label, whatsappDisplay)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* (c) What We Stand For */}
      <section className="bg-[#F8FAFC] section-y border-y border-[#E0F2FE]">
        <div className="site-container">
          <div className="mb-6 md:mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E293B] font-heading">
              What We Stand For
            </h2>
            <div className="w-14 h-1 bg-[#F59E0B] rounded-full mt-2" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 card-grid-gap">
            {[
              {
                icon: ShieldCheck,
                title: 'Safety First',
                desc: 'Non-toxic finishes, rounded edges, and sturdy joints in every piece we craft.',
              },
              {
                icon: Gem,
                title: 'Premium Quality',
                desc: 'Selected materials built to handle years of everyday play, study, and sleep.',
              },
              {
                icon: Palette,
                title: 'Custom Designs',
                desc: 'Tailored dimensions, colors, and layouts built to match your child’s room.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-[24px] p-6 border border-[#E0F2FE] shadow-sm"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#F0F9FF] border border-[#E0F2FE] text-[#0EA5E9] flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#1E293B] font-heading mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* (d) How Custom Orders Work + Why Custom bullets */}
      <section className="bg-white section-y">
        <div className="site-container">
          <div className="mb-6 md:mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E293B] font-heading">
              How Custom Orders Work
            </h2>
            <div className="w-14 h-1 bg-[#F59E0B] rounded-full mt-2" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 card-grid-gap">
            {[
              {
                icon: Camera,
                step: '01',
                title: 'Share your idea',
                desc: 'Send a photo or sketch and the size on WhatsApp.',
              },
              {
                icon: FileCheck2,
                step: '02',
                title: 'Confirm your design',
                desc: 'We agree on the design and the quote.',
              },
              {
                icon: Truck,
                step: '03',
                title: 'We build and deliver',
                desc: 'Made to order and delivered.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-[#F8FAFC] rounded-[24px] p-6 border border-[#E0F2FE]"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-white border border-[#E0F2FE] text-[#0EA5E9] flex items-center justify-center shadow-sm">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-heading font-extrabold text-sm text-[#0EA5E9]">
                      Step {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#1E293B] font-heading mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Why Custom? concise list */}
          <div className="mt-8 bg-[#F0F9FF] border border-[#E0F2FE] rounded-[24px] p-6">
            <h3 className="text-xl font-bold text-[#1E293B] font-heading mb-4">
              Why Custom?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title: 'Perfect Fit',
                  desc: 'Furniture sized exactly for your room, not one-size-fits-all.',
                },
                {
                  title: 'Your Design',
                  desc: "Choose colors, materials, and optional child's name engraving.",
                },
                {
                  title: 'Built to Last',
                  desc: 'Solid construction that withstands years of active play.',
                },
                {
                  title: 'Direct from Maker',
                  desc: 'Work directly with the craftsmen building your piece.',
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0EA5E9] shrink-0 mt-1.5" />
                  <div>
                    <h4 className="font-semibold text-[#1E293B] text-sm sm:text-base">
                      {item.title}
                    </h4>
                    <p className="text-slate-600 text-xs sm:text-sm mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* (e) Compact CTA Band */}
      <section className="bg-primary py-10 md:py-12">
        <div className="site-container text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-text-on-primary font-heading">
              Ready to Create Something Special?
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-text-on-primary/85">
              Let&apos;s design the perfect furniture for your little one.
            </p>
            <div className="mt-5">
              <Button href="/contact" variant="secondary" size="md">
                Start Your Custom Order
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default AboutPage;
