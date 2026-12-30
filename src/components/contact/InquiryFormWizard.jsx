import { Paperclip, ClipboardList } from 'lucide-react';

const inputClasses =
  'w-full px-4 py-3 rounded-xl border border-[#E0F2FE] bg-[#F8FAFC] text-[#1E293B] placeholder:text-slate-400 focus:border-[#0EA5E9] focus:ring-2 focus:ring-[#0EA5E9]/20 outline-none transition-all duration-200';

function InquiryFormWizard({
  formData,
  handleInputChange,
  handleSubmit,
  handleNextStep,
  handlePrevStep,
  currentStep,
  isSubmitting,
  isSubmitted,
  onResetSubmitted,
  prefilledProduct,
}) {
  return (
    <div className="order-1 lg:order-2 lg:col-span-7 bg-white rounded-[24px] shadow-sm border border-[#E0F2FE] p-5 sm:p-8">
      {isSubmitted ? (
        <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-10">
          <div className="w-16 h-16 bg-primary/15 text-primary rounded-full flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1E293B] font-heading">Request Sent!</h2>
          <p className="text-slate-600 text-base max-w-md">
            Thank you for reaching out. Our workshop team will review your details and reach out on WhatsApp or phone.
          </p>
          <button
            type="button"
            onClick={onResetSubmitted}
            className="mt-4 border-2 border-[#0EA5E9] text-[#0EA5E9] px-7 py-2.5 rounded-full font-bold hover:bg-[#0EA5E9] hover:text-white transition-colors cursor-pointer"
          >
            Submit Another Request
          </button>
        </div>
      ) : (
        <form className="space-y-4 md:space-y-5" onSubmit={handleSubmit}>
          <input
            type="text" name="contact_ref" value={formData.contact_ref} onChange={handleInputChange}
            autoComplete="off" tabIndex={-1} aria-hidden="true"
            style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0, pointerEvents: 'none' }}
          />

          <div className="relative mb-8 max-w-md mx-auto px-2">
            <div className="absolute top-1/2 left-8 right-8 h-1.5 bg-slate-200 -translate-y-1/2 rounded-full z-0" />
            <div
              className="absolute top-1/2 left-8 h-1.5 bg-[#0EA5E9] -translate-y-1/2 transition-all duration-500 ease-in-out rounded-full z-0"
              style={{ width: `calc(${(currentStep - 1) * 50}% - ${currentStep === 1 ? 0 : 32}px)` }}
            />
            <div className="flex items-center justify-between relative z-10">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-base transition-all duration-300 border-2 ${
                    currentStep === step
                      ? 'bg-[#0EA5E9] text-white scale-110 border-[#0EA5E9] shadow-md'
                      : currentStep > step
                        ? 'bg-[#0EA5E9] text-white border-[#0EA5E9]'
                        : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  {currentStep > step ? (
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : step}
                </div>
              ))}
            </div>
          </div>

          <div className={currentStep === 1 ? 'block' : 'hidden'}>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] font-heading mb-5 text-center">Your Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-[#1E293B] mb-1.5">Full Name <span className="text-[#F59E0B]">*</span></label>
                <input id="contact-name" type="text" name="name" value={formData.name} onChange={handleInputChange} className={inputClasses} placeholder="Your full name" />
              </div>
              <div>
                <label htmlFor="contact-phone" className="block text-sm font-medium text-[#1E293B] mb-1.5">Contact Number <span className="text-[#F59E0B]">*</span></label>
                <input id="contact-phone" type="tel" name="phone" value={formData.phone} onChange={handleInputChange} className={inputClasses} placeholder="e.g. +92 3XX XXXXXXX" />
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="contact-city" className="block text-sm font-medium text-[#1E293B] mb-1.5">Delivery City <span className="text-[#F59E0B]">*</span></label>
              <input id="contact-city" type="text" name="city" value={formData.city} onChange={handleInputChange} className={inputClasses} placeholder="e.g. Lahore, Karachi, Islamabad" />
            </div>
          </div>

          <div className={currentStep === 2 ? 'block' : 'hidden'}>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] font-heading mb-5 text-center">Furniture Details</h2>
            {prefilledProduct && (
              <div className="mb-4 p-3.5 bg-[#F0F9FF] rounded-xl border border-[#E0F2FE]">
                <p className="text-sm text-[#1E293B]">
                  <ClipboardList className="inline-block w-4 h-4 mr-1 text-[#0EA5E9] -mt-0.5" /> Inquiring about: <span className="font-bold">{prefilledProduct}</span>
                </p>
              </div>
            )}
            <label className="block text-sm font-medium text-[#1E293B] mb-1.5">Dimensions (inches)</label>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <input type="number" name="length" value={formData.length} onChange={handleInputChange} className={inputClasses} placeholder="Length" />
              <input type="number" name="width" value={formData.width} onChange={handleInputChange} className={inputClasses} placeholder="Width" />
              <input type="number" name="height" value={formData.height} onChange={handleInputChange} className={inputClasses} placeholder="Height" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1E293B] mb-1.5">Color Choice</label>
                <input type="text" name="color" value={formData.color} onChange={handleInputChange} className={inputClasses} placeholder="e.g. White, Sky Blue, Natural Wood" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1E293B] mb-1.5">Wood / Material Type</label>
                <select name="material" value={formData.material} onChange={handleInputChange} className={inputClasses}>
                  <option value="">Select material</option>
                  <option value="pine">Pine Wood</option>
                  <option value="oak">Oak Wood</option>
                  <option value="birch">Birch Plywood</option>
                  <option value="mdf">MDF Board</option>
                  <option value="plywood">Plywood</option>
                  <option value="other">Other (specify in notes)</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-[#1E293B] mb-1.5">
                Child&apos;s Name <span className="text-slate-500 font-normal">(for optional engraving)</span>
              </label>
              <input type="text" name="childName" value={formData.childName} onChange={handleInputChange} className={inputClasses} placeholder="Leave blank if not needed" />
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-[#1E293B] mb-1.5">Special Requests / Notes</label>
              <textarea rows="3" name="notes" value={formData.notes} onChange={handleInputChange} className={`${inputClasses} resize-none`} placeholder="Any specific requirements, design preferences, questions, or reference links..." />
            </div>
          </div>

          <div className={currentStep === 3 ? 'block' : 'hidden'}>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] font-heading mb-5 text-center">Reference Design</h2>
            <div className="border-2 border-dashed border-[#E0F2FE] rounded-2xl p-8 text-center hover:border-[#0EA5E9]/50 transition-colors duration-200 bg-[#F8FAFC]">
              <div className="mb-3 flex justify-center">
                <Paperclip className="w-9 h-9 text-[#0EA5E9] opacity-70" aria-hidden="true" />
              </div>
              <p className="font-medium text-[#1E293B]">Share design links in Notes or send photos directly on WhatsApp</p>
              <p className="text-sm text-slate-500 mt-1">Submit this request and we&apos;ll continue on WhatsApp if you have reference photos.</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-5 mt-5 border-t border-slate-100">
            {currentStep > 1 ? (
              <button type="button" onClick={handlePrevStep} className="px-6 py-2.5 rounded-full border border-[#E0F2FE] text-[#1E293B] font-bold hover:bg-[#F0F9FF] transition-colors cursor-pointer">
                Back
              </button>
            ) : <div />}

            {currentStep < 3 ? (
              <button type="button" onClick={handleNextStep} className="px-7 py-2.5 rounded-full bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-bold transition-colors shadow-sm ml-auto cursor-pointer">
                Next Step
              </button>
            ) : (
              <button type="submit" disabled={isSubmitting} className="px-7 py-2.5 rounded-full bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold transition-colors shadow-sm disabled:opacity-50 ml-auto cursor-pointer">
                {isSubmitting ? 'Sending...' : 'Submit Request'}
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

export default InquiryFormWizard;
