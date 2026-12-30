import { useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DEFAULT_HOME_LAYOUT, mergeHomeLayout } from '../../../utils/homeLayout';
import { DEFAULT_HERO_SLIDES_ADMIN, mergeHeroSlides } from './content/HeroSlidesEditor';
import HomeStructureBuilder from './content/HomeStructureBuilder';
import { AboutEditor, ContactEditor, FaqEditor } from './content/PageContentEditors';

const PAGES = [
  { id: 'home', label: 'Home Page' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact Us' },
  { id: 'faq', label: 'FAQs Page' },
];

function ContentEditorTab() {
  const [activePage, setActivePage] = useState('home');
  const [activeAccordion, setActiveAccordion] = useState('categories');
  const [showToast, setShowToast] = useState(false);
  const [uploadingSlideId, setUploadingSlideId] = useState(null);

  const [homeData, setHomeData] = useState({
    layout: DEFAULT_HOME_LAYOUT,
    heroSlides: DEFAULT_HERO_SLIDES_ADMIN,
    categoriesTitle: 'Explore by Category',
    categoriesSubtitle: "From magical car beds to functional study desks, find the perfect piece for every corner of your child's room.",
    whyChooseUsTitle: 'Why Parents Choose Us',
    whyChooseUsSubtitle: "We don't just build furniture; we build safe, magical spaces...",
    whyChooseUs: [{ id: 1, title: 'Premium Materials', desc: 'High-quality, solid wood...', icon: 'ShieldCheck' }],
  });

  const [aboutData, setAboutData] = useState({
    title: 'Crafting Joy For Little Dreamers',
    subtitle: 'Where safety meets imagination...',
    story: 'HappyBunk was born from a simple idea...',
    image1: null,
    image2: null,
    image3: null,
  });

  const [contactData, setContactData] = useState({
    heroBadge: 'Get In Touch',
    heroTitle: "Let's Build Something",
    heroAccent: 'Amazing',
    heroSubtitle: 'Tell us about your dream furniture...',
    floatingTitle: "We're Online!",
    floatingTime: 'Response time: ~15 mins',
    methods: [
      { id: 1, title: 'Call Us', detail: '+92 300 1234567', sub: 'Mon-Sat, 9am-7pm', icon: 'Phone' },
      { id: 2, title: 'WhatsApp', detail: '+92 300 1234567', sub: 'Quick response guaranteed', icon: 'MessageCircle' },
      { id: 3, title: 'Email', detail: 'info@sskids.com', sub: "We'll reply within 24hrs", icon: 'Mail' },
    ],
  });

  const [faqData, setFaqData] = useState({
    mainTitle: 'Frequently Asked Questions',
    mainSubtitle: 'Everything you need to know about our custom order process.',
    faqs: [{ id: 1, question: 'Do you deliver outside Lahore?', answer: 'Yes, we deliver nationwide...' }],
  });

  const toggleAccordion = (section) => {
    setActiveAccordion((prev) => (prev === section ? null : section));
  };

  const moveSection = (index, direction) => {
    const newLayout = [...homeData.layout];
    if (direction === 'up' && index > 0) {
      [newLayout[index - 1], newLayout[index]] = [newLayout[index], newLayout[index - 1]];
    } else if (direction === 'down' && index < newLayout.length - 1) {
      [newLayout[index + 1], newLayout[index]] = [newLayout[index], newLayout[index + 1]];
    }
    setHomeData({ ...homeData, layout: newLayout });
  };

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const res = await fetch(`/api/content/${activePage}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!data || Object.keys(data).length === 0) return;
        if (activePage === 'home') {
          setHomeData({
            ...data,
            layout: mergeHomeLayout(data.layout).filter((s) => s.id !== 'banners'),
            heroSlides: mergeHeroSlides(data.heroSlides),
          });
        } else if (activePage === 'about') setAboutData(data);
        else if (activePage === 'contact') setContactData(data);
        else if (activePage === 'faq') setFaqData(data);
      } catch (error) {
        console.error('Error fetching content:', error);
      }
    };
    fetchContent();
  }, [activePage]);

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const token = localStorage.getItem('adminToken');
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      return data.url;
    }
    return null;
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const payloadMap = { home: homeData, about: aboutData, contact: contactData, faq: faqData };
      const res = await fetch(`/api/content/${activePage}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ data: payloadMap[activePage] || {} }),
      });
      if (res.ok) {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    } catch (error) {
      console.error('Error saving content:', error);
    }
  };

  return (
    <div className="space-y-6 relative">
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 right-0 z-50 bg-green-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2"
          >
            <CheckCircle size={20} /> Content saved successfully!
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-bg-card p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-border flex flex-col md:h-[85vh]">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 md:mb-6 pb-4 border-b border-border gap-4">
          <h2 className="text-lg md:text-xl font-bold text-text">Content Editor</h2>
          <button type="button" onClick={handleSave} className="w-full sm:w-auto px-6 py-2.5 md:py-2 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors cursor-pointer shadow-sm text-center">
            Save Changes
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-4 md:gap-8 flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
          <div className="md:w-56 flex md:flex-col gap-2 md:border-r border-border md:pr-6 overflow-x-auto md:overflow-y-auto shrink-0 pb-2 md:pb-0 custom-scrollbar hide-scrollbar-mobile whitespace-nowrap md:whitespace-normal">
            {PAGES.map((page) => (
              <button
                key={page.id}
                type="button"
                onClick={() => { setActivePage(page.id); setActiveAccordion('none'); }}
                className={`text-left px-4 py-2.5 md:py-3 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer inline-block md:block ${
                  activePage === page.id ? 'bg-primary text-white shadow-md' : 'text-text hover:bg-bg-alt'
                }`}
              >
                {page.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto pr-4 pb-12 custom-scrollbar space-y-4">
            {activePage === 'home' && (
              <HomeStructureBuilder
                homeData={homeData}
                setHomeData={setHomeData}
                activeAccordion={activeAccordion}
                toggleAccordion={toggleAccordion}
                moveSection={moveSection}
                uploadingSlideId={uploadingSlideId}
                setUploadingSlideId={setUploadingSlideId}
                uploadImage={uploadImage}
              />
            )}
            {activePage === 'about' && (
              <AboutEditor aboutData={aboutData} setAboutData={setAboutData} uploadImage={uploadImage} activeAccordion={activeAccordion} toggleAccordion={toggleAccordion} />
            )}
            {activePage === 'contact' && (
              <ContactEditor contactData={contactData} setContactData={setContactData} activeAccordion={activeAccordion} toggleAccordion={toggleAccordion} />
            )}
            {activePage === 'faq' && (
              <FaqEditor faqData={faqData} setFaqData={setFaqData} activeAccordion={activeAccordion} toggleAccordion={toggleAccordion} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContentEditorTab;
