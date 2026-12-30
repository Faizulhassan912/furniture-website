import { useState } from 'react';
import { MessageSquareOff } from 'lucide-react';

function ProductReviewsSection({ productName, reviews, onAlert }) {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ name: '', rating: 5, title: '', text: '', contact_ref: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState(null);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!newReview.name.trim() || !newReview.text.trim()) {
      const msg = 'Please enter your name and review comment.';
      setReviewFeedback({ type: 'error', text: msg });
      onAlert('Missing Info', msg, 'error');
      return;
    }

    setIsSubmittingReview(true);
    setReviewFeedback(null);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: newReview.name,
          product: productName,
          rating: newReview.rating,
          comment: newReview.text,
          title: newReview.title || 'Review',
          contact_ref: newReview.contact_ref,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const successMsg = 'Your review has been submitted for approval.';
        setReviewFeedback({ type: 'success', text: successMsg });
        onAlert('Thank you!', successMsg, 'success');
        setShowReviewForm(false);
        setNewReview({ name: '', rating: 5, title: '', text: '', contact_ref: '' });
      } else {
        const errMsg =
          data.message || 'Could not submit your review. Please check your details and try again.';
        setReviewFeedback({ type: 'error', text: errMsg });
        onAlert(res.status === 429 ? 'Too Many Requests' : 'Review Not Submitted', errMsg, 'error');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      const errMsg = 'Network error while submitting your review. Please try again.';
      setReviewFeedback({ type: 'error', text: errMsg });
      onAlert('Error', errMsg, 'error');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="mt-10 pt-8 md:mt-12 md:pt-10 border-t border-border">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
        <h2 className="text-2xl md:text-3xl font-bold text-text font-heading">Customer Reviews</h2>
        <button
          type="button"
          onClick={() => setShowReviewForm(!showReviewForm)}
          className="bg-primary text-white font-bold px-6 py-2.5 rounded-full hover:bg-primary-dark transition-colors shadow-sm cursor-pointer"
        >
          {showReviewForm ? 'Cancel Review' : 'Write a Review'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div
          className={`w-full lg:w-1/3 overflow-hidden transition-all duration-500 ease-in-out ${
            showReviewForm ? 'max-h-[800px] opacity-100 scale-100' : 'max-h-0 opacity-0 scale-95 lg:max-w-0'
          }`}
        >
          <div className="bg-bg-card p-6 rounded-2xl shadow-sm border border-border">
            <h3 className="text-xl font-bold text-text mb-4 font-heading">Write Your Review</h3>
            {reviewFeedback?.type === 'error' && (
              <div role="alert" className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
                {reviewFeedback.text}
              </div>
            )}
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <input
                type="text"
                name="contact_ref"
                value={newReview.contact_ref}
                onChange={(e) => setNewReview({ ...newReview, contact_ref: e.target.value })}
                autoComplete="off"
                tabIndex={-1}
                aria-hidden="true"
                style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0, pointerEvents: 'none' }}
              />
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  value={newReview.name}
                  onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                  className="w-full px-4 py-2 text-sm bg-bg-alt border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-text placeholder:text-text/50"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewReview({ ...newReview, rating: star })}
                      className={`text-2xl transition-transform hover:scale-110 focus:outline-none ${
                        star <= newReview.rating ? 'text-accent drop-shadow-sm' : 'text-text-light/30'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Review Title (Optional)</label>
                <input
                  type="text"
                  value={newReview.title}
                  onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                  className="w-full px-4 py-2 text-sm bg-bg-alt border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-text placeholder:text-text/50"
                  placeholder="E.g., Excellent quality!"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1.5">Your Review</label>
                <textarea
                  required
                  rows="4"
                  value={newReview.text}
                  onChange={(e) => setNewReview({ ...newReview, text: e.target.value })}
                  className="w-full px-4 py-2 text-sm bg-bg-alt border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-text placeholder:text-text/50 resize-none"
                  placeholder="Tell us what you think..."
                />
              </div>
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="w-full bg-primary text-white text-sm font-bold px-6 py-3 rounded-xl hover:bg-primary-light transition-colors cursor-pointer shadow-sm disabled:opacity-60"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
                <p className="text-xs text-text-light mt-3 text-center">Your review will be submitted for approval.</p>
              </div>
            </form>
          </div>
        </div>

        <div className={`w-full transition-all duration-500 ${showReviewForm ? 'lg:w-2/3' : 'lg:w-full'}`}>
          {reviewFeedback?.type === 'success' && (
            <div role="status" className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold">
              {reviewFeedback.text}
            </div>
          )}
          {reviews.length === 0 ? (
            <div className="bg-bg-alt/50 p-8 rounded-2xl border border-border text-center flex flex-col items-center justify-center">
              <MessageSquareOff className="w-16 h-16 mb-4 text-primary opacity-50 stroke-1" />
              <h4 className="font-bold text-text text-xl mb-2">No reviews yet</h4>
              <p className="text-text-light mb-2">Be the first to share your experience with the {productName}!</p>
            </div>
          ) : (
            <div className={`grid grid-cols-1 ${showReviewForm ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'} gap-6`}>
              {reviews.map((review) => (
                <div key={review._id || review.id} className="bg-bg-card p-6 rounded-2xl border border-border shadow-sm flex flex-col hover:-translate-y-1 transition-transform">
                  <div className="flex text-accent mb-3 text-lg drop-shadow-sm">
                    {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                  </div>
                  <h4 className="font-bold text-text mb-2">{review.title || 'Review'}</h4>
                  <p className="text-text-light text-sm mb-4 leading-relaxed flex-1">"{review.comment || review.text}"</p>
                  <div className="flex items-center gap-3 mt-auto pt-4 border-t border-border">
                    <div className="w-10 h-10 rounded-full bg-bg-alt flex items-center justify-center text-text font-bold uppercase">
                      {(review.customer || review.name || 'U').charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-text">{review.customer || review.name}</p>
                      <p className="text-xs text-text-light opacity-80">Verified Buyer</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductReviewsSection;
