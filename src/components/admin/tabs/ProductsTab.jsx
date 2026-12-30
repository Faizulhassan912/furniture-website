import { useState, useEffect, useRef, useCallback } from 'react';
import ConfirmModal from '../../ui/ConfirmModal';
import AlertModal from '../../ui/AlertModal';
import ProductToolbar from './products/ProductToolbar';
import ProductTable from './products/ProductTable';
import ProductFormModal from './products/ProductFormModal';
import { ADMIN_PAGE_SIZE, EMPTY_FORM, toggleBadgeList, buildProductFormData } from './products/productFormUtils';
import { resolveProductBadges } from '../../../constants/productBadges';

function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [filterParentCategory, setFilterParentCategory] = useState('All');
  const [filterSubCategory, setFilterSubCategory] = useState('All');
  const [filterBadge, setFilterBadge] = useState('all');
  const [quickEditId, setQuickEditId] = useState(null);
  const [savingBadgeId, setSavingBadgeId] = useState(null);
  const [badgeToast, setBadgeToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null });
  const [alertModal, setAlertModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });
  const quickPopoverRef = useRef(null);
  const badgeToastTimerRef = useRef(null);

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((catData) => setCategories(Array.isArray(catData) ? catData : []))
      .catch((error) => console.error('Error fetching categories:', error));
    return () => { if (badgeToastTimerRef.current) clearTimeout(badgeToastTimerRef.current); };
  }, []);

  const fetchProductPage = useCallback(async (pageNum, append = false) => {
    if (append) setIsLoadingMore(true);
    else setIsLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(pageNum), limit: String(ADMIN_PAGE_SIZE), sort: 'newest' });
      const activeCat = filterSubCategory !== 'All' ? filterSubCategory : filterParentCategory;
      if (activeCat && activeCat !== 'All') qs.set('category', activeCat);
      if (filterBadge !== 'all' && filterBadge !== 'none') qs.set('badge', filterBadge);
      const res = await fetch(`/api/products?${qs.toString()}`);
      const data = await res.json();
      const list = Array.isArray(data?.products) ? data.products : Array.isArray(data) ? data : [];
      const filteredList = filterBadge === 'none' ? list.filter((p) => resolveProductBadges(p).length === 0) : list;
      setProducts((prev) => (append ? [...prev, ...filteredList] : filteredList));
      setTotalProducts(typeof data?.total === 'number' ? data.total : filteredList.length);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [filterParentCategory, filterSubCategory, filterBadge]);

  useEffect(() => { setPage(1); fetchProductPage(1, false); }, [fetchProductPage]);

  useEffect(() => {
    if (!quickEditId) return;
    const onDown = (e) => { if (quickPopoverRef.current && !quickPopoverRef.current.contains(e.target)) setQuickEditId(null); };
    const onKey = (e) => { if (e.key === 'Escape') setQuickEditId(null); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [quickEditId]);

  const showAlert = (title, message, type = 'error') => setAlertModal({ isOpen: true, title, message, type });
  const showBadgeFeedback = (type, text) => {
    setBadgeToast({ type, text });
    if (badgeToastTimerRef.current) clearTimeout(badgeToastTimerRef.current);
    badgeToastTimerRef.current = setTimeout(() => setBadgeToast(null), 2600);
  };

  const executeDelete = async () => {
    const id = confirmModal.id;
    setConfirmModal({ isOpen: false, id: null });
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      });
      if (res.ok) { setProducts((prev) => prev.filter((p) => p._id !== id)); setTotalProducts((t) => Math.max(0, t - 1)); }
      else showAlert('Error', 'Failed to delete product');
    } catch { showAlert('Error', 'An error occurred while deleting'); }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ ...EMPTY_FORM, parentCategory: categories.find((c) => c.parent === 'None')?.name || '' });
    setImagePreviews([]);
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    const catObj = categories.find((c) => c.name === product.category);
    const badges = resolveProductBadges(product);
    setFormData({
      ...product,
      parentCategory: catObj && catObj.parent !== 'None' ? catObj.parent : catObj?.name || '',
      subCategory: catObj && catObj.parent !== 'None' ? catObj.name : '',
      files: [], price: product.price || '', finish: product.finish || '',
      length: product.dimensions?.length || '', width: product.dimensions?.width || '', height: product.dimensions?.height || '',
      badges, featured: badges.includes('featured'),
    });
    setImagePreviews(product.images?.length > 0 ? product.images : product.image ? [product.image] : []);
    setIsModalOpen(true);
  };

  const handleQuickBadgeToggle = async (product, badgeValue) => {
    if (savingBadgeId === product._id) return;
    const prevBadges = product.badges;
    const prevFeatured = product.featured;
    const nextBadges = toggleBadgeList(resolveProductBadges(product), badgeValue);
    setProducts((prev) => prev.map((p) => (p._id === product._id ? { ...p, badges: nextBadges, featured: nextBadges.includes('featured') } : p)));
    setSavingBadgeId(product._id);
    try {
      const res = await fetch(`/api/products/${product._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
        body: JSON.stringify({ badges: nextBadges }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update badges');
      setProducts((prev) => prev.map((p) => (p._id === data._id ? data : p)));
      showBadgeFeedback('success', `Updated badges for "${product.name}".`);
    } catch (err) {
      setProducts((prev) => prev.map((p) => (p._id === product._id ? { ...p, badges: prevBadges, featured: prevFeatured } : p)));
      showBadgeFeedback('error', err.message || 'Could not save badges. Reverted.');
    } finally { setSavingBadgeId(null); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch(editingProduct ? `/api/products/${editingProduct._id}` : '/api/products', {
        method: editingProduct ? 'PUT' : 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
        body: buildProductFormData(formData),
      });
      const data = await res.json();
      if (res.ok) {
        if (editingProduct) setProducts((prev) => prev.map((p) => (p._id === data._id ? data : p)));
        else { setProducts((prev) => [data, ...prev]); setTotalProducts((t) => t + 1); }
        setIsModalOpen(false);
      } else showAlert('Error', data.message || 'Error saving product');
    } catch { showAlert('Error', 'An error occurred while saving.'); } finally { setIsSaving(false); }
  };

  const generateDescriptionWithAI = async () => {
    if (!formData.files?.length) return showAlert('Error', 'Please upload a new image file first to use the AI generator.');
    setIsLoadingAI(true);
    const submitData = new FormData();
    submitData.append('image', formData.files[0]);
    submitData.append('categories', JSON.stringify(categories.map((c) => ({ name: c.name, parent: c.parent }))));
    try {
      const res = await fetch('/api/ai/generate-description', {
        method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }, body: submitData,
      });
      const data = await res.json();
      if (res.ok) {
        setFormData((prev) => ({
          ...prev, name: data.title || prev.name, description: data.description || prev.description,
          parentCategory: data.category || prev.parentCategory, subCategory: data.subCategory || prev.subCategory,
          material: data.material || prev.material, ageGroup: data.ageGroup || prev.ageGroup, price: data.price || prev.price,
          finish: data.finish || prev.finish, length: data.dimensions?.length || prev.length, width: data.dimensions?.width || prev.width, height: data.dimensions?.height || prev.height,
        }));
        showAlert('Success', 'Details generated and filled successfully!', 'success');
      } else showAlert('Error', data.message || 'Error generating description');
    } catch { showAlert('Error', 'Failed to connect to AI service.'); } finally { setIsLoadingAI(false); }
  };

  const badgeSummaryCounts = products.reduce((acc, p) => {
    resolveProductBadges(p).forEach((b) => { if (acc[b] !== undefined) acc[b] += 1; });
    return acc;
  }, { 'new-arrival': 0, 'best-seller': 0, featured: 0 });
  const overflowBadges = [...(badgeSummaryCounts['new-arrival'] > 8 ? ['New Arrival'] : []), ...(badgeSummaryCounts['best-seller'] > 8 ? ['Best Seller'] : [])];

  return (
    <div className="space-y-6">
      <ProductToolbar
        filteredCount={totalProducts} badgeSummaryCounts={badgeSummaryCounts} categories={categories}
        filterParentCategory={filterParentCategory} onParentCategoryChange={(v) => { setFilterParentCategory(v); setFilterSubCategory('All'); }}
        filterSubCategory={filterSubCategory} onSubCategoryChange={setFilterSubCategory} filterBadge={filterBadge} onBadgeChange={setFilterBadge}
        overflowBadges={overflowBadges} badgeToast={badgeToast} onAddProduct={openAddModal}
      />
      <ProductTable
        isLoading={isLoading} displayedProducts={products} filteredCount={totalProducts}
        pageSize={ADMIN_PAGE_SIZE} hasMoreProducts={products.length < totalProducts} isLoadingMore={isLoadingMore}
        onLoadMore={() => { const next = page + 1; setPage(next); fetchProductPage(next, true); }}
        quickEditId={quickEditId} setQuickEditId={setQuickEditId} quickPopoverRef={quickPopoverRef}
        savingBadgeId={savingBadgeId} onQuickBadgeToggle={handleQuickBadgeToggle} onEdit={openEditModal} onDelete={(id) => setConfirmModal({ isOpen: true, id })}
      />
      <ProductFormModal
        isOpen={isModalOpen} editingProduct={editingProduct} formData={formData} setFormData={setFormData} categories={categories}
        imagePreviews={imagePreviews} onImageChange={(e) => { const f = Array.from(e.target.files); if (f.length) { setImagePreviews(f.map((x) => URL.createObjectURL(x))); setFormData((p) => ({ ...p, files: f })); } }}
        onToggleBadge={(val) => setFormData((p) => { const next = toggleBadgeList(p.badges || [], val); return { ...p, badges: next, featured: next.includes('featured') }; })}
        onGenerateAI={generateDescriptionWithAI} isLoadingAI={isLoadingAI} isSaving={isSaving} onSave={handleSave} onClose={() => setIsModalOpen(false)}
      />
      <ConfirmModal isOpen={confirmModal.isOpen} onClose={() => setConfirmModal({ isOpen: false, id: null })} onConfirm={executeDelete} title="Delete Product" message="Are you sure you want to delete this product? This action cannot be undone." confirmText="Yes, Delete" />
      <AlertModal isOpen={alertModal.isOpen} onClose={() => setAlertModal((p) => ({ ...p, isOpen: false }))} title={alertModal.title} message={alertModal.message} type={alertModal.type} />
    </div>
  );
}

export default ProductsTab;
