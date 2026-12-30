import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle } from 'lucide-react';
import { useSettings } from '../../../context/SettingsContext';
import { validateMapsLink, extractAndValidateMapsEmbed } from '../../../utils/location';
import BrandingSeoSection from './settings/BrandingSeoSection';
import ContactLocationSection from './settings/ContactLocationSection';
import CheckoutSettingsSection from './settings/CheckoutSettingsSection';
import AccountSecuritySection from './settings/AccountSecuritySection';

const DEFAULT_SETTINGS = {
  siteName: 'HappyBunk Kids Furniture',
  primaryColor: '#e4658a',
  accentColor: '#65b2e4',
  metaTitle: 'Custom Kids Furniture | HappyBunk Kids Furniture',
  metaDesc: 'Premium handcrafted custom furniture for kids in Pakistan.',
  metaKeywords: 'kids furniture, custom beds, lahore, pakistan',
  whatsapp: '+92 300 1234567',
  phone: '+92 300 1234567',
  email: 'info@sskids.com',
  instagram: 'https://instagram.com',
  facebook: 'https://facebook.com',
  address: '123 Furniture Market, DHA Phase 5, Lahore, Pakistan',
  mapsLink: '',
  mapsEmbed: '',
  currency: 'Rs',
  hours: 'Mon - Sat: 9 AM - 8 PM',
  lahoreDeliveryDays: '7',
  pakistanDeliveryDays: '10',
  advancePercent: '50',
  jazzcashAccount: '',
  easypaisaAccount: '',
  bankAccount: '',
};

function SettingsTab() {
  const { refreshSettings } = useSettings();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Settings saved successfully!');
  const [isError, setIsError] = useState(false);
  const [logo, setLogo] = useState(null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [locationErrors, setLocationErrors] = useState({ mapsLink: '', mapsEmbed: '' });

  useEffect(() => {
    fetch('/api/content/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Object.keys(data).length > 0) {
          if (data.logo) setLogo(data.logo);
          if (data.settings) {
            setSettings((prev) => ({
              ...prev,
              ...data.settings,
              mapsLink: data.settings.mapsLink || '',
              mapsEmbed: data.settings.mapsEmbed || '',
            }));
          }
        }
      })
      .catch((error) => console.error('Error fetching settings:', error));
  }, []);

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      return data.url;
    }
    return null;
  };

  const showNotification = (message, error = false) => {
    setToastMessage(message);
    setIsError(error);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSave = async () => {
    const linkCheck = validateMapsLink(settings.mapsLink);
    const embedCheck = extractAndValidateMapsEmbed(settings.mapsEmbed);
    const nextErrors = {
      mapsLink: linkCheck.valid ? '' : linkCheck.error,
      mapsEmbed: embedCheck.valid ? '' : embedCheck.error,
    };
    setLocationErrors(nextErrors);
    if (!linkCheck.valid || !embedCheck.valid) {
      showNotification(nextErrors.mapsLink || nextErrors.mapsEmbed, true);
      return;
    }

    const normalized = { ...settings, mapsLink: linkCheck.value, mapsEmbed: embedCheck.value };
    try {
      const res = await fetch('/api/content/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify({ data: { logo, settings: normalized } }),
      });
      const resData = await res.json().catch(() => ({}));
      if (res.ok) {
        setSettings(normalized);
        refreshSettings?.();
        showNotification('Settings saved successfully!');
      } else {
        showNotification(resData.message || 'Error saving settings.', true);
      }
    } catch {
      showNotification('Connection error while saving settings.', true);
    }
  };

  const handleLogoUpload = async (e) => {
    if (e.target.files[0]) {
      const url = await uploadImage(e.target.files[0]);
      if (url) setLogo(url);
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
            className={`absolute top-0 right-0 z-50 ${isError ? 'bg-red-500' : 'bg-green-500'} text-white px-6 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2`}
          >
            {!isError && <CheckCircle size={20} />} {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-bg-card p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-border">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 md:mb-6 pb-4 border-b border-border gap-4">
          <h2 className="text-lg md:text-xl font-bold text-text">Site Settings</h2>
          <button
            type="button"
            onClick={handleSave}
            className="w-full sm:w-auto px-6 py-2.5 md:py-2 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors cursor-pointer shadow-sm text-center"
          >
            Save Settings
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
          <BrandingSeoSection
            logo={logo}
            settings={settings}
            setSettings={setSettings}
            onLogoUpload={handleLogoUpload}
            uploadImage={uploadImage}
          />
          <ContactLocationSection
            settings={settings}
            setSettings={setSettings}
            locationErrors={locationErrors}
            setLocationErrors={setLocationErrors}
          />
          <CheckoutSettingsSection settings={settings} setSettings={setSettings} />
          <AccountSecuritySection showNotification={showNotification} />
        </div>
      </div>
    </div>
  );
}

export default SettingsTab;
