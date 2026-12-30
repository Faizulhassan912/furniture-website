import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import PageTransition from '../components/layout/PageTransition';
import SEO from '../components/SEO';
import DeliveryDetailsForm from '../components/checkout/DeliveryDetailsForm';
import PaymentMethodSelector from '../components/checkout/PaymentMethodSelector';
import OrderSummaryCard from '../components/checkout/OrderSummaryCard';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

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
    customer: '', phone: '', city: 'Lahore', address: '', notes: '',
    paymentMethod: 'JazzCash', companyRef: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const subtotal = cartItems.reduce((sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 1), 0);
  const advanceAmount = Math.round(subtotal * (advancePct / 100));
  const remainingAmount = subtotal - advanceAmount;
  const isLahore = formData.city.trim().toLowerCase() === 'lahore';
  const deliveryEstimate = isLahore ? `Within ${lahoreDays} working days` : `Within ${pakistanDays} working days`;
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
    if (cartItems.length === 0) return setErrorMsg('Your cart is empty.');
    if (!formData.customer.trim() || !formData.phone.trim() || !formData.city.trim() || !formData.address.trim()) {
      return setErrorMsg('Please fill in your name, phone number, city, and delivery address.');
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: formData.customer.trim(),
          phone: formData.phone.trim(),
          city: formData.city.trim(),
          address: formData.address.trim(),
          notes: formData.notes.trim(),
          paymentMethod: formData.paymentMethod,
          companyRef: formData.companyRef,
          items: cartItems.map((item) => ({ productId: item._id || item.id, slug: item.slug, quantity: item.quantity || 1 })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setErrorMsg(data.message || 'Could not place your order. Please try again.');

      try {
        sessionStorage.setItem(`hb_order_${data.orderNumber}`, JSON.stringify(data));
      } catch {
        // Ignore storage errors
      }
      clearCart();
      navigate(`/order-confirmation/${encodeURIComponent(data.orderNumber)}`, { state: { order: data } });
    } catch {
      setErrorMsg('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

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
              <h2 className="font-heading font-bold text-2xl text-[#1E293B]">Your cart is empty</h2>
              <p className="text-slate-600 mt-2 text-sm sm:text-base">Add your favorite kids furniture to your cart before checking out.</p>
              <Link to="/collection" className="mt-6 inline-flex items-center justify-center bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold px-7 py-3 rounded-full shadow-sm transition-colors">
                Browse Collection
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-7 space-y-5">
                <DeliveryDetailsForm
                  formData={formData} setFormData={setFormData} handleChange={handleChange}
                  isLahore={isLahore} lahoreDays={lahoreDays} pakistanDays={pakistanDays} deliveryEstimate={deliveryEstimate}
                />
                <PaymentMethodSelector
                  paymentMethod={formData.paymentMethod}
                  onSelect={(method) => setFormData((prev) => ({ ...prev, paymentMethod: method }))}
                  selectedAccountDetails={selectedAccountDetails}
                  advancePct={advancePct}
                />
              </div>
              <OrderSummaryCard
                cartItems={cartItems} subtotal={subtotal}
                advancePct={advancePct} advanceAmount={advanceAmount}
                remainingPct={remainingPct} remainingAmount={remainingAmount}
                paymentMethod={formData.paymentMethod} isLahore={isLahore}
                deliveryEstimate={deliveryEstimate} errorMsg={errorMsg} submitting={submitting}
              />
            </form>
          )}
        </div>
      </section>
    </PageTransition>
  );
}

export default CheckoutPage;
