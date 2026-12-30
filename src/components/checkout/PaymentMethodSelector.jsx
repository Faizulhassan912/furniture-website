import { Wallet, Building2, Smartphone, ShieldCheck, CheckCircle2 } from 'lucide-react';

const PAYMENT_METHODS = [
  { id: 'JazzCash', label: 'JazzCash', desc: 'Mobile wallet transfer (50% advance)', icon: Smartphone, accent: 'text-red-600 bg-red-50 border-red-100' },
  { id: 'EasyPaisa', label: 'EasyPaisa', desc: 'Mobile wallet transfer (50% advance)', icon: Wallet, accent: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
  { id: 'Bank Transfer', label: 'Bank Transfer', desc: 'Direct bank / IBFT transfer (50% advance)', icon: Building2, accent: 'text-[#0284C7] bg-[#F0F9FF] border-[#E0F2FE]' },
];

function PaymentMethodSelector({ paymentMethod, onSelect, selectedAccountDetails, advancePct }) {
  return (
    <div className="bg-white rounded-[24px] border border-[#E0F2FE] shadow-sm p-5 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading font-bold text-lg sm:text-xl text-[#1E293B]">Payment Method</h2>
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
          const selected = paymentMethod === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelect(method.id)}
              aria-pressed={selected}
              className={`relative text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col gap-2 ${
                selected ? 'border-[#0EA5E9] bg-[#F0F9FF] shadow-sm' : 'border-[#E0F2FE] bg-white hover:border-[#7DD3FC]'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className={`w-9 h-9 rounded-xl border flex items-center justify-center ${method.accent}`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                {selected && <CheckCircle2 className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />}
              </div>
              <div>
                <p className="font-heading font-bold text-[#1E293B] text-sm">{method.label}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{method.desc}</p>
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
              <strong>{paymentMethod} Account:</strong>{' '}
              <span className="text-[#1E293B] font-semibold">{selectedAccountDetails}</span>
              <br />
              Send the {advancePct}% advance and share the receipt on WhatsApp after placing your order.
            </>
          ) : (
            <>
              After placing your order, we will share our <strong>{paymentMethod}</strong> account details on WhatsApp so you can send the {advancePct}% advance safely.
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export default PaymentMethodSelector;
