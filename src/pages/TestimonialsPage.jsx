import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import SEO from '../components/SEO';
import PageTransition from '../components/layout/PageTransition';
import PageHeader from '../components/ui/PageHeader';
import { useSettings } from '../context/SettingsContext';
import { cleanBrandAndContactText, formatWhatsAppDisplay } from '../utils/contentCleanup';

function TestimonialsPage() {
  const { settings } = useSettings();
  const whatsappDisplay = formatWhatsAppDisplay(settings?.settings?.whatsapp);

  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const getInitialLimit = () => (typeof window !== 'undefined' && window.innerWidth < 768 ? 3 : 6);
  const [limit, setLimit] = useState(getInitialLimit);

  useEffect(() => {
    const handleResize = () => setLimit(getInitialLimit());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchReviews = async (pageNum, currentReviews = []) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/reviews?page=${pageNum}&limit=${limit}`);
      if (res.ok) {
        const data = await res.json();
        const incoming = Array.isArray(data.reviews) ? data.reviews : [];
        if (pageNum === 1) {
          setReviews(incoming);
        } else {
          setReviews([...currentReviews, ...incoming]);
        }
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error('Error fetching testimonials:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchReviews(1, []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit]);

  const handleLoadMore = () => {
    if (page < totalPages) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchReviews(nextPage, reviews);
    }
  };

  const ratingSummary = useMemo(() => {
    if (reviews.length < 3) return null;
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
    return {
      average: (sum / reviews.length).toFixed(1),
      count: reviews.length,
    };
  }, [reviews]);

  return (
    <PageTransition>
      <SEO
        title="Happy Customers"
        description="See what parents and kids say about our custom furniture."
      />

      <PageHeader
        breadcrumbLabel="Testimonials"
        title="Loved by Parents & Kids"
        titleHighlight="Parents & Kids"
        subtitle="Discover how our custom kids furniture has transformed rooms and brought joy to families."
      />

      <section className="section-y bg-[#F8FAFC]">
        <div className="site-container">
          {ratingSummary && (
            <div className="mb-6 md:mb-8 inline-flex flex-wrap items-center gap-3 rounded-2xl bg-white border border-[#E0F2FE] px-4 py-3 shadow-sm">
              <div className="flex items-center gap-1 text-[#F59E0B]" aria-hidden="true">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="font-heading font-bold text-[#1E293B] text-base">
                {ratingSummary.average} / 5
              </span>
              <span className="text-sm text-slate-600">
                Based on {ratingSummary.count} verified reviews
              </span>
            </div>
          )}

          {loading && reviews.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 card-grid-gap">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-[20px] border border-[#E0F2FE] p-6 h-48 animate-pulse"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="bg-white rounded-[24px] border border-[#E0F2FE] p-8 text-center shadow-sm">
              <p className="text-slate-600">No approved customer reviews yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 card-grid-gap">
              {reviews.map((review) => {
                const author = cleanBrandAndContactText(
                  review.customer || review.name || 'Happy Parent',
                  whatsappDisplay
                );
                const comment = cleanBrandAndContactText(
                  review.comment || review.text || review.content || '',
                  whatsappDisplay
                );
                const ratingCount = Math.max(1, Math.min(5, Number(review.rating) || 5));

                return (
                  <article
                    key={review._id || review.id}
                    className="bg-white p-5 sm:p-6 rounded-[20px] shadow-sm border border-[#E0F2FE] flex flex-col"
                  >
                    <div
                      className="flex gap-1 mb-3 text-[#F59E0B]"
                      aria-label={`Rated ${ratingCount} out of 5`}
                    >
                      {[...Array(ratingCount)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" aria-hidden="true" />
                      ))}
                    </div>

                    <p className="text-slate-600 text-sm sm:text-base mb-5 italic leading-relaxed flex-1">
                      &ldquo;{comment}&rdquo;
                    </p>

                    <div className="flex items-center gap-3 mt-auto pt-4 border-t border-slate-100">
                      <div className="w-10 h-10 bg-[#F0F9FF] border border-[#E0F2FE] rounded-full flex items-center justify-center text-[#0EA5E9] font-bold text-base uppercase shrink-0">
                        {author.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-heading font-bold text-[#1E293B] text-sm sm:text-base truncate">
                          {author}
                        </h2>
                        <p className="text-xs text-slate-500 truncate">
                          {review.product ? `Bought: ${review.product}` : 'Verified Buyer'}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {page < totalPages && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loading}
                className="px-7 py-2.5 bg-white border-2 border-[#0EA5E9] text-[#0EA5E9] font-bold rounded-full hover:bg-[#0EA5E9] hover:text-white transition-colors duration-200 disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2"
              >
                {loading ? 'Loading...' : 'Load More Reviews'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Compact CTA Band */}
      <section className="bg-primary section-y">
        <div className="site-container text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-white">
              Ready to build your child&apos;s dream room?
            </h2>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/collection"
                className="inline-flex items-center justify-center bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-sm sm:text-base px-6 py-2.5 rounded-full shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                Shop Now
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center border-2 border-white text-white hover:bg-white hover:text-[#1E293B] font-bold text-sm sm:text-base px-6 py-2.5 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                Custom Order
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default TestimonialsPage;
