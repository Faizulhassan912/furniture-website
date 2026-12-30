function CheckoutSettingsSection({ settings, setSettings }) {
  const inputClass =
    'w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors';

  return (
    <div className="space-y-6 md:col-span-2 border-t border-border pt-6">
      <h3 className="text-xs font-bold text-text-light uppercase tracking-wider border-b border-border pb-2">
        Checkout, Delivery &amp; Payment Accounts
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-bold text-text mb-1">Lahore Delivery (Working Days)</label>
          <input
            type="number"
            min="1"
            max="60"
            value={settings.lahoreDeliveryDays ?? '7'}
            onChange={(e) => setSettings({ ...settings, lahoreDeliveryDays: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-text mb-1">All Pakistan Delivery (Working Days)</label>
          <input
            type="number"
            min="1"
            max="60"
            value={settings.pakistanDeliveryDays ?? '10'}
            onChange={(e) => setSettings({ ...settings, pakistanDeliveryDays: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-text mb-1">Advance Payment (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            value={settings.advancePercent ?? '50'}
            onChange={(e) => setSettings({ ...settings, advancePercent: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-bold text-text mb-1">JazzCash Details (Optional)</label>
          <input
            type="text"
            placeholder="Account Title — 03XX-XXXXXXX"
            value={settings.jazzcashAccount || ''}
            onChange={(e) => setSettings({ ...settings, jazzcashAccount: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-text mb-1">EasyPaisa Details (Optional)</label>
          <input
            type="text"
            placeholder="Account Title — 03XX-XXXXXXX"
            value={settings.easypaisaAccount || ''}
            onChange={(e) => setSettings({ ...settings, easypaisaAccount: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-text mb-1">Bank Transfer Details (Optional)</label>
          <input
            type="text"
            placeholder="Bank Name, Title, Account / IBAN"
            value={settings.bankAccount || ''}
            onChange={(e) => setSettings({ ...settings, bankAccount: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>
      <p className="text-xs text-text-light">
        Leave payment account fields empty if you prefer to share account details privately on WhatsApp after an order is placed.
      </p>
    </div>
  );
}

export default CheckoutSettingsSection;
