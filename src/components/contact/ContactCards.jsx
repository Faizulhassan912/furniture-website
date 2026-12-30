import { Phone, MessageCircle, Mail, MapPin, ArrowUpRight } from 'lucide-react';

export function MobileQuickActions({ whatsappUrl, telHref }) {
  return (
    <div className="grid grid-cols-2 gap-3 mb-6 lg:hidden">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-sm py-3 px-4 rounded-2xl shadow-sm transition-colors"
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Chat now</span>
      </a>
      <a
        href={telHref || '#'}
        className="flex items-center justify-center gap-2 bg-white border border-[#E0F2FE] text-[#1E293B] hover:border-[#0EA5E9] hover:text-[#0EA5E9] font-bold text-sm py-3 px-4 rounded-2xl shadow-sm transition-colors"
      >
        <Phone className="w-4 h-4 text-[#0EA5E9] shrink-0" aria-hidden="true" />
        <span>Call us</span>
      </a>
    </div>
  );
}

function ContactCards({
  whatsappDisplay,
  whatsappUrl,
  phoneDisplay,
  telHref,
  emailAddress,
  storeAddress,
  businessHours,
  directionsUrl,
}) {
  return (
    <div className="order-2 lg:order-1 lg:col-span-5 space-y-4">
      <div className="hidden lg:block bg-[#F0F9FF] rounded-[20px] border border-[#0EA5E9]/30 p-5 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#0EA5E9] text-white flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-heading font-bold text-[#1E293B] text-base">WhatsApp</h2>
            <p className="text-sm font-semibold text-[#0284C7] mt-0.5 break-words">{whatsappDisplay}</p>
            {businessHours && <p className="text-xs text-slate-600 mt-1">{businessHours}</p>}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-xs sm:text-sm px-4 py-2 rounded-full shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
            >
              <span>Chat now</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="hidden lg:block bg-white rounded-[20px] border border-[#E0F2FE] p-5 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] text-[#0EA5E9] flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-heading font-bold text-[#1E293B] text-base">Call</h2>
            <a href={telHref || '#'} className="text-sm font-semibold text-[#0284C7] hover:underline mt-0.5 inline-block break-words">
              {phoneDisplay}
            </a>
            {businessHours && <p className="text-xs text-slate-500 mt-1">{businessHours}</p>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[20px] border border-[#E0F2FE] p-5 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] text-[#0EA5E9] flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-heading font-bold text-[#1E293B] text-base">Email</h2>
            <a href={`mailto:${emailAddress}`} className="text-sm font-semibold text-[#0284C7] hover:underline mt-0.5 inline-block break-all">
              {emailAddress}
            </a>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[20px] border border-[#E0F2FE] p-5 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] text-[#0EA5E9] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-heading font-bold text-[#1E293B] text-base">Workshop Address</h2>
            <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{storeAddress}</p>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0EA5E9] hover:text-[#0284C7] transition-colors"
            >
              <span>Get Directions</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactCards;
