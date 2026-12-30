import { validateMapsLink, extractAndValidateMapsEmbed } from '../../../../utils/location';

function ContactLocationSection({ settings, setSettings, locationErrors, setLocationErrors }) {
  const inputClass =
    'w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors';

  return (
    <>
      <div className="space-y-6">
        <h3 className="text-xs font-bold text-text-light uppercase tracking-wider border-b border-border pb-2">
          Contact &amp; Social Links
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-text mb-1">WhatsApp Number</label>
            <input type="text" value={settings.whatsapp} onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-1">Phone Number</label>
            <input type="text" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} className={inputClass} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-bold text-text mb-1">Email Address</label>
          <input type="email" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} className={inputClass} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-text mb-1">Instagram URL</label>
            <input type="text" value={settings.instagram} onChange={(e) => setSettings({ ...settings, instagram: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-1">Facebook URL</label>
            <input type="text" value={settings.facebook} onChange={(e) => setSettings({ ...settings, facebook: e.target.value })} className={inputClass} />
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-xs font-bold text-text-light uppercase tracking-wider border-b border-border pb-2">
          Store Location &amp; Defaults
        </h3>
        <div>
          <label className="block text-sm font-bold text-text mb-1">Store Address</label>
          <textarea rows="2" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} className={`${inputClass} resize-none`} />
        </div>
        <div>
          <label className="block text-sm font-bold text-text mb-1">Google Maps Link (Optional)</label>
          <input
            type="url"
            value={settings.mapsLink || ''}
            onChange={(e) => {
              const val = e.target.value;
              setSettings({ ...settings, mapsLink: val });
              const check = validateMapsLink(val);
              setLocationErrors((prev) => ({ ...prev, mapsLink: check.valid ? '' : check.error }));
            }}
            placeholder="https://maps.app.goo.gl/... or https://www.google.com/maps/..."
            className={inputClass}
          />
          {locationErrors.mapsLink && <p className="text-xs text-red-600 mt-1">{locationErrors.mapsLink}</p>}
        </div>
        <div>
          <label className="block text-sm font-bold text-text mb-1">Google Maps Embed URL / iframe (Optional)</label>
          <textarea
            rows="2"
            value={settings.mapsEmbed || ''}
            onChange={(e) => {
              const val = e.target.value;
              const check = extractAndValidateMapsEmbed(val);
              setSettings({ ...settings, mapsEmbed: check.valid ? check.value : val });
              setLocationErrors((prev) => ({ ...prev, mapsEmbed: check.valid ? '' : check.error }));
            }}
            placeholder="Paste <iframe ...> from Google Maps or https://www.google.com/maps/embed?..."
            className={`${inputClass} resize-none`}
          />
          {locationErrors.mapsEmbed ? (
            <p className="text-xs text-red-600 mt-1">{locationErrors.mapsEmbed}</p>
          ) : (
            <p className="text-xs text-text-light mt-1">
              You can paste the full Google Maps &lt;iframe&gt; code; only the embed URL will be saved.
            </p>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-text mb-1">Currency Symbol</label>
            <input type="text" value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-bold text-text mb-1">Business Hours</label>
            <input type="text" value={settings.hours} onChange={(e) => setSettings({ ...settings, hours: e.target.value })} className={inputClass} />
          </div>
        </div>
      </div>
    </>
  );
}

export default ContactLocationSection;
