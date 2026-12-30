import { Link } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import { optimizeCloudinaryUrl } from '../../utils/imageOptimizer';

function OrderSummaryCard({
  cartItems,
  subtotal,
  advancePct,
  advanceAmount,
  remainingPct,
  remainingAmount,
  paymentMethod,
  isLahore,
  deliveryEstimate,
  errorMsg,
  submitting,
}) {
  return (
    <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
      <div className="bg-white rounded-[24px] border border-[#E0F2FE] shadow-sm p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-bold text-lg text-[#1E293B]">
            Order Summary ({cartItems.reduce((n, i) => n + (i.quantity || 1), 0)})
          </h2>
          <Link to="/collection" className="text-xs font-semibold text-[#0284C7] hover:underline flex items-center gap-1">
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
                <p className="text-sm font-semibold text-[#1E293B] truncate">{item.name}</p>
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
            <span className="font-bold text-[#1E293B]">Rs {subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center bg-[#F0F9FF] rounded-xl px-3.5 py-2.5 border border-[#BAE6FD]">
            <span className="font-semibold text-[#0369A1]">
              {advancePct}% Advance ({paymentMethod})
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
          <div role="alert" className="mt-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium px-4 py-3">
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
  );
}

export default OrderSummaryCard;
