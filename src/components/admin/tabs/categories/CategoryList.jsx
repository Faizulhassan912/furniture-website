import { motion, AnimatePresence } from 'framer-motion';
import { Edit, Trash2, Loader2, ChevronDown, ChevronRight } from 'lucide-react';

function buildSortedCategories(categories, expandedParents) {
  const parents = categories.filter((c) => c.parent === 'None' || !c.parent);
  const sortedList = [];
  parents.forEach((parent) => {
    const children = categories.filter((c) => c.parent === parent.name);
    sortedList.push({ ...parent, isChild: false, hasChildren: children.length > 0 });
    if (expandedParents[parent.name]) {
      children.forEach((child) => sortedList.push({ ...child, isChild: true }));
    }
  });
  return sortedList;
}

function CategoryList({ isLoading, categories, expandedParents, toggleParent, onEdit, onDelete }) {
  if (isLoading) {
    return (
      <div className="bg-bg-card rounded-3xl overflow-hidden shadow-sm border border-border flex justify-center items-center p-10 text-primary">
        <Loader2 size={32} className="animate-spin" />
      </div>
    );
  }

  const sortedList = buildSortedCategories(categories, expandedParents);

  return (
    <div className="bg-bg-card rounded-3xl overflow-hidden shadow-sm border border-border">
      {/* Mobile Card View */}
      <div className="md:hidden divide-y divide-border">
        <AnimatePresence>
          {sortedList.map((cat) => (
            <motion.div
              layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              key={cat._id}
              className={`flex items-center gap-3 p-3 hover:bg-bg-alt/30 transition-colors ${cat.isChild ? 'bg-bg-alt/10 pl-6' : ''}`}
            >
              <div className="flex items-center gap-2">
                {cat.isChild && <span className="text-text-light/50 font-light text-xs">└─</span>}
                {cat.image ? (
                  <img src={cat.image} alt={cat.name} className="w-12 h-12 object-cover rounded-xl border border-border shrink-0" />
                ) : (
                  <div className="w-12 h-12 bg-bg-alt rounded-xl border border-border flex items-center justify-center text-[10px] text-text-light shrink-0">No Img</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm text-text truncate">{cat.name}</span>
                  {cat.hasChildren && (
                    <button type="button" onClick={() => toggleParent(cat.name)} className="p-0.5 hover:bg-bg-alt rounded text-text-light hover:text-primary transition-colors cursor-pointer">
                      {expandedParents[cat.name] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-text-light mt-0.5">{cat.isChild ? `Child of ${cat.parent}` : 'Main Category'}</p>
                <span className={`inline-block mt-1 text-[8px] px-1.5 py-0.5 rounded-full font-bold ${cat.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {cat.status}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => onEdit(cat)} className="text-blue-500 hover:text-blue-700 p-1.5 rounded-lg transition-colors cursor-pointer" title="Edit"><Edit size={16} /></button>
                <button type="button" onClick={() => onDelete(cat._id)} className="text-red-500 hover:text-red-700 p-1.5 rounded-lg transition-colors cursor-pointer" title="Delete"><Trash2 size={16} /></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {categories.length === 0 && <p className="p-8 text-center text-text-light text-sm">No categories found.</p>}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-bg-alt text-text-light text-sm">
            <tr>
              <th className="p-4 font-semibold w-24">Image</th>
              <th className="p-4 font-semibold">Category Name</th>
              <th className="p-4 font-semibold">Parent Category</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <AnimatePresence>
              {sortedList.map((cat) => (
                <motion.tr
                  layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  key={cat._id}
                  className={`hover:bg-bg-alt/30 transition-colors ${cat.isChild ? 'bg-bg-alt/10' : ''}`}
                >
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {cat.isChild && <span className="text-text-light/50 ml-4 font-light">└─</span>}
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} className="w-12 h-10 object-cover rounded-lg border border-border shrink-0" />
                      ) : (
                        <div className="w-12 h-10 bg-bg-alt rounded-lg border border-border flex items-center justify-center text-xs text-text-light shrink-0">No Img</div>
                      )}
                    </div>
                  </td>
                  <td className="p-4 font-bold text-text">
                    <div className="flex items-center gap-2">
                      <span>{cat.name}</span>
                      {cat.hasChildren && (
                        <button
                          type="button" onClick={() => toggleParent(cat.name)}
                          className="p-1 hover:bg-bg-alt rounded text-text-light hover:text-primary transition-colors cursor-pointer"
                          title={expandedParents[cat.name] ? 'Collapse Subcategories' : 'Expand Subcategories'}
                        >
                          {expandedParents[cat.name] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-text-light">{cat.isChild ? cat.parent : 'None'}</td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-bold ${cat.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {cat.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button type="button" onClick={() => onEdit(cat)} className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition-colors mr-2 cursor-pointer" title="Edit"><Edit size={18} /></button>
                    <button type="button" onClick={() => onDelete(cat._id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors cursor-pointer" title="Delete"><Trash2 size={18} /></button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
            {categories.length === 0 && (
              <tr><td colSpan="5" className="p-8 text-center text-text-light">No categories found. Click &quot;Add Category&quot; to create one.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CategoryList;
