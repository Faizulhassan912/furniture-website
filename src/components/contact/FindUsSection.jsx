import { MapPin, Phone, Mail, Clock, ArrowUpRight } from 'lucide-react';

function FindUsSection({ storeAddress, phoneDisplay, emailAddress, businessHours, directionsUrl, validEmbedUrl }) {
  return (
    <section aria-labelledby="find-us-heading" className="mt-10 md:mt-12">
      <div className="mb-5">
        <h2 id="find-us-heading" className="text-2xl md:text-3xl font-bold text-[#1E293B] font-heading">
          Find Us
        </h2>
        <div className="w-14 h-1 bg-[#F59E0B] rounded-full mt-2" aria-hidden="true" />
      </div>

      <div
        className={`grid grid-cols-1 ${
          validEmbedUrl ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]' : ''
        } gap-5 items-stretch`}
      >
        <div className="bg-white rounded-[20px] border border-[#E0F2FE] p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Address</p>
                <p className="text-sm sm:text-base font-medium text-[#1E293B] mt-0.5">{storeAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Phone</p>
                <p className="text-sm sm:text-base font-medium text-[#1E293B] mt-0.5">{phoneDisplay}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Email</p>
                <p className="text-sm sm:text-base font-medium text-[#1E293B] mt-0.5">{emailAddress}</p>
              </div>
            </div>
            {businessHours && (
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#F0F9FF] border border-[#E0F2FE] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-[#0EA5E9]" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Hours</p>
                  <p className="text-sm sm:text-base font-medium text-[#1E293B] mt-0.5">{businessHours}</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-bold text-sm px-5 py-2.5 rounded-full shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
            >
              <span>Open in Google Maps</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {validEmbedUrl && (
          <div className="w-full overflow-hidden rounded-[20px] border border-[#E0F2FE] shadow-sm bg-[#F8FAFC]">
            <iframe
              src={validEmbedUrl}
              title="HappyBunk Kids Furniture Location Map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-[360px] md:h-[420px] border-0 block"
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default FindUsSection;
