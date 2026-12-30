import { motion, AnimatePresence } from 'framer-motion';
import { X, UploadCloud, Loader2 } from 'lucide-react';

const inputClass =
  'w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors';

function CategoryFormModal({
  isOpen,
  editingCategory,
  formData,
  setFormData,
  categories,
  imagePreview,
  onImageChange,
  isSaving,
  onSave,
  onClose,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="bg-bg-card w-full max-w-xl rounded-3xl shadow-2xl relative z-10 border border-border flex flex-col max-h-[90vh]"
          >
            <div className="p-4 md:p-6 border-b border-border flex justify-between items-center">
              <h3 className="text-lg md:text-xl font-bold text-text">{editingCategory ? 'Edit Category' : 'Add New Category'}</h3>
              <button type="button" onClick={onClose} className="text-text-light hover:text-red-500 cursor-pointer p-1 rounded-lg hover:bg-red-50 transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={onSave} className="p-4 md:p-6 overflow-y-auto space-y-4">
              <div className="mb-6 flex flex-col items-center">
                <label className="block text-sm font-bold text-text mb-2 w-full">Category Image</label>
                <div className="w-full h-40 border-2 border-dashed border-border rounded-xl flex items-center justify-center relative hover:bg-bg-alt hover:border-primary transition-colors cursor-pointer overflow-hidden">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center flex flex-col items-center">
                      <UploadCloud size={32} className="text-primary mb-2" />
                      <p className="text-sm font-bold text-text-light">Click to Upload from Device</p>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={onImageChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-bold text-text mb-1">Category Name</label>
                  <input required type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-text mb-1">Parent Category</label>
                  <select value={formData.parent} onChange={(e) => setFormData({ ...formData, parent: e.target.value })} className={inputClass}>
                    <option value="None">None</option>
                    {categories.filter((c) => c.parent === 'None' && c._id !== editingCategory?._id).map((c) => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                  <p className="text-xs text-text-light mt-1">Leave as &quot;None&quot; for main categories.</p>
                </div>
                <div>
                  <label className="block text-sm font-bold text-text mb-1">Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className={inputClass}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-bold text-text mb-1">Description</label>
                  <textarea value={formData.desc} onChange={(e) => setFormData({ ...formData, desc: e.target.value })} className={`${inputClass} resize-none`} rows="3" />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 rounded-xl text-text font-bold hover:bg-bg-alt transition-colors cursor-pointer">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-6 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary-dark transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                  {isSaving && <Loader2 size={16} className="animate-spin" />}
                  {editingCategory ? 'Save Changes' : 'Add Category'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default CategoryFormModal;
