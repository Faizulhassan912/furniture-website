import { ShieldCheck, Gem, Hammer, Truck, Star } from 'lucide-react';
import DynamicIcon from '../ui/DynamicIcon';

const DEFAULT_FEATURES = [
  {
    title: 'Premium Materials',
    desc: 'Solid wood construction and durable finishes built to last.',
    icon: 'Gem',
  },
  {
    title: 'Child Safe',
    desc: 'Rounded edges and non-toxic finishes for peace of mind.',
    icon: 'ShieldCheck',
  },
  {
    title: 'Expert Craftsmanship',
    desc: 'Made to order by skilled furniture makers in Lahore.',
    icon: 'Hammer',
  },
  {
    title: 'Safe Delivery',
    desc: 'Careful delivery and installation to your child’s room.',
    icon: 'Truck',
  },
];

function getFallbackIconByTitle(title = '') {
  const lower = String(title).toLowerCase();
  if (/safe|child/.test(lower)) return ShieldCheck;
  if (/material|quality/.test(lower)) return Gem;
  if (/craft|skilled|expert/.test(lower)) return Hammer;
  if (/deliver|install/.test(lower)) return Truck;
  return Star;
}

function WhyChooseUs({ title, featuresData }) {
  const features =
    Array.isArray(featuresData) && featuresData.length > 0
      ? featuresData.slice(0, 4)
      : DEFAULT_FEATURES;

  const renderIcon = (feature) => {
    const FallbackIcon = getFallbackIconByTitle(feature.title);
    const iconClass = 'w-7 h-7 text-[#0EA5E9] shrink-0';
    if (feature.icon && typeof feature.icon === 'string' && feature.icon.trim()) {
      return <DynamicIcon name={feature.icon.trim()} className={iconClass} fallback={FallbackIcon} />;
    }
    return <FallbackIcon className={iconClass} aria-hidden="true" />;
  };

  return (
    <section className="section-y bg-white">
      <div className="site-container">
        <div className="mb-6 md:mb-8">
          <h2 className="font-heading font-bold text-[#1E293B] text-[clamp(1.5rem,2.4vw,2rem)] leading-tight">
            {title || 'Why Parents Choose Us'}
          </h2>
        </div>

        <div className="border-y border-[#E0F2FE] bg-white grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-[#E0F2FE]">
          {features.map((feature, index) => (
            <div
              key={feature.id || `${feature.title}-${index}`}
              className="py-5 px-3 sm:px-5 lg:py-7 lg:px-6 flex flex-col items-start gap-2"
            >
              {renderIcon(feature)}
              <h3 className="text-[16px] font-bold text-[#1E293B] font-heading leading-snug">
                {feature.title}
              </h3>
              <p className="text-[14px] text-slate-600 leading-relaxed">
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
