import { useState, useEffect } from 'react';
import { Layers, ChevronDown, ChevronUp, Trash2, Plus, CheckCircle, UploadCloud, Loader2, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DEFAULT_HOME_LAYOUT, mergeHomeLayout } from '../../../utils/homeLayout';

const DEFAULT_HERO_SLIDES_ADMIN = [
  { id: 'bunk-beds', label: 'Slide 1 — Bunk Beds', image: '/images/hero/hero-1-bunk-bed.webp', headlineBefore: 'Racing Bunk Beds for ', headlineHighlight: 'Little Champions', headlineAfter: '', subtext: 'Safe, sturdy bunk beds made to order in Lahore.', shopLabel: 'Shop Bunk Beds' },
  { id: 'car-beds', label: 'Slide 2 — Car Beds', image: '/images/hero/hero-2-car-bed.webp', headlineBefore: 'Race Into ', headlineHighlight: 'Dreamland', headlineAfter: '', subtext: 'Fun car beds that make bedtime exciting.', shopLabel: 'Shop Car Beds' },
  { id: 'wardrobes', label: 'Slide 3 — Wardrobes', image: '/images/hero/hero-3-wardrobe.webp', headlineBefore: 'Fun Wardrobes ', headlineHighlight: 'Kids Love', headlineAfter: ' to Open', subtext: 'Playful designs with plenty of space for clothes and toys.', shopLabel: 'Shop Wardrobes' },
  { id: 'study-tables', label: 'Slide 4 — Study Tables', image: '/images/hero/hero-4-study-table.webp', headlineBefore: 'Study Spaces ', headlineHighlight: 'Kids Love', headlineAfter: '', subtext: 'Desks with storage that keep rooms tidy.', shopLabel: 'Shop Study Tables' },
  { id: 'babycots', label: 'Slide 5 — Babycots', image: '/images/hero/hero-5-babycot.webp', headlineBefore: 'Gentle Babycots for ', headlineHighlight: 'Sweet Sleep', headlineAfter: '', subtext: 'Non-toxic paint and rounded edges for peaceful nights.', shopLabel: 'Shop Babycots' },
];

function mergeHeroSlides(savedSlides) {
  return DEFAULT_HERO_SLIDES_ADMIN.map((def) => {
    const match = Array.isArray(savedSlides) ? savedSlides.find((s) => s.id === def.id) : null;
    return match ? { ...def, ...match, label: def.label } : { ...def };
  });
}

function ContentEditorTab() {
  const [activePage, setActivePage] = useState('home');
  const [activeAccordion, setActiveAccordion] = useState('categories'); // For sectional UI
  const [showToast, setShowToast] = useState(false);
  const [uploadingSlideId, setUploadingSlideId] = useState(null);

  const toggleAccordion = (section) => {
    setActiveAccordion(activeAccordion === section ? null : section);
  };

  // Reusable Accordion Wrapper
  const AccordionSection = ({ id, title, children }) => {
    const isOpen = activeAccordion === id;
    return (
      <div className={`border rounded-2xl overflow-hidden transition-colors duration-300 ${isOpen ? 'border-primary shadow-sm bg-bg-alt/30' : 'border-border bg-bg-card hover:border-primary/50'}`}>
        <button 
          onClick={() => toggleAccordion(id)} 
          className="w-full px-6 py-4 flex justify-between items-center focus:outline-none bg-bg-card"
        >
          <h3 className={`font-bold text-lg ${isOpen ? 'text-primary' : 'text-text'}`}>{title}</h3>
          <span className={`transform transition-transform duration-300 ${isOpen ? 'rotate-180 text-primary' : 'text-text-light'}`}>
            <ChevronDown size={20} />
          </span>
        </button>
        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }} 
              animate={{ height: 'auto', opacity: 1 }} 
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-border"
            >
              <div className="p-6">
                {children}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  // ===================== HOME PAGE STATE =====================
  const [homeData, setHomeData] = useState({
    // Dynamic Layout Engine
    layout: DEFAULT_HOME_LAYOUT,
    heroSlides: DEFAULT_HERO_SLIDES_ADMIN,
    categoriesTitle: 'Explore by Category',
    categoriesSubtitle: 'From magical car beds to functional study desks, find the perfect piece for every corner of your child\'s room.',

    whyChooseUsTitle: 'Why Parents Choose Us',
    whyChooseUsSubtitle: 'We don\'t just build furniture; we build safe, magical spaces...',
    whyChooseUs: [
      { id: 1, title: 'Premium Materials', desc: 'High-quality, solid wood...', icon: 'ShieldCheck' },
    ],
  });

  // Reorder Layout Handler
  const moveSection = (index, direction) => {
    const newLayout = [...homeData.layout];
    if (direction === 'up' && index > 0) {
      [newLayout[index - 1], newLayout[index]] = [newLayout[index], newLayout[index - 1]];
    } else if (direction === 'down' && index < newLayout.length - 1) {
      [newLayout[index + 1], newLayout[index]] = [newLayout[index], newLayout[index + 1]];
    }
    setHomeData({ ...homeData, layout: newLayout });
  };

  // ===================== ABOUT PAGE STATE =====================
  const [aboutData, setAboutData] = useState({
    title: 'Crafting Joy For Little Dreamers',
    subtitle: 'Where safety meets imagination...',
    story: 'HappyBunk was born from a simple idea...',
    image1: null, image2: null, image3: null
  });

  // ===================== CONTACT PAGE STATE =====================
  const [contactData, setContactData] = useState({
    heroBadge: 'Get In Touch',
    heroTitle: 'Let\'s Build Something',
    heroAccent: 'Amazing',
    heroSubtitle: 'Tell us about your dream furniture...',
    floatingTitle: 'We\'re Online!',
    floatingTime: 'Response time: ~15 mins',
    methods: [
      { id: 1, title: 'Call Us', detail: '+92 300 1234567', sub: 'Mon-Sat, 9am-7pm', icon: 'Phone' },
      { id: 2, title: 'WhatsApp', detail: '+92 300 1234567', sub: 'Quick response guaranteed', icon: 'MessageCircle' },
      { id: 3, title: 'Email', detail: 'info@sskids.com', sub: 'We\'ll reply within 24hrs', icon: 'Mail' }
    ]
  });

  // ===================== FAQ PAGE STATE =====================
  const [faqData, setFaqData] = useState({
    mainTitle: 'Frequently Asked Questions',
    mainSubtitle: 'Everything you need to know about our custom order process.',
    faqs: [
      { id: 1, question: 'Do you deliver outside Lahore?', answer: 'Yes, we deliver nationwide...' }
    ]
  });

  useEffect(() => {
    fetchContent();
  }, [activePage]);

  const fetchContent = async () => {
    try {
      const res = await fetch(`/api/content/${activePage}`);
      if (res.ok) {
        const data = await res.json();
        if (data && Object.keys(data).length > 0) {
          if (activePage === 'home') {
            setHomeData({
              ...data,
              layout: mergeHomeLayout(data.layout).filter((s) => s.id !== 'banners'),
              heroSlides: mergeHeroSlides(data.heroSlides),
            });
          }
          else if (activePage === 'about') setAboutData(data);
          else if (activePage === 'contact') setContactData(data);
          else if (activePage === 'faq') setFaqData(data);
        }
      }
    } catch (error) {
      console.error('Error fetching content:', error);
    }
  };

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const token = localStorage.getItem('adminToken');
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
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
      let payload = {};
      if (activePage === 'home') payload = homeData;
      else if (activePage === 'about') payload = aboutData;
      else if (activePage === 'contact') payload = contactData;
      else if (activePage === 'faq') payload = faqData;

      const res = await fetch(`/api/content/${activePage}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: payload })
      });
      if (res.ok) {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    } catch (error) {
      console.error('Error saving content:', error);
    }
  };

  const pages = [
    { id: 'home', label: 'Home Page' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact Us' },
    { id: 'faq', label: 'FAQs Page' },
  ];

  return (
    <div className="space-y-6 relative">
      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 right-0 z-50 bg-green-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2"
          >
            <CheckCircle size={20} /> Content saved successfully!
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-bg-card p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-border flex flex-col md:h-[85vh]">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 md:mb-6 pb-4 border-b border-border gap-4">
          <h2 className="text-lg md:text-xl font-bold text-text">Content Editor</h2>
          <button onClick={handleSave} className="w-full sm:w-auto px-6 py-2.5 md:py-2 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors cursor-pointer shadow-sm text-center">
            Save Changes
          </button>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 md:gap-8 flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
          {/* Menu - Horizontal scroll on mobile, Vertical list on desktop */}
          <div className="md:w-56 flex md:flex-col gap-2 md:border-r border-border md:pr-6 overflow-x-auto md:overflow-y-auto shrink-0 pb-2 md:pb-0 custom-scrollbar hide-scrollbar-mobile whitespace-nowrap md:whitespace-normal">
            {pages.map(page => (
              <button
                key={page.id}
                onClick={() => {
                  setActivePage(page.id);
                  setActiveAccordion('none'); // reset accordion on page change
                }}
                className={`text-left px-4 py-2.5 md:py-3 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer inline-block md:block ${
                  activePage === page.id ? 'bg-primary text-white shadow-md' : 'text-text hover:bg-bg-alt'
                }`}
              >
                {page.label}
              </button>
            ))}
          </div>

          {/* Editor Area (Sectional UI) */}
          <div className="flex-1 overflow-y-auto pr-4 pb-12 custom-scrollbar space-y-4">
            
            {/* ===================== HOME PAGE ===================== */}
            {activePage === 'home' && (
              <div className="space-y-4 max-w-4xl">
                
                {/* 🚀 DYNAMIC LAYOUT BUILDER */}
                <div className="bg-primary/5 p-6 rounded-2xl border-2 border-primary/20 mb-8">
                  <h3 className="font-bold text-lg text-primary mb-2 flex items-center gap-2">
                    <Layers size={20} /> Page Structure Builder
                  </h3>
                  <p className="text-sm text-text-light mb-4">Reorder sections using arrows, or toggle visibility to hide them from the website.</p>
                  
                  <div className="space-y-2">
                    {homeData.layout.map((section, index) => (
                      <div key={section.id} className="flex items-center justify-between bg-bg-card p-3 rounded-xl border border-border shadow-sm">
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => setHomeData({...homeData, layout: homeData.layout.map(s => s.id === section.id ? {...s, visible: !s.visible} : s)})}
                            className={`w-12 h-6 rounded-full relative transition-colors ${section.visible ? 'bg-green-500' : 'bg-border'}`}
                          >
                            <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all ${section.visible ? 'left-6' : 'left-0.5'}`}></div>
                          </button>
                          <span className={`font-bold text-sm ${section.visible ? 'text-text' : 'text-text-light line-through'}`}>{section.name}</span>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => moveSection(index, 'up')} disabled={index === 0} className="w-8 h-8 rounded bg-bg-alt flex items-center justify-center hover:bg-border disabled:opacity-30 disabled:cursor-not-allowed text-sm"><ChevronUp size={16} /></button>
                          <button onClick={() => moveSection(index, 'down')} disabled={index === homeData.layout.length - 1} className="w-8 h-8 rounded bg-bg-alt flex items-center justify-center hover:bg-border disabled:opacity-30 disabled:cursor-not-allowed text-sm"><ChevronDown size={16} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* The sections in mapped layout order */}
                {homeData.layout.map((section) => (
                  <div key={`edit-${section.id}`} className={!section.visible ? 'opacity-50' : ''}>
                    
                    {section.id === 'hero' && (
                      <AccordionSection id="hero" title="Hero Slider (5 Slides)">
                        <p className="text-xs text-text-light mb-4">
                          Upload new banner images (16:9 recommended, WebP/JPG/PNG) and edit slide text. Click &quot;Save Changes&quot; at top right after editing.
                        </p>
                        <div className="space-y-4">
                          {(homeData.heroSlides || DEFAULT_HERO_SLIDES_ADMIN).map((slide) => {
                            const defaultSlide = DEFAULT_HERO_SLIDES_ADMIN.find((d) => d.id === slide.id);
                            const isUploading = uploadingSlideId === slide.id;
                            return (
                              <div key={slide.id} className="bg-bg-card p-4 rounded-xl border border-border space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4 className="font-bold text-sm text-text">{slide.label || slide.id}</h4>
                                  {defaultSlide && slide.image !== defaultSlide.image && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setHomeData((prev) => ({
                                          ...prev,
                                          heroSlides: (prev.heroSlides || DEFAULT_HERO_SLIDES_ADMIN).map((s) =>
                                            s.id === slide.id ? { ...s, image: defaultSlide.image } : s
                                          ),
                                        }))
                                      }
                                      className="text-xs font-semibold text-slate-600 hover:text-primary flex items-center gap-1 cursor-pointer"
                                    >
                                      <RotateCcw size={13} /> Reset default image
                                    </button>
                                  )}
                                </div>

                                <div className="flex flex-col sm:flex-row gap-3 items-start">
                                  <div className="w-full sm:w-44 aspect-video rounded-lg overflow-hidden bg-bg-alt border border-border shrink-0">
                                    <img
                                      src={slide.image || defaultSlide?.image}
                                      alt={slide.label || slide.id}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="flex-1 w-full space-y-2">
                                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-xs font-bold cursor-pointer transition-colors">
                                      {isUploading ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />}
                                      <span>{isUploading ? 'Uploading...' : 'Upload New Image'}</span>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        disabled={isUploading}
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
                                          setUploadingSlideId(slide.id);
                                          try {
                                            const url = await uploadImage(file);
                                            if (url) {
                                              setHomeData((prev) => ({
                                                ...prev,
                                                heroSlides: (prev.heroSlides || DEFAULT_HERO_SLIDES_ADMIN).map((s) =>
                                                  s.id === slide.id ? { ...s, image: url } : s
                                                ),
                                              }));
                                            }
                                          } finally {
                                            setUploadingSlideId(null);
                                            e.target.value = '';
                                          }
                                        }}
                                      />
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="Headline (before highlight)"
                                      value={slide.headlineBefore || ''}
                                      onChange={(e) =>
                                        setHomeData((prev) => ({
                                          ...prev,
                                          heroSlides: (prev.heroSlides || DEFAULT_HERO_SLIDES_ADMIN).map((s) =>
                                            s.id === slide.id ? { ...s, headlineBefore: e.target.value } : s
                                          ),
                                        }))
                                      }
                                      className="w-full px-3 py-1.5 rounded-lg bg-bg-alt border border-border text-xs font-medium outline-none focus:border-primary"
                                    />
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      <input
                                        type="text"
                                        placeholder="Highlighted word (sky blue)"
                                        value={slide.headlineHighlight || ''}
                                        onChange={(e) =>
                                          setHomeData((prev) => ({
                                            ...prev,
                                            heroSlides: (prev.heroSlides || DEFAULT_HERO_SLIDES_ADMIN).map((s) =>
                                              s.id === slide.id ? { ...s, headlineHighlight: e.target.value } : s
                                            ),
                                          }))
                                        }
                                        className="w-full px-3 py-1.5 rounded-lg bg-bg-alt border border-border text-xs font-medium outline-none focus:border-primary"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Button Label"
                                        value={slide.shopLabel || ''}
                                        onChange={(e) =>
                                          setHomeData((prev) => ({
                                            ...prev,
                                            heroSlides: (prev.heroSlides || DEFAULT_HERO_SLIDES_ADMIN).map((s) =>
                                              s.id === slide.id ? { ...s, shopLabel: e.target.value } : s
                                            ),
                                          }))
                                        }
                                        className="w-full px-3 py-1.5 rounded-lg bg-bg-alt border border-border text-xs font-medium outline-none focus:border-primary"
                                      />
                                    </div>
                                    <input
                                      type="text"
                                      placeholder="Subtext"
                                      value={slide.subtext || ''}
                                      onChange={(e) =>
                                        setHomeData((prev) => ({
                                          ...prev,
                                          heroSlides: (prev.heroSlides || DEFAULT_HERO_SLIDES_ADMIN).map((s) =>
                                            s.id === slide.id ? { ...s, subtext: e.target.value } : s
                                          ),
                                        }))
                                      }
                                      className="w-full px-3 py-1.5 rounded-lg bg-bg-alt border border-border text-xs outline-none focus:border-primary"
                                    />
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </AccordionSection>
                    )}

                    {section.id === 'categories' && (
                      <AccordionSection id="categories" title={section.name}>
                        <input type="text" placeholder="Section Title" value={homeData.categoriesTitle} onChange={e => setHomeData({...homeData, categoriesTitle: e.target.value})} className="w-full px-4 py-2 mb-3 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary font-bold" />
                        <textarea rows="2" placeholder="Section Subtitle" value={homeData.categoriesSubtitle} onChange={e => setHomeData({...homeData, categoriesSubtitle: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary resize-none"></textarea>
                        <p className="text-xs text-text-light mt-3">Category cards and images are managed in the Categories tab.</p>
                      </AccordionSection>
                    )}

                    {section.id === 'why' && (
                      <AccordionSection id="why" title={section.name}>
                        <input type="text" placeholder="Section Title" value={homeData.whyChooseUsTitle} onChange={e => setHomeData({...homeData, whyChooseUsTitle: e.target.value})} className="w-full px-4 py-2 mb-3 rounded-xl bg-bg-alt border border-border outline-none font-bold" />
                        <textarea rows="2" placeholder="Section Subtitle" value={homeData.whyChooseUsSubtitle} onChange={e => setHomeData({...homeData, whyChooseUsSubtitle: e.target.value})} className="w-full px-4 py-2 mb-4 rounded-xl bg-bg-alt border border-border outline-none resize-none"></textarea>
                        <div className="flex justify-end mb-4">
                          <button onClick={() => setHomeData({...homeData, whyChooseUs: [...homeData.whyChooseUs, { id: Date.now(), title: 'New Point', desc: '', icon: 'Sparkles' }]})} className="text-sm font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-1"><Plus size={16}/> Add Point</button>
                        </div>
                        <div className="space-y-3">
                          {homeData.whyChooseUs.map(p => (
                            <div key={p.id} className="bg-bg-card p-3 rounded-xl border border-border flex gap-3 items-start relative group">
                              <button onClick={() => setHomeData({...homeData, whyChooseUs: homeData.whyChooseUs.filter(x => x.id !== p.id)})} className="absolute top-2 right-2 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                              <input type="text" value={p.icon} onChange={e => setHomeData({...homeData, whyChooseUs: homeData.whyChooseUs.map(x => x.id === p.id ? {...x, icon: e.target.value} : x)})} className="w-12 h-12 text-center bg-bg-alt rounded-xl text-xs font-bold border border-border outline-none" title="Lucide Icon Name" />
                              <div className="flex-1">
                                <input type="text" placeholder="Title" value={p.title} onChange={e => setHomeData({...homeData, whyChooseUs: homeData.whyChooseUs.map(x => x.id === p.id ? {...x, title: e.target.value} : x)})} className="w-full px-2 py-1 bg-bg-alt rounded-lg mb-1.5 text-sm font-bold border border-border outline-none" />
                                <input type="text" placeholder="Point Description" value={p.desc} onChange={e => setHomeData({...homeData, whyChooseUs: homeData.whyChooseUs.map(x => x.id === p.id ? {...x, desc: e.target.value} : x)})} className="w-full px-2 py-1.5 bg-bg-alt rounded-lg text-sm border border-border outline-none" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </AccordionSection>
                    )}

                    {section.id === 'featured' && (
                      <AccordionSection id="featured" title={section.name}>
                        <div className="bg-bg-alt/50 p-4 rounded-xl border border-border text-center">
                          <p className="text-sm text-text-light">This section automatically pulls products marked as "Featured" from the Products Database.</p>
                          <p className="text-sm text-text-light font-bold mt-2">To manage these items, please go to the "Products" tab.</p>
                        </div>
                      </AccordionSection>
                    )}

                    {(section.id === 'newArrivals' || section.id === 'bestSellers') && (
                      <AccordionSection id={section.id} title={section.name}>
                        <div className="bg-bg-alt/50 p-4 rounded-xl border border-border text-center">
                          <p className="text-sm text-text-light">
                            This section automatically displays up to 8 newest products tagged with &quot;{section.id === 'newArrivals' ? 'New Arrival' : 'Best Seller'}&quot;.
                          </p>
                          <p className="text-sm text-text-light font-bold mt-2">To assign badges to products, please go to the &quot;Products&quot; tab.</p>
                        </div>
                      </AccordionSection>
                    )}

                    {section.id === 'testimonials' && (
                      <AccordionSection id="testimonials_home" title={section.name}>
                        <div className="bg-bg-alt/50 p-4 rounded-xl border border-border text-center">
                          <p className="text-sm text-text-light">Testimonials are managed globally.</p>
                          <p className="text-sm text-text-light font-bold mt-2">To edit them, please use the "Testimonials (Global)" page from the left menu.</p>
                        </div>
                      </AccordionSection>
                    )}

                    {section.id === 'faq' && (
                      <AccordionSection id="faq_home" title={section.name}>
                        <div className="bg-bg-alt/50 p-4 rounded-xl border border-border text-center">
                          <p className="text-sm text-text-light">FAQs are managed globally.</p>
                          <p className="text-sm text-text-light font-bold mt-2">To edit them, please use the "FAQs Page" from the left menu.</p>
                        </div>
                      </AccordionSection>
                    )}

                    {section.id === 'whatsappStrip' && (
                      <AccordionSection id="whatsappStrip" title={section.name}>
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="Heading (e.g. Have a question about a product?)"
                            value={homeData.whatsappStripTitle ?? 'Have a question about a product?'}
                            onChange={e => setHomeData({ ...homeData, whatsappStripTitle: e.target.value })}
                            className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary font-bold"
                          />
                          <input
                            type="text"
                            placeholder="Short subtitle (e.g. Chat with us on WhatsApp.)"
                            value={homeData.whatsappStripSubtitle ?? 'Chat with us on WhatsApp.'}
                            onChange={e => setHomeData({ ...homeData, whatsappStripSubtitle: e.target.value })}
                            className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary"
                          />
                          <input
                            type="text"
                            placeholder="Button text (e.g. Chat on WhatsApp)"
                            value={homeData.whatsappStripButton ?? 'Chat on WhatsApp'}
                            onChange={e => setHomeData({ ...homeData, whatsappStripButton: e.target.value })}
                            className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary"
                          />
                          <p className="text-xs text-text-light">Uses your WhatsApp number from Settings automatically.</p>
                        </div>
                      </AccordionSection>
                    )}

                  </div>
                ))}

              </div>
            )}

            {/* ===================== ABOUT PAGE ===================== */}
            {activePage === 'about' && (
              <div className="space-y-4 max-w-4xl">
                <AccordionSection id="aboutHero" title="Hero & Story">
                  <div className="space-y-4">
                    <input type="text" placeholder="Title" value={aboutData.title} onChange={e => setAboutData({...aboutData, title: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-bg-alt border border-border font-bold outline-none focus:border-primary" />
                    <input type="text" placeholder="Subtitle" value={aboutData.subtitle} onChange={e => setAboutData({...aboutData, subtitle: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary" />
                    <textarea rows="4" placeholder="Our Story" value={aboutData.story} onChange={e => setAboutData({...aboutData, story: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-bg-alt border border-border resize-none outline-none focus:border-primary"></textarea>
                  </div>
                </AccordionSection>

                <AccordionSection id="aboutImages" title="Image Gallery (3 Sections)">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {[1, 2, 3].map((num) => (
                      <div key={num} className="h-40 border-2 border-dashed border-border rounded-xl flex items-center justify-center relative hover:border-primary bg-bg-alt overflow-hidden cursor-pointer transition-colors group">
                        {aboutData[`image${num}`] ? (
                          <img src={aboutData[`image${num}`]} className="w-full h-full object-cover" alt={`Img ${num}`} />
                        ) : (
                          <span className="text-sm font-bold text-text-light group-hover:text-primary transition-colors">Upload Image {num}</span>
                        )}
                        <input type="file" onChange={async (e) => { if(e.target.files[0]) { const url = await uploadImage(e.target.files[0]); if(url) setAboutData({...aboutData, [`image${num}`]: url}); } }} className="absolute inset-0 opacity-0 cursor-pointer" />
                      </div>
                    ))}
                  </div>
                </AccordionSection>
              </div>
            )}

            {/* ===================== CONTACT PAGE ===================== */}
            {activePage === 'contact' && (
              <div className="space-y-4 max-w-4xl">
                <AccordionSection id="contactHero" title="1. Hero Section & Notice">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input type="text" placeholder="Hero Badge" value={contactData.heroBadge} onChange={e => setContactData({...contactData, heroBadge: e.target.value})} className="px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none text-sm font-bold uppercase text-primary focus:border-primary" />
                    <input type="text" placeholder="Hero Accent Word (e.g. Amazing)" value={contactData.heroAccent} onChange={e => setContactData({...contactData, heroAccent: e.target.value})} className="px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none text-sm font-bold text-accent focus:border-primary" />
                    <input type="text" placeholder="Hero Title" value={contactData.heroTitle} onChange={e => setContactData({...contactData, heroTitle: e.target.value})} className="sm:col-span-2 px-4 py-3 rounded-xl bg-bg-alt border border-border outline-none font-bold text-lg focus:border-primary" />
                    <textarea rows="2" placeholder="Hero Subtitle" value={contactData.heroSubtitle} onChange={e => setContactData({...contactData, heroSubtitle: e.target.value})} className="sm:col-span-2 px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none resize-none focus:border-primary"></textarea>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-border">
                    <div className="sm:col-span-2 mb-2"><h4 className="font-bold text-text-light text-sm">Floating Status Card</h4></div>
                    <input type="text" placeholder="Floating Card Title" value={contactData.floatingTitle} onChange={e => setContactData({...contactData, floatingTitle: e.target.value})} className="px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none font-bold focus:border-primary" />
                    <input type="text" placeholder="Response Time" value={contactData.floatingTime} onChange={e => setContactData({...contactData, floatingTime: e.target.value})} className="px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none text-sm focus:border-primary" />
                  </div>
                </AccordionSection>

                <AccordionSection id="contactMethods" title="2. Support Methods (Cards)">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {contactData.methods.map(m => (
                      <div key={m.id} className="bg-bg-card p-4 rounded-xl border border-border hover:border-primary transition-colors">
                        <input type="text" value={m.icon} onChange={e => setContactData({...contactData, methods: contactData.methods.map(x => x.id === m.id ? {...x, icon: e.target.value} : x)})} className="w-12 h-12 text-center bg-bg-alt rounded-xl text-xs font-bold mb-4 border border-border outline-none" title="Lucide Icon Name" />
                        <input type="text" placeholder="Title" value={m.title} onChange={e => setContactData({...contactData, methods: contactData.methods.map(x => x.id === m.id ? {...x, title: e.target.value} : x)})} className="w-full font-bold text-sm bg-bg-alt px-3 py-2 rounded-lg mb-2 border border-border outline-none" />
                        <input type="text" placeholder="Detail (Phone/Email)" value={m.detail} onChange={e => setContactData({...contactData, methods: contactData.methods.map(x => x.id === m.id ? {...x, detail: e.target.value} : x)})} className="w-full text-sm text-primary font-bold bg-bg-alt px-3 py-2 rounded-lg mb-2 border border-border outline-none" />
                        <input type="text" placeholder="Subtext" value={m.sub} onChange={e => setContactData({...contactData, methods: contactData.methods.map(x => x.id === m.id ? {...x, sub: e.target.value} : x)})} className="w-full text-xs text-text-light bg-bg-alt px-3 py-2 rounded-lg border border-border outline-none" />
                      </div>
                    ))}
                  </div>
                </AccordionSection>
              </div>
            )}

            {/* ===================== FAQ PAGE ===================== */}
            {activePage === 'faq' && (
              <div className="space-y-4 max-w-4xl">
                <AccordionSection id="faqHeader" title="Page Header">
                  <div className="space-y-4">
                    <input type="text" value={faqData.mainTitle} onChange={e => setFaqData({...faqData, mainTitle: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-bg-alt border border-border outline-none font-bold text-lg focus:border-primary" />
                    <textarea rows="2" value={faqData.mainSubtitle} onChange={e => setFaqData({...faqData, mainSubtitle: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-bg-alt border border-border outline-none resize-none focus:border-primary"></textarea>
                  </div>
                </AccordionSection>

                <AccordionSection id="faqQuestions" title="Questions & Answers">
                  <div className="flex justify-end mb-4">
                    <button onClick={() => setFaqData({...faqData, faqs: [...faqData.faqs, { id: Date.now(), question: '', answer: '' }]})} className="text-primary font-bold text-sm bg-primary/10 px-4 py-1.5 rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-1"><Plus size={16}/> Add FAQ</button>
                  </div>
                  <div className="space-y-4">
                    {faqData.faqs.map((faq, index) => (
                      <div key={faq.id} className="bg-bg-card p-4 rounded-xl border border-border relative group">
                        <button onClick={() => setFaqData({...faqData, faqs: faqData.faqs.filter(f => f.id !== faq.id)})} className="absolute top-4 right-4 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                        <input type="text" placeholder={`Question ${index + 1}`} value={faq.question} onChange={e => setFaqData({...faqData, faqs: faqData.faqs.map(f => f.id === faq.id ? { ...f, question: e.target.value } : f)})} className="w-full px-4 py-2.5 rounded-lg bg-bg-alt border border-border outline-none focus:border-primary font-bold mb-3 text-sm pr-10" />
                        <textarea rows="3" placeholder="Answer..." value={faq.answer} onChange={e => setFaqData({...faqData, faqs: faqData.faqs.map(f => f.id === faq.id ? { ...f, answer: e.target.value } : f)})} className="w-full px-4 py-2.5 rounded-lg bg-bg-alt border border-border outline-none focus:border-primary resize-none text-sm"></textarea>
                      </div>
                    ))}
                  </div>
                </AccordionSection>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default ContentEditorTab;
