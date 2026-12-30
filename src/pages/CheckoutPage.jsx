import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Truck,
  Wallet,
  Building2,
  Smartphone,
  ShieldCheck,
  ShoppingBag,
  Loader2,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import PageTransition from '../components/layout/PageTransition';
import SEO from '../components/SEO';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { optimizeCloudinaryUrl } from '../utils/imageOptimizer';

const PAYMENT_METHODS = [
  {
    id: 'JazzCash',
    label: 'JazzCash',
    desc: 'Mobile wallet transfer (50% advance)',
    icon: Smartphone,
    accent: 'text-red-600 bg-red-50 border-red-100',
  },
  {
    id: 'EasyPaisa',
    label: 'EasyPaisa',
    desc: 'Mobile wallet transfer (50% advance)',
    icon: Wallet,
    accent: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  },
  {
    id: 'Bank Transfer',
    label: 'Bank Transfer',
    desc: 'Direct bank / IBFT transfer (50% advance)',
    icon: Building2,
    accent: 'text-[#0284C7] bg-[#F0F9FF] border-[#E0F2FE]',
  },
];

const QUICK_CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan'];

function CheckoutPage() {
  const { cartItems, clearCart } = useCart();
  const { settings } = useSettings();
  const siteSettings = settings?.settings || {};
  const lahoreDays = Math.max(1, parseInt(siteSettings.lahoreDeliveryDays, 10) || 7);
  const pakistanDays = Math.max(1, parseInt(siteSettings.pakistanDeliveryDays, 10) || 10);
  const advancePct = Math.min(
    100,
    Math.max(0, Number.isFinite(Number(siteSettings.advancePercent)) ? Number(siteSettings.advancePercent) : 50)
  );
  const remainingPct = 100 - advancePct;
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    customer: '',
    phone: '',
    city: 'Lahore',
    address: '',
    notes: '',
    paymentMethod: 'JazzCash',
    companyRef: '', // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 1),
    0
  );
  const advanceAmount = Math.round(subtotal * (advancePct / 100));
  const remainingAmount = subtotal - advanceAmount;

  const isLahore = formData.city.trim().toLowerCase() === 'lahore';
  const deliveryEstimate = isLahore
    ? `Within ${lahoreDays} working days`
    : `Within ${pakistanDays} working days`;

  const selectedAccountDetails =
    formData.paymentMethod === 'JazzCash'
      ? siteSettings.jazzcashAccount
      : formData.paymentMethod === 'EasyPaisa'
        ? siteSettings.easypaisaAccount
        : siteSettings.bankAccount;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (cartItems.length === 0) {
      setErrorMsg('Your cart is empty.');
      return;
    }

    if (
      !formData.customer.trim() ||
      !formData.phone.trim() ||
      !formData.city.trim() ||
      !formData.address.trim()
    ) {
      setErrorMsg('Please fill in your name, phone number, city, and delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customer: formData.customer.trim(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        address: formData.address.trim(),
        notes: formData.notes.trim(),
        paymentMethod: formData.paymentMethod,
        companyRef: formData.companyRef,
        items: cartItems.map((item) => ({
          productId: item._id || item.id,
          slug: item.slug,
          quantity: item.quantity || 1,
        })),
      };

      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.message || 'Could not place your order. Please try again.');
        return;
      }

      try {
        sessionStorage.setItem(
          `hb_order_${data.orderNumber}`,
          JSON.stringify(data)
        );
      } catch {
        // Ignore storage errors
      }

      clearCart();
      navigate(`/order-confirmation/${encodeURIComponent(data.orderNumber)}`, {
        state: { order: data },
      });
    } catch {
      setErrorMsg('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClasses =
    'w-full px-4 py-3 rounded-xl bg-white border border-[#E0F2FE] text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#0EA5E9]/20 transition-colors text-sm sm:text-base';

  return (
    <PageTransition>
      <SEO
        title="Checkout"
        description="Complete your HappyBunk Kids Furniture order. 50% advance via JazzCash, EasyPaisa, or Bank Transfer and 50% Cash on Delivery."
        noIndex={true}
      />

      <PageHeader
        breadcrumbLabel="Checkout"
        title="Complete Your Order"
        titleHighlight="Order"
        subtitle="Pay 50% advance to confirm and 50% cash on delivery. Fast delivery across Pakistan."
      />

      <section className="bg-[#F8FAFC] section-y">
        <div className="site-container">
          {cartItems.length === 0 ? (
            <div className="max-w-lg mx-auto bg-white rounded-[24px] border border-[#E0F2FE] shadow-sm p-8 sm:p-10 text-center">
              <div className="w-16 h-16 rounded-full bg-[#F0F9FF] text-[#0EA5E9] flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-8 h-8" aria-hidden="true" />
              </div>
              <h2 className="font-heading font-bold text-2xl text-[#1E293B]">
                Your cart is empty
              </h2>
              <p className="text-slate-600 mt-2 text-sm sm:text-base">
                Add your favorite kids furniture to your cart before checking out.
              </p>
              <Link
                to="/collection"
                className="mt-6 inline-flex items-center justify-center bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold px-7 py-3 rounded-full shadow-sm transition-colors"
              >
                Browse Collection
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left Column: Customer & Payment Form */}
              <div className="lg:col-span-7 space-y-5">
                {/* Honeypot */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '-9999px',
                    width: '1px',
                    height: '1px',
                    overflow: 'hidden',
                  }}
                >
                  <label htmlFor="checkout-ref">Company Reference</label>
                  <input
                    id="checkout-ref"
                    type="text"
                    name="companyRef"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.companyRef}
                    onChange={handleChange}
                  />
                </div>

                {/* Delivery Estimate Banner */}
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

                {/* Shipping Details */}
                <div className="bg-white rounded-[24px] border border-[#E0F2FE] shadow-sm p-5 sm:p-7 space-y-4">
                  <h2 className="font-heading font-bold text-lg sm:text-xl text-[#1E293B]">
                    Delivery Details
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="checkout-name" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                        Full Name <span className="text-[#F59E0B]">*</span>
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        name="customer"
                        required
                        value={formData.customer}
                        onChange={handleChange}
                        placeholder="Your full name"
                        className={inputClasses}
                      />
                    </div>
                    <div>
                      <label htmlFor="checkout-phone" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                        Phone / WhatsApp <span className="text-[#F59E0B]">*</span>
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="e.g. 03XX-XXXXXXX"
                        className={inputClasses}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="checkout-city" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                      City <span className="text-[#F59E0B]">*</span>
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2.5">
                      {QUICK_CITIES.map((cityOption) => {
                        const active =
                          formData.city.trim().toLowerCase() === cityOption.toLowerCase();
                        return (
                          <button
                            key={cityOption}
                            type="button"
                            onClick={() => setFormData((prev) => ({ ...prev, city: cityOption }))}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white'
                                : 'bg-white border-[#E0F2FE] text-[#1E293B] hover:border-[#0EA5E9]'
                            }`}
                          >
                            {cityOption}
                            {cityOption === 'Lahore' ? ` (${lahoreDays} days)` : ''}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      id="checkout-city"
                      type="text"
                      name="city"
                      required
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter your city"
                      className={inputClasses}
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout-address" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                      Complete Delivery Address <span className="text-[#F59E0B]">*</span>
                    </label>
                    <textarea
                      id="checkout-address"
                      name="address"
                      required
                      rows={3}
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="House / Street / Area / Landmark"
                      className={inputClasses}
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout-notes" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                      Order Note <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      id="checkout-notes"
                      type="text"
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Color preference, floor number, or delivery timing"
                      className={inputClasses}
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-white rounded-[24px] border border-[#E0F2FE] shadow-sm p-5 sm:p-7 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-heading font-bold text-lg sm:text-xl text-[#1E293B]">
                      Payment Method
                    </h2>
                    <span className="text-xs font-bold bg-[#FEF3C7] text-[#92400E] px-3 py-1 rounded-full">
                      50% Advance + 50% COD
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600">
                    Choose how you would like to send the <strong>50% advance payment</strong> to confirm your order. The remaining <strong>50% is Cash on Delivery</strong>.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {PAYMENT_METHODS.map((method) => {
                      const Icon = method.icon;
                      const selected = formData.paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({ ...prev, paymentMethod: method.id }))
                          }
                          aria-pressed={selected}
                          className={`relative text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col gap-2 ${
                            selected
                              ? 'border-[#0EA5E9] bg-[#F0F9FF] shadow-sm'
                              : 'border-[#E0F2FE] bg-white hover:border-[#7DD3FC]'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span
                              className={`w-9 h-9 rounded-xl border flex items-center justify-center ${method.accent}`}
                            >
                              <Icon className="w-5 h-5" aria-hidden="true" />
                            </span>
                            {selected && (
                              <CheckCircle2 className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
                            )}
                          </div>
                          <div>
                            <p className="font-heading font-bold text-[#1E293B] text-sm">
                              {method.label}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                              {method.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="bg-[#F8FAFC] border border-[#E0F2FE] rounded-xl p-3.5 text-xs sm:text-sm text-slate-600 flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#0EA5E9] shrink-0 mt-0.5" aria-hidden="true" />
                    <p>
                      {selectedAccountDetails ? (
                        <>
                          <strong>{formData.paymentMethod} Account:</strong>{' '}
                          <span className="text-[#1E293B] font-semibold">{selectedAccountDetails}</span>
                          <br />
                          Send the {advancePct}% advance and share the receipt on WhatsApp after placing your order.
                        </>
                      ) : (
                        <>
                          After placing your order, we will share our <strong>{formData.paymentMethod}</strong> account details on WhatsApp so you can send the {advancePct}% advance safely.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Order Summary */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
                <div className="bg-white rounded-[24px] border border-[#E0F2FE] shadow-sm p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-heading font-bold text-lg text-[#1E293B]">
                      Order Summary ({cartItems.reduce((n, i) => n + (i.quantity || 1), 0)})
                    </h2>
                    <Link
                      to="/collection"
                      className="text-xs font-semibold text-[#0284C7] hover:underline flex items-center gap-1"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      Add more
                    </Link>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
                    {cartItems.map((item) => (
                      <div key={item._id || item.id} className="py-3 flex items-center gap-3">
                        <img
                          src={optimizeCloudinaryUrl(item.image, 120) || '/images/placeholder.svg'}
                          alt={item.name}
                          width={56}
                          height={56}
                          className="w-14 h-14 rounded-xl object-cover border border-[#E0F2FE] bg-[#F8FAFC] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#1E293B] truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">Qty: {item.quantity || 1}</p>
                        </div>
                        <span className="text-sm font-bold text-[#1E293B] shrink-0">
                          Rs {((Number(item.price) || 0) * (item.quantity || 1)).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#E0F2FE] space-y-2.5 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Order Total</span>
                      <span className="font-bold text-[#1E293B]">
                        Rs {subtotal.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center bg-[#F0F9FF] rounded-xl px-3.5 py-2.5 border border-[#BAE6FD]">
                      <span className="font-semibold text-[#0369A1]">
                        {advancePct}% Advance ({formData.paymentMethod})
                      </span>
                      <span className="font-bold text-[#0284C7] text-base">
                        Rs {advanceAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600 px-1">
                      <span>{remainingPct}% Cash on Delivery</span>
                      <span className="font-semibold text-[#1E293B]">
                        Rs {remainingAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 px-1 pt-1">
                      <span>Estimated Delivery ({isLahore ? 'Lahore' : 'All Pakistan'})</span>
                      <span className="font-semibold text-[#0284C7]">{deliveryEstimate}</span>
                    </div>
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="mt-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium px-4 py-3"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-5 w-full bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-60 text-[#0F172A] font-bold text-base py-3.5 rounded-full shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        <span>Placing Order...</span>
                      </>
                    ) : (
                      <span>Place Order</span>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </section>
    </PageTransition>
  );
}

export default CheckoutPage;
