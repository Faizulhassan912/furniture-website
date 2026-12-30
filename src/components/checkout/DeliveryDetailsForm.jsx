import { Truck } from 'lucide-react';

const QUICK_CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan'];

const inputClasses =
  'w-full px-4 py-3 rounded-xl bg-white border border-[#E0F2FE] text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#0EA5E9]/20 transition-colors text-sm sm:text-base';

function DeliveryDetailsForm({
  formData,
  setFormData,
  handleChange,
  isLahore,
  lahoreDays,
  pakistanDays,
  deliveryEstimate,
}) {
  return (
    <>
      <div
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}
      >
        <label htmlFor="checkout-ref">Company Reference</label>
        <input id="checkout-ref" type="text" name="companyRef" tabIndex={-1} autoComplete="off" value={formData.companyRef} onChange={handleChange} />
      </div>

      <div className="bg-[#F0F9FF] border border-[#BAE6FD] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-[#0EA5E9] text-white flex items-center justify-center shrink-0">
          <Truck className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <p className="font-heading font-bold text-[#1E293B] text-base">
            Estimated Delivery: <span className="text-[#0284C7]">{deliveryEstimate}</span>
          </p>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {isLahore
              ? `Lahore orders are delivered within ${lahoreDays} working days. Other Pakistan cities take up to ${pakistanDays} working days.`
              : `Outside Lahore orders are delivered all over Pakistan within ${pakistanDays} working days (Lahore: ${lahoreDays} working days).`}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-[24px] border border-[#E0F2FE] shadow-sm p-5 sm:p-7 space-y-4">
        <h2 className="font-heading font-bold text-lg sm:text-xl text-[#1E293B]">Delivery Details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="checkout-name" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
              Full Name <span className="text-[#F59E0B]">*</span>
            </label>
            <input id="checkout-name" type="text" name="customer" required value={formData.customer} onChange={handleChange} placeholder="Your full name" className={inputClasses} />
          </div>
          <div>
            <label htmlFor="checkout-phone" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
              Phone / WhatsApp <span className="text-[#F59E0B]">*</span>
            </label>
            <input id="checkout-phone" type="tel" name="phone" required value={formData.phone} onChange={handleChange} placeholder="e.g. 03XX-XXXXXXX" className={inputClasses} />
          </div>
        </div>

        <div>
          <label htmlFor="checkout-city" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
            City <span className="text-[#F59E0B]">*</span>
          </label>
          <div className="flex flex-wrap gap-2 mb-2.5">
            {QUICK_CITIES.map((cityOption) => {
              const active = formData.city.trim().toLowerCase() === cityOption.toLowerCase();
              return (
                <button
                  key={cityOption}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, city: cityOption }))}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    active ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white' : 'bg-white border-[#E0F2FE] text-[#1E293B] hover:border-[#0EA5E9]'
                  }`}
                >
                  {cityOption}
                  {cityOption === 'Lahore' ? ` (${lahoreDays} days)` : ''}
                </button>
              );
            })}
          </div>
          <input id="checkout-city" type="text" name="city" required value={formData.city} onChange={handleChange} placeholder="Enter your city" className={inputClasses} />
        </div>

        <div>
          <label htmlFor="checkout-address" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
            Complete Delivery Address <span className="text-[#F59E0B]">*</span>
          </label>
          <textarea id="checkout-address" name="address" required rows={3} value={formData.address} onChange={handleChange} placeholder="House / Street / Area / Landmark" className={inputClasses} />
        </div>

        <div>
          <label htmlFor="checkout-notes" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
            Order Note <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <input id="checkout-notes" type="text" name="notes" value={formData.notes} onChange={handleChange} placeholder="Color preference, floor number, or delivery timing" className={inputClasses} />
        </div>
      </div>
    </>
  );
}

export default DeliveryDetailsForm;
