import { Trash2, Plus } from 'lucide-react';
import AccordionSection from './AccordionSection';

export function AboutEditor({ aboutData, setAboutData, uploadImage, activeAccordion, toggleAccordion }) {
  const accProps = { activeAccordion, onToggle: toggleAccordion };
  return (
    <div className="space-y-4 max-w-4xl">
      <AccordionSection id="aboutHero" title="Hero & Story" {...accProps}>
        <div className="space-y-4">
          <input type="text" placeholder="Title" value={aboutData.title} onChange={(e) => setAboutData({ ...aboutData, title: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-bg-alt border border-border font-bold outline-none focus:border-primary" />
          <input type="text" placeholder="Subtitle" value={aboutData.subtitle} onChange={(e) => setAboutData({ ...aboutData, subtitle: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary" />
          <textarea rows="4" placeholder="Our Story" value={aboutData.story} onChange={(e) => setAboutData({ ...aboutData, story: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-bg-alt border border-border resize-none outline-none focus:border-primary" />
        </div>
      </AccordionSection>

      <AccordionSection id="aboutImages" title="Image Gallery (3 Sections)" {...accProps}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[1, 2, 3].map((num) => (
            <div key={num} className="h-40 border-2 border-dashed border-border rounded-xl flex items-center justify-center relative hover:border-primary bg-bg-alt overflow-hidden cursor-pointer transition-colors group">
              {aboutData[`image${num}`] ? (
                <img src={aboutData[`image${num}`]} className="w-full h-full object-cover" alt={`Img ${num}`} />
              ) : (
                <span className="text-sm font-bold text-text-light group-hover:text-primary transition-colors">Upload Image {num}</span>
              )}
              <input
                type="file"
                onChange={async (e) => {
                  if (e.target.files[0]) {
                    const url = await uploadImage(e.target.files[0]);
                    if (url) setAboutData({ ...aboutData, [`image${num}`]: url });
                  }
                }}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>
          ))}
        </div>
      </AccordionSection>
    </div>
  );
}

export function ContactEditor({ contactData, setContactData, activeAccordion, toggleAccordion }) {
  const accProps = { activeAccordion, onToggle: toggleAccordion };
  const updateMethod = (id, patch) =>
    setContactData({
      ...contactData,
      methods: contactData.methods.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    });

  return (
    <div className="space-y-4 max-w-4xl">
      <AccordionSection id="contactHero" title="1. Hero Section & Notice" {...accProps}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="text" placeholder="Hero Badge" value={contactData.heroBadge} onChange={(e) => setContactData({ ...contactData, heroBadge: e.target.value })} className="px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none text-sm font-bold uppercase text-primary focus:border-primary" />
          <input type="text" placeholder="Hero Accent Word (e.g. Amazing)" value={contactData.heroAccent} onChange={(e) => setContactData({ ...contactData, heroAccent: e.target.value })} className="px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none text-sm font-bold text-accent focus:border-primary" />
          <input type="text" placeholder="Hero Title" value={contactData.heroTitle} onChange={(e) => setContactData({ ...contactData, heroTitle: e.target.value })} className="sm:col-span-2 px-4 py-3 rounded-xl bg-bg-alt border border-border outline-none font-bold text-lg focus:border-primary" />
          <textarea rows="2" placeholder="Hero Subtitle" value={contactData.heroSubtitle} onChange={(e) => setContactData({ ...contactData, heroSubtitle: e.target.value })} className="sm:col-span-2 px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none resize-none focus:border-primary" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-border">
          <div className="sm:col-span-2 mb-2"><h4 className="font-bold text-text-light text-sm">Floating Status Card</h4></div>
          <input type="text" placeholder="Floating Card Title" value={contactData.floatingTitle} onChange={(e) => setContactData({ ...contactData, floatingTitle: e.target.value })} className="px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none font-bold focus:border-primary" />
          <input type="text" placeholder="Response Time" value={contactData.floatingTime} onChange={(e) => setContactData({ ...contactData, floatingTime: e.target.value })} className="px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none text-sm focus:border-primary" />
        </div>
      </AccordionSection>

      <AccordionSection id="contactMethods" title="2. Support Methods (Cards)" {...accProps}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {contactData.methods.map((m) => (
            <div key={m.id} className="bg-bg-card p-4 rounded-xl border border-border hover:border-primary transition-colors">
              <input type="text" value={m.icon} onChange={(e) => updateMethod(m.id, { icon: e.target.value })} className="w-12 h-12 text-center bg-bg-alt rounded-xl text-xs font-bold mb-4 border border-border outline-none" title="Lucide Icon Name" />
              <input type="text" placeholder="Title" value={m.title} onChange={(e) => updateMethod(m.id, { title: e.target.value })} className="w-full font-bold text-sm bg-bg-alt px-3 py-2 rounded-lg mb-2 border border-border outline-none" />
              <input type="text" placeholder="Detail (Phone/Email)" value={m.detail} onChange={(e) => updateMethod(m.id, { detail: e.target.value })} className="w-full text-sm text-primary font-bold bg-bg-alt px-3 py-2 rounded-lg mb-2 border border-border outline-none" />
              <input type="text" placeholder="Subtext" value={m.sub} onChange={(e) => updateMethod(m.id, { sub: e.target.value })} className="w-full text-xs text-text-light bg-bg-alt px-3 py-2 rounded-lg border border-border outline-none" />
            </div>
          ))}
        </div>
      </AccordionSection>
    </div>
  );
}

export function FaqEditor({ faqData, setFaqData, activeAccordion, toggleAccordion }) {
  const accProps = { activeAccordion, onToggle: toggleAccordion };
  return (
    <div className="space-y-4 max-w-4xl">
      <AccordionSection id="faqHeader" title="Page Header" {...accProps}>
        <div className="space-y-4">
          <input type="text" value={faqData.mainTitle} onChange={(e) => setFaqData({ ...faqData, mainTitle: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-bg-alt border border-border outline-none font-bold text-lg focus:border-primary" />
          <textarea rows="2" value={faqData.mainSubtitle} onChange={(e) => setFaqData({ ...faqData, mainSubtitle: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-bg-alt border border-border outline-none resize-none focus:border-primary" />
        </div>
      </AccordionSection>

      <AccordionSection id="faqQuestions" title="Questions & Answers" {...accProps}>
        <div className="flex justify-end mb-4">
          <button type="button" onClick={() => setFaqData({ ...faqData, faqs: [...faqData.faqs, { id: Date.now(), question: '', answer: '' }] })} className="text-primary font-bold text-sm bg-primary/10 px-4 py-1.5 rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-1"><Plus size={16} /> Add FAQ</button>
        </div>
        <div className="space-y-4">
          {faqData.faqs.map((faq, index) => (
            <div key={faq.id} className="bg-bg-card p-4 rounded-xl border border-border relative group">
              <button type="button" onClick={() => setFaqData({ ...faqData, faqs: faqData.faqs.filter((f) => f.id !== faq.id) })} className="absolute top-4 right-4 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
              <input type="text" placeholder={`Question ${index + 1}`} value={faq.question} onChange={(e) => setFaqData({ ...faqData, faqs: faqData.faqs.map((f) => (f.id === faq.id ? { ...f, question: e.target.value } : f)) })} className="w-full px-4 py-2.5 rounded-lg bg-bg-alt border border-border outline-none focus:border-primary font-bold mb-3 text-sm pr-10" />
              <textarea rows="3" placeholder="Answer..." value={faq.answer} onChange={(e) => setFaqData({ ...faqData, faqs: faqData.faqs.map((f) => (f.id === faq.id ? { ...f, answer: e.target.value } : f)) })} className="w-full px-4 py-2.5 rounded-lg bg-bg-alt border border-border outline-none focus:border-primary resize-none text-sm" />
            </div>
          ))}
        </div>
      </AccordionSection>
    </div>
  );
}
