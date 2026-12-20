import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { cleanBrandAndContactText, formatWhatsAppDisplay } from '../../utils/contentCleanup';

function Testimonials() {
  const { settings } = useSettings();
  const whatsappDisplay = formatWhatsAppDisplay(settings?.settings?.whatsapp);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/reviews?page=1&limit=12');
        if (res.ok) {
          const data = await res.json();
          setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        }
      } catch (err) {
        console.error('Error fetching testimonials:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  const ratingSummary = useMemo(() => {
    if (reviews.length < 3) return null;
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
    return {
      average: (sum / reviews.length).toFixed(1),
      count: reviews.length,
    };
  }, [reviews]);

  const displayedReviews = useMemo(() => {
    if (reviews.length === 0) return [];
    const markedForHome = reviews.filter(
      (r) => r.featured === true || r.showOnHome === true
    );
    const source = markedForHome.length > 0 ? markedForHome : reviews;
    return source.slice(0, 3);
  }, [reviews]);

  if (!loading && displayedReviews.length === 0) return null;

  return (
    <section className="section-y bg-[#F8FAFC]">
      <div className="site-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 md:mb-8">
          <div>
            <h2 className="font-heading font-bold text-[#1E293B] text-[clamp(1.5rem,2.4vw,2rem)] leading-tight">
              Loved by Parents &amp; Kids
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {ratingSummary && (
              <div className="inline-flex items-center gap-2 text-sm text-slate-600">
                <div className="flex items-center gap-0.5 text-[#F59E0B]" aria-hidden="true">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="font-bold text-[#1E293B]">{ratingSummary.average}</span>
                <span>({ratingSummary.count} reviews)</span>
              </div>
            )}

            <Link
              to="/testimonials"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0EA5E9] hover:text-[#0284C7] transition-colors group shrink-0"
            >
              <span>Read all reviews</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 card-grid-gap">
          {loading
            ? [1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-[20px] border border-[#E0F2FE] p-6 h-48 animate-pulse"
                />
              ))
            : displayedReviews.map((review) => {
                const author = cleanBrandAndContactText(
                  review.customer || review.name || 'Happy Parent',
                  whatsappDisplay
                );
                const comment = cleanBrandAndContactText(
                  review.comment || review.text || review.content || '',
                  whatsappDisplay
                );
                const stars = Math.max(1, Math.min(5, Number(review.rating) || 5));

                return (
                  <article
                    key={review._id || review.id}
                    className="bg-white rounded-[20px] border border-[#E0F2FE] p-6 flex flex-col"
                  >
                    <span
                      className="font-heading text-5xl leading-none text-[#BAE6FD] select-none mb-2"
                      aria-hidden="true"
                    >
                      &ldquo;
                    </span>

                    <div
                      className="flex gap-0.5 mb-3 text-[#F59E0B]"
                      aria-label={`Rated ${stars} out of 5`}
                    >
                      {[...Array(stars)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" aria-hidden="true" />
                      ))}
                    </div>

                    <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed line-clamp-3 mb-5 flex-1">
                      {comment}
                    </p>

                    <div className="mt-auto pt-3 border-t border-[#E0F2FE]/70">
                      <h3 className="font-heading font-bold text-[#1E293B] text-[15px] leading-snug">
                        {author}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {review.product ? `Bought: ${review.product}` : 'Verified Buyer'}
                      </p>
                    </div>
                  </article>
                );
              })}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
