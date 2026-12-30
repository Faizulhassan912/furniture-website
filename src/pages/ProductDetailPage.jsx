import { useParams, Link } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import { Frown } from 'lucide-react';
import Button from '../components/ui/Button';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import AlertModal from '../components/ui/AlertModal';
import ProductGallery from '../components/product/ProductGallery';
import ProductInfoPanel from '../components/product/ProductInfoPanel';
import ProductReviewsSection from '../components/product/ProductReviewsSection';
import RelatedProductsSlider from '../components/product/RelatedProductsSlider';
import ProductLightbox from '../components/product/ProductLightbox';
import { useCart } from '../context/CartContext';
import { useProducts } from '../hooks/useProducts';
import { useSettings } from '../context/SettingsContext';

const getPrefix = (name) => name?.split(' ').slice(0, 2).join(' ').toLowerCase();

function getRelatedProducts(products, product, categories) {
  if (!products || !product) return [];
  const currentCat = categories.find((c) => c.name === product.category);
  const parentName =
    currentCat?.parent === 'None' || !currentCat?.parent ? currentCat?.name : currentCat?.parent;
  const relatedCatNames = categories
    .filter((c) => c.name === parentName || c.parent === parentName)
    .map((c) => c.name);
  const others = products.filter((p) => (p._id || p.id) !== (product._id || product.id));
  const sameParentDiffSub = others.filter(
    (p) => relatedCatNames.includes(p.category) && p.category !== product.category
  );

  const related = [];
  const seenSubs = new Set();
  for (const p of sameParentDiffSub) {
    if (!seenSubs.has(p.category)) {
      seenSubs.add(p.category);
      related.push(p);
    }
  }
  for (const p of sameParentDiffSub) {
    if (related.length >= 12) break;
    if (!related.some((r) => (r._id || r.id) === (p._id || p.id))) related.push(p);
  }
  if (related.length < 4) {
    for (const p of others.filter((x) => x.category === product.category)) {
      if (related.length >= 12) break;
      if (!related.some((r) => (r._id || r.id) === (p._id || p.id))) related.push(p);
    }
  }
  if (related.length < 4) {
    for (const p of others) {
      if (related.length >= 12) break;
      if (!related.some((r) => (r._id || r.id) === (p._id || p.id))) related.push(p);
    }
  }
  return related;
}

function ProductDetailPage() {
  const { slug } = useParams();
  const { products, loading } = useProducts();
  const product = products
    ? products.find((p) => p.slug === slug || String(p._id || p.id) === slug)
    : null;
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [zoomedImage, setZoomedImage] = useState(null);
  const [alertModal, setAlertModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });
  const { addToCart } = useCart();
  const { settings } = useSettings();

  const whatsappNumber = settings?.settings?.whatsapp?.replace(/\D/g, '') || '923000000000';

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const galleryImages = useMemo(() => {
    if (product?.images?.length > 1) return product.images;
    const sameCat = (products || []).filter(
      (p) =>
        p.category === product?.category &&
        (p._id || p.id) !== (product?._id || product?.id) &&
        getPrefix(p.name) === getPrefix(product?.name)
    );
    return [...(product?.image ? [product.image] : []), ...sameCat.map((p) => p.image).filter(Boolean)].slice(0, 4);
  }, [product, products]);

  const [selectedImage, setSelectedImage] = useState(galleryImages[0] || product?.image);

  useEffect(() => {
    if (galleryImages.length > 0 && !galleryImages.includes(selectedImage)) {
      setSelectedImage(galleryImages[0]);
    }
  }, [galleryImages, selectedImage]);

  useEffect(() => {
    if (!product?.name) return;
    fetch('/api/reviews?all=false')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.reviews || [];
        setReviews(list.filter((r) => r.product === product.name));
      })
      .catch((err) => console.error('Error fetching reviews:', err));
  }, [product?.name]);

  useEffect(() => {
    if (galleryImages.length <= 1) return;
    const id = setInterval(() => {
      setSelectedImage((prev) => {
        const idx = galleryImages.indexOf(prev);
        return galleryImages[idx === -1 ? 0 : (idx + 1) % galleryImages.length];
      });
    }, 4000);
    return () => clearInterval(id);
  }, [galleryImages]);

  if (loading) {
    return (
      <section className="bg-bg py-32 flex justify-center items-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </section>
    );
  }

  if (!product) {
    return (
      <section className="bg-bg py-32">
        <div className="max-w-xl mx-auto px-4 text-center">
          <div className="flex justify-center mb-4"><Frown className="w-16 h-16 text-text-light/50" /></div>
          <h1 className="text-3xl font-bold text-text font-heading">Product Not Found</h1>
          <p className="mt-4 text-text-light">The product you're looking for doesn't exist or has been removed.</p>
          <div className="mt-6"><Button href="/collection" variant="primary">Back to Collection</Button></div>
        </div>
      </section>
    );
  }

  const relatedList = getRelatedProducts(products, product, categories);
  const reviewCount = reviews.length;
  const ratingValue = reviewCount > 0 ? reviews.reduce((s, r) => s + (Number(r.rating) || 5), 0) / reviewCount : 0;

  return (
    <PageTransition>
      <SEO
        title={product.name}
        description={product.description}
        image={product.image || '/og-default.jpg'}
        productSchema={{ name: product.name, description: product.description, images: galleryImages, price: product.price, category: product.category, stock: product.stock, reviewCount, ratingValue }}
      />
      <section className="bg-bg section-y">
        <div className="site-container">
          <nav className="mb-4 md:mb-6 text-sm text-text-light">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span className="mx-2 text-border">/</span>
            <Link to="/collection" className="hover:text-primary transition-colors">Collection</Link>
            <span className="mx-2 text-border">/</span>
            <span className="text-text font-medium">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-6 lg:gap-8">
            <ProductGallery
              productName={product.name}
              galleryImages={galleryImages}
              selectedImage={selectedImage}
              onSelectImage={setSelectedImage}
              onOpenLightbox={(img) => { setZoomedImage(img); setIsLightboxOpen(true); }}
            />
            <ProductInfoPanel product={product} whatsappNumber={whatsappNumber} onAddToCart={addToCart} />
          </div>

          <ProductReviewsSection
            productName={product.name}
            reviews={reviews}
            onAlert={(title, message, type) => setAlertModal({ isOpen: true, title, message, type })}
          />
          <RelatedProductsSlider relatedList={relatedList} onAddToCart={addToCart} />
        </div>
      </section>

      <ProductLightbox
        isOpen={isLightboxOpen}
        productName={product.name}
        galleryImages={galleryImages}
        zoomedImage={zoomedImage}
        onSelectImage={setZoomedImage}
        onClose={() => setIsLightboxOpen(false)}
      />
      <AlertModal
        isOpen={alertModal.isOpen}
        onClose={() => setAlertModal((prev) => ({ ...prev, isOpen: false }))}
        title={alertModal.title}
        message={alertModal.message}
        type={alertModal.type}
      />
    </PageTransition>
  );
}

export default ProductDetailPage;
