import { useState, useEffect, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import AdminLayout from '../../components/admin/AdminLayout';

const OrdersTab = lazy(() => import('../../components/admin/tabs/OrdersTab'));
const InquiriesTab = lazy(() => import('../../components/admin/tabs/InquiriesTab'));
const ProductsTab = lazy(() => import('../../components/admin/tabs/ProductsTab'));
const CategoriesTab = lazy(() => import('../../components/admin/tabs/CategoriesTab'));
const ReviewsTab = lazy(() => import('../../components/admin/tabs/ReviewsTab'));
const ContentEditorTab = lazy(() => import('../../components/admin/tabs/ContentEditorTab'));
const SettingsTab = lazy(() => import('../../components/admin/tabs/SettingsTab'));

const TabLoader = () => (
  <div className="flex items-center justify-center py-20">
    <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
  </div>
);

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('products');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/');
    }
  }, [navigate]);

  const renderTab = () => {
    switch (activeTab) {
      case 'orders':
        return <OrdersTab />;
      case 'inquiries':
        return <InquiriesTab />;
      case 'products':
        return <ProductsTab />;
      case 'categories':
        return <CategoriesTab />;
      case 'reviews':
        return <ReviewsTab />;
      case 'content':
        return <ContentEditorTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <ProductsTab />;
    }
  };

  return (
    <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      <Helmet>
        <title>Admin Dashboard | HappyBunk Kids Furniture</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Suspense fallback={<TabLoader />}>{renderTab()}</Suspense>
    </AdminLayout>
  );
}

export default AdminDashboard;
