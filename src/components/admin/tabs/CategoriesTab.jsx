import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import ConfirmModal from '../../ui/ConfirmModal';
import AlertModal from '../../ui/AlertModal';
import CategoryList from './categories/CategoryList';
import CategoryFormModal from './categories/CategoryFormModal';

const EMPTY_CATEGORY = { name: '', image: '', file: null, status: 'Active', parent: 'None', desc: '' };

function CategoriesTab() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [formData, setFormData] = useState(EMPTY_CATEGORY);
  const [isSaving, setIsSaving] = useState(false);
  const [expandedParents, setExpandedParents] = useState({});
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null });
  const [alertModal, setAlertModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });

  const toggleParent = (parentName) => setExpandedParents((prev) => ({ ...prev, [parentName]: !prev[parentName] }));
  const showError = (message) => setAlertModal({ isOpen: true, title: 'Error', message, type: 'error' });

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch((error) => console.error('Error fetching categories:', error))
      .finally(() => setIsLoading(false));
  }, []);

  const executeDelete = async () => {
    const id = confirmModal.id;
    setConfirmModal({ isOpen: false, id: null });
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      });
      if (res.ok) setCategories((prev) => prev.filter((c) => c._id !== id));
      else showError('Failed to delete category');
    } catch (error) {
      console.error('Error deleting category:', error);
      showError('An error occurred while deleting');
    }
  };

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData(EMPTY_CATEGORY);
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({ name: cat.name, image: cat.image, file: null, status: cat.status || 'Active', parent: cat.parent || 'None', desc: cat.desc || '' });
    setImagePreview(cat.image);
    setIsModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
      setFormData((prev) => ({ ...prev, file }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('parent', formData.parent);
    submitData.append('status', formData.status);
    submitData.append('desc', formData.desc);
    if (formData.file) submitData.append('image', formData.file);

    try {
      const res = await fetch(editingCategory ? `/api/categories/${editingCategory._id}` : '/api/categories', {
        method: editingCategory ? 'PUT' : 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
        body: submitData,
      });
      const textData = await res.text();
      let data;
      try {
        data = JSON.parse(textData);
      } catch {
        console.error('Failed to parse JSON. Server returned:', textData);
        showError('Server error. Check console for details.');
        return;
      }
      if (res.ok) {
        setCategories((prev) => (editingCategory ? prev.map((c) => (c._id === data._id ? data : c)) : [...prev, data]));
        setIsModalOpen(false);
      } else {
        showError(data.message || 'Error saving category');
      }
    } catch (error) {
      console.error('Error saving category:', error);
      showError('An error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-bg-card p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-border">
        <h2 className="text-lg md:text-xl font-bold text-text">Manage Categories</h2>
        <button type="button" onClick={openAddModal} className="w-full sm:w-auto justify-center bg-primary text-white font-bold py-2.5 md:py-3 px-6 rounded-xl hover:bg-primary-dark transition-colors shadow-md hover:shadow-lg flex items-center gap-2 cursor-pointer">
          <Plus size={18} className="md:w-5 md:h-5" /> Add Category
        </button>
      </div>

      <CategoryList
        isLoading={isLoading}
        categories={categories}
        expandedParents={expandedParents}
        toggleParent={toggleParent}
        onEdit={openEditModal}
        onDelete={(id) => setConfirmModal({ isOpen: true, id })}
      />

      <CategoryFormModal
        isOpen={isModalOpen}
        editingCategory={editingCategory}
        formData={formData}
        setFormData={setFormData}
        categories={categories}
        imagePreview={imagePreview}
        onImageChange={handleImageChange}
        isSaving={isSaving}
        onSave={handleSave}
        onClose={() => setIsModalOpen(false)}
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, id: null })}
        onConfirm={executeDelete}
        title="Delete Category"
        message="Are you sure you want to delete this category? This action cannot be undone."
        confirmText="Yes, Delete"
      />
      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={() => setAlertModal((prev) => ({ ...prev, isOpen: false }))}
        title={alertModal.title}
        message={alertModal.message}
        type={alertModal.type}
      />
    </div>
  );
}

export default CategoriesTab;
