import { Image as ImageIcon } from 'lucide-react';

function BrandingSeoSection({ logo, settings, setSettings, onLogoUpload, uploadImage }) {
  const inputClass =
    'w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors';

  return (
    <>
      <div className="space-y-6">
        <h3 className="text-xs font-bold text-text-light uppercase tracking-wider border-b border-border pb-2">
          Branding &amp; Identity
        </h3>

        <div>
          <label className="block text-sm font-bold text-text mb-2">Website Logo</label>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-bg-alt border border-border rounded-xl flex items-center justify-center overflow-hidden">
              {logo ? <img src={logo} alt="Logo" className="w-full h-full object-contain p-2" /> : <ImageIcon size={32} className="text-text-light" />}
            </div>
            <div>
              <input type="file" id="logo-upload" className="hidden" accept="image/*" onChange={onLogoUpload} />
              <label htmlFor="logo-upload" className="px-4 py-2 bg-bg-alt border border-border rounded-lg text-sm font-bold cursor-pointer hover:bg-border transition-colors">
                Upload New Logo
              </label>
              <p className="text-xs text-text-light mt-2">Recommended: 200x50px PNG</p>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-text mb-2">Website Favicon</label>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-bg-alt border border-border rounded-xl flex items-center justify-center overflow-hidden">
              {settings.favicon ? <img src={settings.favicon} alt="Favicon" className="w-full h-full object-contain p-2" /> : <ImageIcon size={24} className="text-text-light" />}
            </div>
            <div>
              <input
                type="file"
                id="favicon-upload"
                className="hidden"
                accept="image/*"
                onChange={async (e) => {
                  if (e.target.files[0]) {
                    const url = await uploadImage(e.target.files[0]);
                    if (url) setSettings({ ...settings, favicon: url });
                  }
                }}
              />
              <label htmlFor="favicon-upload" className="px-4 py-2 bg-bg-alt border border-border rounded-lg text-sm font-bold cursor-pointer hover:bg-border transition-colors">
                Upload Favicon
              </label>
              <p className="text-xs text-text-light mt-2">Recommended: 48x48px or 192x192px PNG</p>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-text mb-1">Website Name</label>
          <input type="text" value={settings.siteName} onChange={(e) => setSettings({ ...settings, siteName: e.target.value })} className={`${inputClass} font-bold`} />
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-xs font-bold text-text-light uppercase tracking-wider border-b border-border pb-2">
          SEO Settings
        </h3>
        <div>
          <label className="block text-sm font-bold text-text mb-1">Global Meta Title</label>
          <input type="text" value={settings.metaTitle} onChange={(e) => setSettings({ ...settings, metaTitle: e.target.value })} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-bold text-text mb-1">Global Meta Description</label>
          <textarea rows="3" value={settings.metaDesc} onChange={(e) => setSettings({ ...settings, metaDesc: e.target.value })} className={`${inputClass} resize-none`} />
        </div>
        <div>
          <label className="block text-sm font-bold text-text mb-1">Meta Keywords</label>
          <input type="text" value={settings.metaKeywords} onChange={(e) => setSettings({ ...settings, metaKeywords: e.target.value })} className={inputClass} />
        </div>
      </div>
    </>
  );
}

export default BrandingSeoSection;
