import { motion, AnimatePresence } from 'framer-motion';
import { X, UploadCloud, Loader2, Check } from 'lucide-react';
import { PRODUCT_BADGES, MAX_PRODUCT_BADGES } from '../../../../constants/productBadges';

const inputClass =
  'w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors';

function ProductFormModal({
  isOpen, editingProduct, formData, setFormData, categories, imagePreviews,
  onImageChange, onToggleBadge, onGenerateAI, isLoadingAI, isSaving, onSave, onClose,
}) {
  const setField = (key) => (e) => setFormData({ ...formData, [key]: e.target.value });

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="bg-bg-card w-full max-w-3xl rounded-3xl shadow-2xl relative z-10 border border-border flex flex-col max-h-[90vh]"
          >
            <div className="p-4 md:p-6 border-b border-border flex justify-between items-center">
              <h3 className="text-lg md:text-xl font-bold text-text">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button type="button" onClick={onClose} className="text-text-light hover:text-red-500 cursor-pointer p-1 rounded-lg hover:bg-red-50 transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={onSave} className="p-4 md:p-6 overflow-y-auto space-y-4">
              <div className="mb-6 flex flex-col items-center">
                <label className="block text-sm font-bold text-text mb-2 w-full">Product Images (Upload up to 5)</label>
                <div className="w-full min-h-[10rem] border-2 border-dashed border-border rounded-xl p-4 flex items-center justify-center relative hover:bg-bg-alt hover:border-primary transition-colors cursor-pointer overflow-hidden">
                  {imagePreviews && imagePreviews.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2 w-full">
                      {imagePreviews.map((preview, idx) => (
                        <img key={idx} src={preview} alt={`Preview ${idx}`} className="w-full h-24 object-cover rounded-lg border border-border" />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center flex flex-col items-center">
                      <UploadCloud size={32} className="text-primary mb-2" />
                      <p className="text-sm font-bold text-text-light">Click to Upload Multiple Images from Device</p>
                    </div>
                  )}
                  <input type="file" accept="image/*" multiple onChange={onImageChange} className="absolute inset-0 opacity-0 cursor-pointer" title="Select product images" />
                </div>
                {formData.files && formData.files.length > 0 && (
                  <button
                    type="button" onClick={onGenerateAI} disabled={isLoadingAI}
                    className="mt-3 w-full py-2.5 bg-bg-alt hover:bg-primary hover:text-white border-2 border-primary text-primary rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-sm cursor-pointer"
                  >
                    {isLoadingAI ? <Loader2 size={16} className="animate-spin" /> : <span>Auto-Generate Title &amp; Description with AI</span>}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6">
                  <label className="block text-sm font-bold text-text mb-1">Product Name</label>
                  <input required type="text" value={formData.name} onChange={setField('name')} className={inputClass} />
                </div>
                <div className="sm:col-span-6">
                  <label className="block text-sm font-bold text-text mb-1">Category</label>
                  <select value={formData.parentCategory} onChange={(e) => setFormData({ ...formData, parentCategory: e.target.value, subCategory: '' })} className={inputClass}>
                    <option value="">Select Category</option>
                    {categories.filter((c) => c.parent === 'None' || !c.parent).map((c) => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-8">
                  <label className="block text-sm font-bold text-text mb-1">Sub Category</label>
                  <select value={formData.subCategory} onChange={setField('subCategory')} className={inputClass}>
                    <option value="">Select Sub Category (Optional)</option>
                    {categories.filter((c) => c.parent === formData.parentCategory).map((c) => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-sm font-bold text-text mb-1">Price (Rs)</label>
                  <input type="number" value={formData.price} onChange={setField('price')} className={inputClass} />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-sm font-bold text-text mb-1">Material</label>
                  <input type="text" value={formData.material} onChange={setField('material')} className={inputClass} />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-sm font-bold text-text mb-1">Finish</label>
                  <input type="text" value={formData.finish} onChange={setField('finish')} className={inputClass} />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-sm font-bold text-text mb-1">Age Group</label>
                  <input type="text" value={formData.ageGroup} onChange={setField('ageGroup')} className={inputClass} />
                </div>

                <div className="sm:col-span-12 mt-2">
                  <label className="block text-sm font-bold text-text mb-2">Dimensions (Inches)</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {['length', 'width', 'height'].map((dim) => (
                      <div key={dim}>
                        <input type="number" placeholder={dim[0].toUpperCase() + dim.slice(1)} value={formData[dim]} onChange={setField(dim)} className={inputClass} />
                        <span className="text-xs text-text-light block mt-1 ml-1 capitalize">{dim}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-12 mt-2">
                  <label className="block text-sm font-bold text-text mb-1">Show this product in</label>
                  <p className="text-xs text-text-light mb-3">
                    New Arrival and Best Seller appear as sections on the home page (max {MAX_PRODUCT_BADGES}).
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {PRODUCT_BADGES.map((b) => {
                      const checked = (formData.badges || []).includes(b.value);
                      return (
                        <button
                          key={b.value} type="button" aria-pressed={checked} onClick={() => onToggleBadge(b.value)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                            checked ? b.ringClass : 'bg-bg-alt border-border text-text hover:border-primary'
                          }`}
                        >
                          <span className={`w-4 h-4 rounded flex items-center justify-center border ${checked ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white' : 'border-slate-300 bg-white'}`}>
                            {checked && <Check size={11} strokeWidth={3} />}
                          </span>
                          <span>{b.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-12">
                  <label className="block text-sm font-bold text-text mb-1">Description</label>
                  <textarea value={formData.description} onChange={setField('description')} className={`${inputClass} resize-none`} rows="3" />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 rounded-xl text-text font-bold hover:bg-bg-alt transition-colors cursor-pointer">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-6 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary-dark transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                  {isSaving && <Loader2 size={16} className="animate-spin" />}
                  {editingProduct ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default ProductFormModal;
