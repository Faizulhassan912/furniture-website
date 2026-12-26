import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmModal from '../../ui/ConfirmModal';
import AlertModal from '../../ui/AlertModal';
import { Plus, Edit, Trash2, X, UploadCloud, Loader2, Check } from 'lucide-react';
import {
  PRODUCT_BADGES,
  PRODUCT_BADGE_MAP,
  MAX_PRODUCT_BADGES,
  resolveProductBadges,
  sortProductBadges,
} from '../../../constants/productBadges';

const ADMIN_PAGE_SIZE = 20;

function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(ADMIN_PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    name: '', slug: '', parentCategory: 'Beds', subCategory: '', description: '', image: '', files: [], material: '', ageGroup: '', price: '', featured: false, badges: [], finish: '', length: '', width: '', height: ''
  });

  const [filterBadge, setFilterBadge] = useState('all');
  const [quickEditId, setQuickEditId] = useState(null);
  const [savingBadgeId, setSavingBadgeId] = useState(null);
  const [badgeToast, setBadgeToast] = useState(null);
  const quickPopoverRef = useRef(null);
  const badgeToastTimerRef = useRef(null);

  const fetchProductsAndCategories = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories')
      ]);
      const [prodData, catData] = await Promise.all([
        prodRes.json(),
        catRes.json()
      ]);
      setProducts(Array.isArray(prodData) ? prodData : []);
      setCategories(Array.isArray(catData) ? catData : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProductsAndCategories();
    return () => {
      if (badgeToastTimerRef.current) clearTimeout(badgeToastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!quickEditId) return;
    const handlePointerDown = (e) => {
      if (quickPopoverRef.current && !quickPopoverRef.current.contains(e.target)) {
        setQuickEditId(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setQuickEditId(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [quickEditId]);

  const showBadgeFeedback = (type, text) => {
    setBadgeToast({ type, text });
    if (badgeToastTimerRef.current) clearTimeout(badgeToastTimerRef.current);
    badgeToastTimerRef.current = setTimeout(() => setBadgeToast(null), 2600);
  };

  const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null });
  const [alertModal, setAlertModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });

  const executeDelete = async () => {
    const id = confirmModal.id;
    setConfirmModal({ isOpen: false, id: null });
    const token = localStorage.getItem('adminToken');
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setProducts(products.filter(p => p._id !== id));
      } else {
        setAlertModal({ isOpen: true, title: 'Error', message: 'Failed to delete product', type: 'error' });
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      setAlertModal({ isOpen: true, title: 'Error', message: 'An error occurred while deleting', type: 'error' });
    }
  };

  const handleDelete = (id) => {
    setConfirmModal({ isOpen: true, id });
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ name: '', slug: '', parentCategory: categories.find(c => c.parent === 'None')?.name || '', subCategory: '', description: '', image: '', files: [], material: '', ageGroup: '', price: '', featured: false, badges: [], finish: '', length: '', width: '', height: '' });
    setImagePreviews([]);
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    // Find the parent category of this product's category
    const catObj = categories.find(c => c.name === product.category);
    const pCat = catObj && catObj.parent !== 'None' ? catObj.parent : (catObj?.name || '');
    const sCat = catObj && catObj.parent !== 'None' ? catObj.name : '';
    const resolvedBadges = resolveProductBadges(product);

    setFormData({
      ...product,
      parentCategory: pCat,
      subCategory: sCat,
      files: [],
      price: product.price || '',
      finish: product.finish || '',
      length: product.dimensions?.length || '',
      width: product.dimensions?.width || '',
      height: product.dimensions?.height || '',
      badges: resolvedBadges,
      featured: resolvedBadges.includes('featured'),
    });
    setImagePreviews(product.images && product.images.length > 0 ? product.images : (product.image ? [product.image] : []));
    setIsModalOpen(true);
  };

  const toggleFormBadge = (badgeValue) => {
    const current = Array.isArray(formData.badges) ? formData.badges : [];
    let next;
    if (current.includes(badgeValue)) {
      next = current.filter((b) => b !== badgeValue);
    } else {
      if (current.length >= MAX_PRODUCT_BADGES) return;
      next = sortProductBadges([...current, badgeValue]);
    }
    setFormData({
      ...formData,
      badges: next,
      featured: next.includes('featured'),
    });
  };

  const handleQuickBadgeToggle = async (product, badgeValue) => {
    if (savingBadgeId === product._id) return;

    const currentBadges = resolveProductBadges(product);
    let nextBadges;
    if (currentBadges.includes(badgeValue)) {
      nextBadges = currentBadges.filter((b) => b !== badgeValue);
    } else {
      if (currentBadges.length >= MAX_PRODUCT_BADGES) return;
      nextBadges = sortProductBadges([...currentBadges, badgeValue]);
    }

    const previousSnapshot = {
      badges: product.badges,
      featured: product.featured,
    };

    // Optimistic update
    setProducts((prev) =>
      prev.map((p) =>
        p._id === product._id
          ? { ...p, badges: nextBadges, featured: nextBadges.includes('featured') }
          : p
      )
    );
    setSavingBadgeId(product._id);

    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/products/${product._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ badges: nextBadges }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update badges');
      }

      setProducts((prev) => prev.map((p) => (p._id === data._id ? data : p)));
      showBadgeFeedback('success', `Updated badges for "${product.name}".`);
    } catch (err) {
      // Revert optimistic change on error
      setProducts((prev) =>
        prev.map((p) =>
          p._id === product._id
            ? { ...p, badges: previousSnapshot.badges, featured: previousSnapshot.featured }
            : p
        )
      );
      showBadgeFeedback('error', err.message || 'Could not save badges. Reverted.');
    } finally {
      setSavingBadgeId(null);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const urls = files.map(f => URL.createObjectURL(f));
      setImagePreviews(urls);
      setFormData({ ...formData, files: files });
    }
  };


  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const token = localStorage.getItem('adminToken');

    const submitData = new FormData();
    submitData.append('name', formData.name);
    // Automatically generate slug if new
    const generatedSlug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    submitData.append('slug', formData.slug || generatedSlug);
    submitData.append('category', formData.subCategory || formData.parentCategory);
    submitData.append('description', formData.description);
    submitData.append('material', formData.material || '');
    submitData.append('ageGroup', formData.ageGroup || '');
    submitData.append('price', formData.price || 0);
    submitData.append('stock', 0); // User requested to replace stock with subcategory
    const normalizedBadges = sortProductBadges(formData.badges || []);
    submitData.append('badges', JSON.stringify(normalizedBadges));
    submitData.append('featured', normalizedBadges.includes('featured'));
    submitData.append('finish', formData.finish || '');
    submitData.append('length', formData.length || '');
    submitData.append('width', formData.width || '');
    submitData.append('height', formData.height || '');

    if (formData.files && formData.files.length > 0) {
      formData.files.forEach(f => {
        submitData.append('images', f);
      });
    }

    try {
      const url = editingProduct ? `/api/products/${editingProduct._id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: submitData
      });

      const data = await res.json();
      if (res.ok) {
        if (editingProduct) {
          setProducts(products.map(p => p._id === data._id ? data : p));
        } else {
          setProducts([data, ...products]);
        }
        setIsModalOpen(false);
      } else {
        setAlertModal({ isOpen: true, title: 'Error', message: data.message || 'Error saving product', type: 'error' });
      }
    } catch (error) {
      console.error('Error saving product:', error);
      setAlertModal({ isOpen: true, title: 'Error', message: 'An error occurred while saving.', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const generateDescriptionWithAI = async () => {
    if (!formData.files || formData.files.length === 0) {
      setAlertModal({ isOpen: true, title: 'Error', message: 'Please upload a new image file from your device first to use the AI generator.', type: 'error' });
      return;
    }

    setIsLoadingAI(true);
    const token = localStorage.getItem('adminToken');
    const submitData = new FormData();
    submitData.append('image', formData.files[0]);
    submitData.append('categories', JSON.stringify(categories.map(c => ({ name: c.name, parent: c.parent }))));

    try {
      const res = await fetch('/api/ai/generate-description', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: submitData
      });

      const data = await res.json();
      
      if (res.ok) {
        let newFormData = { 
          ...formData, 
          name: data.title || formData.name, 
          description: data.description || formData.description 
        };

        if (data.category) newFormData.parentCategory = data.category;
        if (data.subCategory) newFormData.subCategory = data.subCategory;
        if (data.material) newFormData.material = data.material;
        if (data.ageGroup) newFormData.ageGroup = data.ageGroup;
        if (data.price) newFormData.price = data.price;
        if (data.finish) newFormData.finish = data.finish;
        if (data.dimensions) {
          newFormData.length = data.dimensions.length || '';
          newFormData.width = data.dimensions.width || '';
          newFormData.height = data.dimensions.height || '';
        }

        setFormData(newFormData);
        setAlertModal({ isOpen: true, title: 'Success', message: 'Details generated and filled successfully!', type: 'success' });
      } else {
        setAlertModal({ isOpen: true, title: 'Error', message: data.message || 'Error generating description', type: 'error' });
      }
    } catch (error) {
      console.error('Error with AI generation:', error);
      setAlertModal({ isOpen: true, title: 'Error', message: 'Failed to connect to AI service.', type: 'error' });
    } finally {
      setIsLoadingAI(false);
    }
  };

  const [filterParentCategory, setFilterParentCategory] = useState('All');
  const [filterSubCategory, setFilterSubCategory] = useState('All');

  // Reset pagination whenever filters change
  useEffect(() => {
    setVisibleCount(ADMIN_PAGE_SIZE);
  }, [filterParentCategory, filterSubCategory, filterBadge]);

  const handleLoadMore = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + ADMIN_PAGE_SIZE);
      setIsLoadingMore(false);
    }, 150);
  };

  const filteredProducts = products.filter(p => {
     let matchParent = true;
     let matchSub = true;
     let matchBadge = true;
     
     if (filterParentCategory !== 'All') {
        const catObj = categories.find(c => c.name === p.category);
        const pCat = catObj && catObj.parent !== 'None' ? catObj.parent : (catObj?.name || p.category);
        matchParent = pCat === filterParentCategory;
     }
     
     if (filterSubCategory !== 'All') {
        matchSub = p.category === filterSubCategory;
     }

     if (filterBadge !== 'all') {
        const pBadges = resolveProductBadges(p);
        matchBadge =
          filterBadge === 'none'
            ? pBadges.length === 0
            : pBadges.includes(filterBadge);
     }
     
     return matchParent && matchSub && matchBadge;
  });

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMoreProducts = visibleCount < filteredProducts.length;

  // Counts computed across ALL loaded products in the catalog
  const badgeSummaryCounts = products.reduce(
    (acc, p) => {
      const pBadges = resolveProductBadges(p);
      for (const b of pBadges) {
        if (acc[b] !== undefined) acc[b] += 1;
      }
      return acc;
    },
    { 'new-arrival': 0, 'best-seller': 0, featured: 0 }
  );

  const overflowBadges = [];
  if (badgeSummaryCounts['new-arrival'] > 8) overflowBadges.push('New Arrival');
  if (badgeSummaryCounts['best-seller'] > 8) overflowBadges.push('Best Seller');

  return (
    <div className="space-y-6">
      <div className="bg-bg-card p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-border space-y-3">
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-text">Manage Products</h2>
            <p className="text-text-light text-xs md:text-sm mt-1">
              {filteredProducts.length} products
              <span className="mx-2 text-border">·</span>
              <span>
                New Arrivals: {badgeSummaryCounts['new-arrival']} · Best Sellers: {badgeSummaryCounts['best-seller']} · Featured: {badgeSummaryCounts.featured}
              </span>
            </p>
          </div>
          <div className="flex flex-col md:flex-row w-full xl:w-auto items-stretch md:items-center gap-3 flex-wrap">
            <select 
              value={filterParentCategory} 
              onChange={(e) => {
                setFilterParentCategory(e.target.value);
                setFilterSubCategory('All');
              }}
              className="w-full md:w-auto px-3 md:px-4 py-2.5 md:py-3 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors text-text text-sm md:text-base"
            >
              <option value="All">All Categories</option>
              {categories.filter(c => c.parent === 'None' || !c.parent).map(cat => (
                <option key={cat._id} value={cat.name}>{cat.name}</option>
              ))}
            </select>

            {filterParentCategory !== 'All' && (
              <select 
                value={filterSubCategory} 
                onChange={(e) => setFilterSubCategory(e.target.value)}
                className="w-full md:w-auto px-3 md:px-4 py-2.5 md:py-3 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors text-text text-sm md:text-base"
              >
                <option value="All">All Sub Categories</option>
                {categories.filter(c => c.parent === filterParentCategory).map(cat => (
                  <option key={cat._id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            )}

            <select
              value={filterBadge}
              onChange={(e) => setFilterBadge(e.target.value)}
              aria-label="Filter by badge"
              className="w-full md:w-auto px-3 md:px-4 py-2.5 md:py-3 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors text-text text-sm md:text-base"
            >
              <option value="all">All badges</option>
              {PRODUCT_BADGES.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
              <option value="none">No badge</option>
            </select>

            <button onClick={openAddModal} className="w-full md:w-auto justify-center bg-primary text-white font-bold py-2.5 md:py-3 px-6 rounded-xl hover:bg-primary-dark transition-colors shadow-md hover:shadow-lg flex items-center gap-2 cursor-pointer mt-2 md:mt-0">
              <Plus size={18} className="md:w-5 md:h-5" /> Add Product
            </button>
          </div>
        </div>

        {overflowBadges.length > 0 && (
          <p className="text-xs text-[#0369A1] bg-[#F0F9FF] border border-[#E0F2FE] rounded-xl px-3 py-2">
            Only the 8 newest items are shown on the home page for {overflowBadges.join(' and ')}.
          </p>
        )}

        {badgeToast && (
          <div
            role="status"
            className={`text-xs font-semibold px-3 py-2 rounded-xl border ${
              badgeToast.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            {badgeToast.text}
          </div>
        )}
      </div>

      <div className="bg-bg-card rounded-3xl shadow-sm border border-border">
        {isLoading ? (
          <div className="flex justify-center items-center p-10 text-primary">
            <Loader2 size={32} className="animate-spin" />
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-border">
              <AnimatePresence mode="popLayout">
                {displayedProducts.map((product) => {
                  const pBadges = resolveProductBadges(product);
                  const isQuickOpen = quickEditId === product._id;
                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      key={product._id}
                      className="flex items-start gap-3 p-3 hover:bg-bg-alt/50 transition-colors"
                    >
                      {product.image ? (
                        <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="w-14 h-14 object-cover rounded-xl border border-border shrink-0" />
                      ) : (
                        <div className="w-14 h-14 bg-bg-alt rounded-xl border border-border flex items-center justify-center text-[10px] text-text-light shrink-0">No Img</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-text truncate">
                          {product.name}
                        </p>
                        <div className="relative mt-1" ref={isQuickOpen ? quickPopoverRef : null}>
                          <button
                            type="button"
                            onClick={() =>
                              setQuickEditId(isQuickOpen ? null : product._id)
                            }
                            aria-expanded={isQuickOpen}
                            className="inline-flex flex-wrap items-center gap-1 text-left cursor-pointer"
                            title="Quick edit badges"
                          >
                            {pBadges.length > 0 ? (
                              pBadges.map((val) => {
                                const b = PRODUCT_BADGE_MAP[val];
                                return b ? (
                                  <span
                                    key={b.value}
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${b.chipClass}`}
                                  >
                                    {b.label}
                                  </span>
                                ) : null;
                              })
                            ) : (
                              <span className="text-[11px] text-text-light border border-dashed border-border rounded-full px-2 py-0.5">
                                — Badges
                              </span>
                            )}
                          </button>

                          {isQuickOpen && (
                            <div className="absolute left-0 top-full mt-1.5 w-56 bg-white rounded-2xl shadow-xl border border-[#E0F2FE] p-3 z-40">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                                Show this product in
                              </p>
                              <div className="space-y-1.5">
                                {PRODUCT_BADGES.map((b) => {
                                  const checked = pBadges.includes(b.value);
                                  const isSavingThis = savingBadgeId === product._id;
                                  return (
                                    <button
                                      key={b.value}
                                      type="button"
                                      disabled={isSavingThis}
                                      onClick={() => handleQuickBadgeToggle(product, b.value)}
                                      className={`w-full px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer disabled:opacity-60 ${
                                        checked
                                          ? b.ringClass
                                          : 'bg-white border-[#E0F2FE] text-[#1E293B] hover:border-[#0EA5E9]'
                                      }`}
                                    >
                                      <span>{b.label}</span>
                                      <span
                                        className={`w-4 h-4 rounded flex items-center justify-center border ${
                                          checked
                                            ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white'
                                            : 'border-slate-300 bg-white'
                                        }`}
                                      >
                                        {checked && <Check size={11} strokeWidth={3} />}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                        <p className="text-[10px] text-text-light mt-1">{product.category}</p>
                        <p className="text-xs font-bold text-primary mt-0.5">{product.price ? `Rs ${product.price}` : 'Rs 0'}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button onClick={() => openEditModal(product)} className="text-blue-500 hover:text-blue-700 p-1.5 rounded-lg transition-colors cursor-pointer" title="Edit">
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDelete(product._id)} className="text-red-500 hover:text-red-700 p-1.5 rounded-lg transition-colors cursor-pointer" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {filteredProducts.length === 0 && (
                <p className="p-8 text-center text-text-light">No products found.</p>
              )}
            </div>

            {/* Desktop Table View */}
            <div className={`hidden md:block ${quickEditId ? 'overflow-visible' : 'overflow-x-auto'}`}>
              <table className="w-full text-left">
                <thead className="bg-bg-alt text-text-light text-sm">
                  <tr>
                    <th className="p-4 font-semibold w-24 rounded-tl-3xl">Image</th>
                    <th className="p-4 font-semibold">Product Name</th>
                    <th className="p-4 font-semibold">Category</th>
                    <th className="p-4 font-semibold">Badges</th>
                    <th className="p-4 font-semibold">Price / Stock</th>
                    <th className="p-4 font-semibold text-right rounded-tr-3xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                <AnimatePresence mode="popLayout">
                  {displayedProducts.map((product, rowIdx) => {
                    const pBadges = resolveProductBadges(product);
                    const isQuickOpen = quickEditId === product._id;
                    const openUpward =
                      displayedProducts.length > 3 && rowIdx >= displayedProducts.length - 2;
                    return (
                    <motion.tr 
                      layout
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.3 } }}
                      transition={{ duration: 0.5, ease: "easeInOut" }}
                      key={product._id} 
                      className="hover:bg-bg-alt/50 transition-colors"
                    >
                      <td className="p-4">
                        {product.image ? (
                          <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="w-16 h-12 object-cover rounded-lg border border-border" />
                        ) : (
                          <div className="w-16 h-12 bg-bg-alt rounded-lg border border-border flex items-center justify-center text-xs text-text-light">No Img</div>
                        )}
                      </td>
                      <td className="p-4 font-bold text-text">
                        {product.name}
                      </td>
                      <td className="p-4">
                        <span className="bg-bg-alt text-text-light text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap border border-border">
                          {product.category}
                        </span>
                      </td>
                      <td className="p-4 relative">
                        <div ref={isQuickOpen ? quickPopoverRef : null} className="inline-block">
                          <button
                            type="button"
                            onClick={() =>
                              setQuickEditId(isQuickOpen ? null : product._id)
                            }
                            aria-expanded={isQuickOpen}
                            title="Click to edit badges"
                            className="inline-flex flex-wrap items-center gap-1.5 rounded-xl px-2 py-1 -mx-2 -my-1 hover:bg-[#F0F9FF] transition-colors cursor-pointer text-left"
                          >
                            {pBadges.length > 0 ? (
                              pBadges.map((val) => {
                                const b = PRODUCT_BADGE_MAP[val];
                                return b ? (
                                  <span
                                    key={b.value}
                                    className={`px-2.5 py-1 rounded-full text-[10.5px] leading-none font-semibold uppercase tracking-wide ${b.chipClass}`}
                                  >
                                    {b.label}
                                  </span>
                                ) : null;
                              })
                            ) : (
                              <span className="text-sm text-text-light px-1">—</span>
                            )}
                          </button>

                          {isQuickOpen && (
                            <div
                              className={`absolute left-4 ${
                                openUpward ? 'bottom-full mb-1' : 'top-full mt-1'
                              } w-56 bg-white rounded-2xl shadow-xl border border-[#E0F2FE] p-3 z-40`}
                            >
                              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                                Show this product in
                              </p>
                              <div className="space-y-1.5">
                                {PRODUCT_BADGES.map((b) => {
                                  const checked = pBadges.includes(b.value);
                                  const isSavingThis = savingBadgeId === product._id;
                                  return (
                                    <button
                                      key={b.value}
                                      type="button"
                                      disabled={isSavingThis}
                                      onClick={() => handleQuickBadgeToggle(product, b.value)}
                                      className={`w-full px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer disabled:opacity-60 ${
                                        checked
                                          ? b.ringClass
                                          : 'bg-white border-[#E0F2FE] text-[#1E293B] hover:border-[#0EA5E9]'
                                      }`}
                                    >
                                      <span>{b.label}</span>
                                      <span
                                        className={`w-4 h-4 rounded flex items-center justify-center border ${
                                          checked
                                            ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white'
                                            : 'border-slate-300 bg-white'
                                        }`}
                                      >
                                        {checked && <Check size={11} strokeWidth={3} />}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-sm text-text-light">
                        <span className="font-bold text-text">{product.price ? `Rs ${product.price}` : 'Rs 0'}</span><br/>
                        <span className="text-xs opacity-70">Stock: {product.stock || 0}</span>
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => openEditModal(product)} className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition-colors mr-2 cursor-pointer" title="Edit">
                          <Edit size={18} />
                        </button>
                        <button onClick={() => handleDelete(product._id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors cursor-pointer" title="Delete">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </motion.tr>
                    );
                  })}
                </AnimatePresence>
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan="6" className="p-8 text-center text-text-light">No products found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {filteredProducts.length > 0 && (
              <div className="border-t border-border px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-text-light">
                  Showing <span className="font-bold text-text">{displayedProducts.length}</span> of{' '}
                  <span className="font-bold text-text">{filteredProducts.length}</span> products
                </p>
                {hasMoreProducts && (
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {isLoadingMore && <Loader2 size={16} className="animate-spin" />}
                    {isLoadingMore
                      ? 'Loading...'
                      : `Load More (${Math.min(ADMIN_PAGE_SIZE, filteredProducts.length - visibleCount)} more)`}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            ></motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-bg-card w-full max-w-3xl rounded-3xl shadow-2xl relative z-10 border border-border flex flex-col max-h-[90vh]"
            >
              <div className="p-4 md:p-6 border-b border-border flex justify-between items-center">
                <h3 className="text-lg md:text-xl font-bold text-text">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                <button type="button" onClick={() => setIsModalOpen(false)} className="text-text-light hover:text-red-500 cursor-pointer p-1 rounded-lg hover:bg-red-50 transition-colors">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-4 md:p-6 overflow-y-auto space-y-4">
                
                {/* Image Upload Area */}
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
                    <input 
                      type="file" 
                      accept="image/*" 
                      multiple
                      onChange={handleImageChange} 
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      title="Select product images"
                    />
                  </div>
                  {formData.files && formData.files.length > 0 && (
                    <button 
                      type="button" 
                      onClick={generateDescriptionWithAI}
                      disabled={isLoadingAI}
                      className="mt-3 w-full py-2.5 bg-bg-alt hover:bg-primary hover:text-white border-2 border-primary text-primary rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-sm cursor-pointer"
                    >
                      {isLoadingAI ? <Loader2 size={16} className="animate-spin" /> : <span>Auto-Generate Title & Description with AI</span>}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-6">
                    <label className="block text-sm font-bold text-text mb-1">Product Name</label>
                    <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors" />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-sm font-bold text-text mb-1">Category</label>
                    <select value={formData.parentCategory} onChange={e => setFormData({...formData, parentCategory: e.target.value, subCategory: ''})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors">
                      <option value="">Select Category</option>
                      {categories.filter(c => c.parent === 'None' || !c.parent).map(c => (
                        <option key={c._id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-8">
                    <label className="block text-sm font-bold text-text mb-1">Sub Category</label>
                    <select value={formData.subCategory} onChange={e => setFormData({...formData, subCategory: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors">
                      <option value="">Select Sub Category (Optional)</option>
                      {categories.filter(c => c.parent === formData.parentCategory).map(c => (
                        <option key={c._id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-sm font-bold text-text mb-1">Price (Rs)</label>
                    <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors" />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-sm font-bold text-text mb-1">Material</label>
                    <input type="text" value={formData.material} onChange={e => setFormData({...formData, material: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors" />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-sm font-bold text-text mb-1">Finish</label>
                    <input type="text" value={formData.finish} onChange={e => setFormData({...formData, finish: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors" />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-sm font-bold text-text mb-1">Age Group</label>
                    <input type="text" value={formData.ageGroup} onChange={e => setFormData({...formData, ageGroup: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors" />
                  </div>
                  
                  {/* Dimensions */}
                  <div className="sm:col-span-12 mt-2">
                    <label className="block text-sm font-bold text-text mb-2">Dimensions (Inches)</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <input type="number" placeholder="Length" value={formData.length} onChange={e => setFormData({...formData, length: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors" />
                        <span className="text-xs text-text-light block mt-1 ml-1">Length</span>
                      </div>
                      <div>
                        <input type="number" placeholder="Width" value={formData.width} onChange={e => setFormData({...formData, width: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors" />
                        <span className="text-xs text-text-light block mt-1 ml-1">Width</span>
                      </div>
                      <div>
                        <input type="number" placeholder="Height" value={formData.height} onChange={e => setFormData({...formData, height: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors" />
                        <span className="text-xs text-text-light block mt-1 ml-1">Height</span>
                      </div>
                    </div>
                  </div>
                  <div className="sm:col-span-12 mt-2">
                    <label className="block text-sm font-bold text-text mb-1">
                      Show this product in
                    </label>
                    <p className="text-xs text-text-light mb-3">
                      New Arrival and Best Seller appear as sections on the home page (max {MAX_PRODUCT_BADGES}).
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {PRODUCT_BADGES.map((b) => {
                        const checked = (formData.badges || []).includes(b.value);
                        return (
                          <button
                            key={b.value}
                            type="button"
                            aria-pressed={checked}
                            onClick={() => toggleFormBadge(b.value)}
                            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                              checked
                                ? b.ringClass
                                : 'bg-bg-alt border-border text-text hover:border-primary'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center border ${
                                checked
                                  ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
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
                    <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-bg-alt border border-border outline-none focus:border-primary transition-colors resize-none" rows="3"></textarea>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 rounded-xl text-text font-bold hover:bg-bg-alt transition-colors cursor-pointer">Cancel</button>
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

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, id: null })}
        onConfirm={executeDelete}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Yes, Delete"
      />
      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={() => setAlertModal({ ...alertModal, isOpen: false })}
        title={alertModal.title}
        message={alertModal.message}
        type={alertModal.type}
      />
    </div>
  );
}

export default ProductsTab;
