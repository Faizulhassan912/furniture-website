import { Layers, ChevronDown, ChevronUp, Trash2, Plus } from 'lucide-react';
import AccordionSection from './AccordionSection';
import HeroSlidesEditor from './HeroSlidesEditor';

function HomeStructureBuilder({
  homeData,
  setHomeData,
  activeAccordion,
  toggleAccordion,
  moveSection,
  uploadingSlideId,
  setUploadingSlideId,
  uploadImage,
}) {
  const accProps = { activeAccordion, onToggle: toggleAccordion };

  return (
    <div className="space-y-4 max-w-4xl">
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
                  type="button"
                  onClick={() =>
                    setHomeData({
                      ...homeData,
                      layout: homeData.layout.map((s) => (s.id === section.id ? { ...s, visible: !s.visible } : s)),
                    })
                  }
                  className={`w-12 h-6 rounded-full relative transition-colors ${section.visible ? 'bg-green-500' : 'bg-border'}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all ${section.visible ? 'left-6' : 'left-0.5'}`} />
                </button>
                <span className={`font-bold text-sm ${section.visible ? 'text-text' : 'text-text-light line-through'}`}>{section.name}</span>
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => moveSection(index, 'up')} disabled={index === 0} className="w-8 h-8 rounded bg-bg-alt flex items-center justify-center hover:bg-border disabled:opacity-30 disabled:cursor-not-allowed text-sm"><ChevronUp size={16} /></button>
                <button type="button" onClick={() => moveSection(index, 'down')} disabled={index === homeData.layout.length - 1} className="w-8 h-8 rounded bg-bg-alt flex items-center justify-center hover:bg-border disabled:opacity-30 disabled:cursor-not-allowed text-sm"><ChevronDown size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {homeData.layout.map((section) => (
        <div key={`edit-${section.id}`} className={!section.visible ? 'opacity-50' : ''}>
          {section.id === 'hero' && (
            <AccordionSection id="hero" title="Hero Slider (5 Slides)" {...accProps}>
              <HeroSlidesEditor
                homeData={homeData}
                setHomeData={setHomeData}
                uploadingSlideId={uploadingSlideId}
                setUploadingSlideId={setUploadingSlideId}
                uploadImage={uploadImage}
              />
            </AccordionSection>
          )}

          {section.id === 'categories' && (
            <AccordionSection id="categories" title={section.name} {...accProps}>
              <input type="text" placeholder="Section Title" value={homeData.categoriesTitle} onChange={(e) => setHomeData({ ...homeData, categoriesTitle: e.target.value })} className="w-full px-4 py-2 mb-3 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary font-bold" />
              <textarea rows="2" placeholder="Section Subtitle" value={homeData.categoriesSubtitle} onChange={(e) => setHomeData({ ...homeData, categoriesSubtitle: e.target.value })} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary resize-none" />
              <p className="text-xs text-text-light mt-3">Category cards and images are managed in the Categories tab.</p>
            </AccordionSection>
          )}

          {section.id === 'why' && (
            <AccordionSection id="why" title={section.name} {...accProps}>
              <input type="text" placeholder="Section Title" value={homeData.whyChooseUsTitle} onChange={(e) => setHomeData({ ...homeData, whyChooseUsTitle: e.target.value })} className="w-full px-4 py-2 mb-3 rounded-xl bg-bg-alt border border-border outline-none font-bold" />
              <textarea rows="2" placeholder="Section Subtitle" value={homeData.whyChooseUsSubtitle} onChange={(e) => setHomeData({ ...homeData, whyChooseUsSubtitle: e.target.value })} className="w-full px-4 py-2 mb-4 rounded-xl bg-bg-alt border border-border outline-none resize-none" />
              <div className="flex justify-end mb-4">
                <button type="button" onClick={() => setHomeData({ ...homeData, whyChooseUs: [...homeData.whyChooseUs, { id: Date.now(), title: 'New Point', desc: '', icon: 'Sparkles' }] })} className="text-sm font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-1"><Plus size={16} /> Add Point</button>
              </div>
              <div className="space-y-3">
                {homeData.whyChooseUs.map((p) => (
                  <div key={p.id} className="bg-bg-card p-3 rounded-xl border border-border flex gap-3 items-start relative group">
                    <button type="button" onClick={() => setHomeData({ ...homeData, whyChooseUs: homeData.whyChooseUs.filter((x) => x.id !== p.id) })} className="absolute top-2 right-2 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                    <input type="text" value={p.icon} onChange={(e) => setHomeData({ ...homeData, whyChooseUs: homeData.whyChooseUs.map((x) => (x.id === p.id ? { ...x, icon: e.target.value } : x)) })} className="w-12 h-12 text-center bg-bg-alt rounded-xl text-xs font-bold border border-border outline-none" title="Lucide Icon Name" />
                    <div className="flex-1">
                      <input type="text" placeholder="Title" value={p.title} onChange={(e) => setHomeData({ ...homeData, whyChooseUs: homeData.whyChooseUs.map((x) => (x.id === p.id ? { ...x, title: e.target.value } : x)) })} className="w-full px-2 py-1 bg-bg-alt rounded-lg mb-1.5 text-sm font-bold border border-border outline-none" />
                      <input type="text" placeholder="Point Description" value={p.desc} onChange={(e) => setHomeData({ ...homeData, whyChooseUs: homeData.whyChooseUs.map((x) => (x.id === p.id ? { ...x, desc: e.target.value } : x)) })} className="w-full px-2 py-1.5 bg-bg-alt rounded-lg text-sm border border-border outline-none" />
                    </div>
                  </div>
                ))}
              </div>
            </AccordionSection>
          )}

          {section.id === 'featured' && (
            <AccordionSection id="featured" title={section.name} {...accProps}>
              <div className="bg-bg-alt/50 p-4 rounded-xl border border-border text-center">
                <p className="text-sm text-text-light">This section automatically pulls products marked as &quot;Featured&quot; from the Products Database.</p>
                <p className="text-sm text-text-light font-bold mt-2">To manage these items, please go to the &quot;Products&quot; tab.</p>
              </div>
            </AccordionSection>
          )}

          {(section.id === 'newArrivals' || section.id === 'bestSellers') && (
            <AccordionSection id={section.id} title={section.name} {...accProps}>
              <div className="bg-bg-alt/50 p-4 rounded-xl border border-border text-center">
                <p className="text-sm text-text-light">
                  This section automatically displays up to 8 newest products tagged with &quot;{section.id === 'newArrivals' ? 'New Arrival' : 'Best Seller'}&quot;.
                </p>
                <p className="text-sm text-text-light font-bold mt-2">To assign badges to products, please go to the &quot;Products&quot; tab.</p>
              </div>
            </AccordionSection>
          )}

          {section.id === 'testimonials' && (
            <AccordionSection id="testimonials_home" title={section.name} {...accProps}>
              <div className="bg-bg-alt/50 p-4 rounded-xl border border-border text-center">
                <p className="text-sm text-text-light">Testimonials are managed globally.</p>
                <p className="text-sm text-text-light font-bold mt-2">To edit them, please use the &quot;Testimonials (Global)&quot; page from the left menu.</p>
              </div>
            </AccordionSection>
          )}

          {section.id === 'faq' && (
            <AccordionSection id="faq_home" title={section.name} {...accProps}>
              <div className="bg-bg-alt/50 p-4 rounded-xl border border-border text-center">
                <p className="text-sm text-text-light">FAQs are managed globally.</p>
                <p className="text-sm text-text-light font-bold mt-2">To edit them, please use the &quot;FAQs Page&quot; from the left menu.</p>
              </div>
            </AccordionSection>
          )}

          {section.id === 'whatsappStrip' && (
            <AccordionSection id="whatsappStrip" title={section.name} {...accProps}>
              <div className="space-y-3">
                <input type="text" placeholder="Heading (e.g. Have a question about a product?)" value={homeData.whatsappStripTitle ?? 'Have a question about a product?'} onChange={(e) => setHomeData({ ...homeData, whatsappStripTitle: e.target.value })} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary font-bold" />
                <input type="text" placeholder="Short subtitle (e.g. Chat with us on WhatsApp.)" value={homeData.whatsappStripSubtitle ?? 'Chat with us on WhatsApp.'} onChange={(e) => setHomeData({ ...homeData, whatsappStripSubtitle: e.target.value })} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary" />
                <input type="text" placeholder="Button text (e.g. Chat on WhatsApp)" value={homeData.whatsappStripButton ?? 'Chat on WhatsApp'} onChange={(e) => setHomeData({ ...homeData, whatsappStripButton: e.target.value })} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary" />
                <p className="text-xs text-text-light">Uses your WhatsApp number from Settings automatically.</p>
              </div>
            </AccordionSection>
          )}
        </div>
      ))}
    </div>
  );
}

export default HomeStructureBuilder;
