import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Truck, MessageCircle, ArrowRight, CreditCard } from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import SEO from '../components/SEO';
import { useSettings } from '../context/SettingsContext';
import { getWhatsAppUrl } from '../utils/contentCleanup';

function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const { settings } = useSettings();

  const [order, setOrder] = useState(() => {
    if (location.state?.order) return location.state.order;
    try {
      const saved = sessionStorage.getItem(`hb_order_${orderNumber}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (location.state?.order) {
      setOrder(location.state.order);
    }
  }, [location.state]);

  const siteSettings = settings?.settings || {};
  const rawWhatsapp = siteSettings.whatsapp || siteSettings.phone || '';
  const lahoreDays = Math.max(1, parseInt(siteSettings.lahoreDeliveryDays, 10) || 7);
  const pakistanDays = Math.max(1, parseInt(siteSettings.pakistanDeliveryDays, 10) || 10);
  const deliveryEstimate =
    order?.deliveryEstimate ||
    (order?.city?.trim().toLowerCase() === 'lahore'
      ? `Within ${lahoreDays} working days`
      : `Within ${pakistanDays} working days`);

  const paymentAccountDetails =
    order?.paymentMethod === 'JazzCash'
      ? siteSettings.jazzcashAccount
      : order?.paymentMethod === 'EasyPaisa'
        ? siteSettings.easypaisaAccount
        : order?.paymentMethod === 'Bank Transfer'
          ? siteSettings.bankAccount
          : '';

  const whatsappMessage = order
    ? [
        `Assalam-o-Alaikum! I just placed order *${order.orderNumber}* on HappyBunk Kids Furniture.`,
        '',
        'Items:',
        ...(order.items || []).map(
          (item) => `- ${item.quantity}x ${item.name} (Rs ${(Number(item.price) * item.quantity).toLocaleString()})`
        ),
        '',
        `Total: Rs ${Number(order.amount).toLocaleString()}`,
        `50% Advance (${order.paymentMethod}): Rs ${Number(order.advance).toLocaleString()}`,
        `50% Cash on Delivery: Rs ${Number(order.remainingOnDelivery ?? order.amount - order.advance).toLocaleString()}`,
        `Delivery Estimate: ${deliveryEstimate}`,
        `Customer: ${order.customer} (${order.phone})`,
        `Address: ${order.address}, ${order.city}`,
        '',
        `Please share your ${order.paymentMethod} details so I can send the 50% advance payment.`,
      ].join('\n')
    : `Hello HappyBunk! I want to confirm my order ${orderNumber}.`;

  const whatsappUrl = getWhatsAppUrl(rawWhatsapp, whatsappMessage);

  return (
    <PageTransition>
      <SEO
        title="Order Confirmed"
        description="Thank you for your order with HappyBunk Kids Furniture."
        noIndex={true}
      />

      <section className="bg-gradient-to-b from-[#F0F9FF] to-[#F8FAFC] section-y min-h-[70vh] flex items-center">
        <div className="site-container">
          <div className="max-w-2xl mx-auto bg-white rounded-[28px] border border-[#E0F2FE] shadow-sm p-6 sm:p-10">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
              </div>
              <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1E293B]">
                Thank You! Your Order Is Received
              </h1>
              <p className="text-slate-600 text-sm sm:text-base mt-2">
                Order Number:{' '}
                <span className="font-bold text-[#0284C7]">{orderNumber}</span>
              </p>
            </div>

            {/* Delivery Promise Highlight */}
            <div className="mt-6 bg-[#F0F9FF] border border-[#BAE6FD] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#0EA5E9] text-white flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-heading font-bold text-[#1E293B] text-base">
                  Estimated Delivery:{' '}
                  <span className="text-[#0284C7]">{deliveryEstimate}</span>
                </p>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Lahore orders arrive within <strong>{lahoreDays} working days</strong>; all other cities across Pakistan arrive within <strong>{pakistanDays} working days</strong> after advance confirmation.
                </p>
              </div>
            </div>

            {order && (
              <>
                {/* Payment Breakdown */}
                <div className="mt-5 rounded-2xl border border-[#E0F2FE] bg-[#F8FAFC] p-4 sm:p-5 space-y-2.5 text-sm">
                  <div className="flex items-center gap-2 font-heading font-bold text-[#1E293B]">
                    <CreditCard className="w-4 h-4 text-[#0EA5E9]" aria-hidden="true" />
                    <span>Payment Breakdown ({order.paymentMethod})</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Total Order Amount</span>
                    <span className="font-bold text-[#1E293B]">
                      Rs {Number(order.amount).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#0369A1] font-semibold">
                    <span>50% Advance Payable Now</span>
                    <span>Rs {Number(order.advance).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>50% Cash on Delivery</span>
                    <span className="font-semibold text-[#1E293B]">
                      Rs{' '}
                      {Number(
                        order.remainingOnDelivery ?? order.amount - order.advance
                      ).toLocaleString()}
                    </span>
                  </div>
                  {paymentAccountDetails && (
                    <div className="mt-2 pt-2 border-t border-[#E0F2FE] text-xs sm:text-sm text-[#0369A1]">
                      <strong>{order.paymentMethod} Account:</strong>{' '}
                      <span className="text-[#1E293B] font-semibold">{paymentAccountDetails}</span>
                    </div>
                  )}
                </div>

                {/* Items & Customer */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-2xl border border-[#E0F2FE] p-4">
                    <p className="font-heading font-bold text-[#1E293B] mb-2">Delivery To</p>
                    <p className="font-semibold text-[#1E293B]">{order.customer}</p>
                    <p className="text-slate-600">{order.phone}</p>
                    <p className="text-slate-600 mt-1">
                      {order.address}, {order.city}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E0F2FE] p-4">
                    <p className="font-heading font-bold text-[#1E293B] mb-2">Order Items</p>
                    <ul className="space-y-1.5 text-slate-600">
                      {(order.items || []).map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-2">
                          <span className="truncate">
                            {item.quantity}x {item.name}
                          </span>
                          <span className="font-semibold text-[#1E293B] shrink-0">
                            Rs {(Number(item.price) * item.quantity).toLocaleString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            )}

            {/* Next Step CTAs */}
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5a] text-white font-bold text-sm sm:text-base py-3.5 px-6 rounded-full shadow-sm transition-colors"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>Send Order on WhatsApp</span>
              </a>
              <Link
                to="/collection"
                className="inline-flex items-center justify-center gap-2 bg-white border border-[#E0F2FE] hover:border-[#0EA5E9] text-[#1E293B] font-bold text-sm sm:text-base py-3.5 px-6 rounded-full transition-colors"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default OrderConfirmationPage;
