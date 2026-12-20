import { ShieldCheck, Gem, Palette, Hammer, Star } from 'lucide-react';
import DynamicIcon from '../ui/DynamicIcon';

const DEFAULT_FEATURES = [
  {
    title: 'Premium Materials',
    desc: 'We use high-quality, solid wood and child-safe finishes to ensure durability and safety.',
    icon: 'Gem',
  },
  {
    title: 'Custom Designs',
    desc: 'Bring your own Pinterest ideas or reference pictures. If you can dream it, we can build it.',
    icon: 'Palette',
  },
  {
    title: 'Child Safe',
    desc: 'Rounded edges, non-toxic paints, and sturdy construction for your peace of mind.',
    icon: 'ShieldCheck',
  },
  {
    title: 'Expert Craftsmanship',
    desc: 'Handcrafted by experienced artisans who specialize in kids furniture.',
    icon: 'Hammer',
  },
];

function getFallbackIconByTitle(title = '') {
  const lower = String(title).toLowerCase();
  if (/safe|child/.test(lower)) return ShieldCheck;
  if (/material|quality/.test(lower)) return Gem;
  if (/custom|design/.test(lower)) return Palette;
  if (/craft|expert/.test(lower)) return Hammer;
  return Star;
}

function WhyChooseUs({ title, subtitle, featuresData }) {
  const features =
    Array.isArray(featuresData) && featuresData.length > 0
      ? featuresData
      : DEFAULT_FEATURES;

  const renderIcon = (feature) => {
    const FallbackIcon = getFallbackIconByTitle(feature.title);
    const iconClass =
      'w-6 h-6 text-[#0EA5E9] transition-colors duration-200 md:group-hover:text-white motion-reduce:transition-none';
    if (feature.icon && typeof feature.icon === 'string' && feature.icon.trim()) {
      return <DynamicIcon name={feature.icon.trim()} className={iconClass} fallback={FallbackIcon} />;
    }
    return <FallbackIcon className={iconClass} aria-hidden="true" />;
  };

  return (
    <section className="section-y bg-[#F0F9FF]">
      <div className="site-container">
        <div className="text-center max-w-3xl mx-auto mb-6 md:mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1E293B] font-heading">
            {title || 'Why Parents Choose Us'}
          </h2>
          <div className="w-16 h-1 bg-[#F59E0B] rounded-full mx-auto mt-2.5" aria-hidden="true" />
          <p className="mt-3 text-base sm:text-lg text-slate-600">
            {subtitle ||
              "We don't just build furniture; we build safe, magical spaces for your little ones to grow and thrive."}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 card-grid-gap">
          {features.map((feature, index) => (
            <div
              key={feature.id || `${feature.title}-${index}`}
              className="group h-full flex flex-col bg-white rounded-[24px] border border-[#E0F2FE] shadow-sm p-5 md:p-6 transition-shadow duration-200 md:hover:shadow-md motion-reduce:transition-none"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] md:group-hover:bg-[#0EA5E9] flex items-center justify-center shrink-0 mb-4 transition-colors duration-200 motion-reduce:transition-none">
                {renderIcon(feature)}
              </div>
              <h3 className="text-[17px] font-bold text-[#1E293B] font-heading leading-snug mb-1.5">
                {feature.title}
              </h3>
              <p className="text-[14.5px] text-slate-600 leading-relaxed flex-1">
                {feature.description || feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
