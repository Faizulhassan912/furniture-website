import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { resolveProductBadges, PRODUCT_BADGE_MAP } from '../../constants/productBadges';

function ProductInfoPanel({ product, whatsappNumber, onAddToCart }) {
  const badges = resolveProductBadges(product);
  const dimensionsText = product.dimensions?.length
    ? product.dimensions?.height
      ? `${product.dimensions.length}" × ${product.dimensions.width}" × ${product.dimensions.height}"`
      : `${product.dimensions.length}" × ${product.dimensions.width}"`
    : 'Contact us for dimensions';

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hi, I'm interested in ordering: ${product.name}\nLink: ${window.location.origin}/collection/${product.slug}`
  )}`;

  return (
    <div>
      <span className="text-sm font-semibold text-accent uppercase tracking-wider">
        {product.category}
      </span>
      <h1 className="text-3xl md:text-4xl font-bold text-text mt-2 font-heading">
        {product.name}
      </h1>

      {badges.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {badges.map((val) => {
            const badgeMeta = PRODUCT_BADGE_MAP[val];
            if (!badgeMeta) return null;
            return (
              <Link
                key={badgeMeta.value}
                to={`/collection?badge=${encodeURIComponent(badgeMeta.value)}`}
                className={`px-[10px] py-[4px] rounded-full text-[10.5px] leading-none font-semibold uppercase tracking-wide shadow-sm transition-opacity hover:opacity-90 ${badgeMeta.chipClass}`}
              >
                {badgeMeta.label}
              </Link>
            );
          })}
        </div>
      )}

      {product.price > 0 && (
        <div className="mt-4 text-3xl font-bold text-primary font-heading">
          Rs {product.price.toLocaleString()}
        </div>
      )}

      {product.description?.includes('<') ? (
        <div
          className="mt-4 text-text-light leading-relaxed [&>ul]:list-disc [&>ul]:pl-5 [&>ul>li]:mb-1"
          dangerouslySetInnerHTML={{ __html: product.description }}
        />
      ) : (
        <div className="mt-4 text-text-light leading-relaxed whitespace-pre-wrap">
          {product.description}
        </div>
      )}

      <div className="mt-6 md:mt-8 border-t border-border pt-5 md:pt-6">
        <h3 className="font-bold text-text text-base md:text-lg font-heading mb-3 md:mb-4">
          Specifications
        </h3>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:gap-4 text-sm">
          <SpecCard label="Dimensions" value={dimensionsText} />
          <SpecCard label="Material" value={product.material || 'Lamination Board'} />
          <SpecCard label="Finish" value={product.finish || 'Non-toxic Paint'} />
          <SpecCard label="Age Group" value={product.ageGroup || 'Kids'} />
        </div>

        {product.features && product.features.length > 0 && (
          <div className="mt-5 sm:mt-6">
            <span className="text-text-light text-[10px] sm:text-xs uppercase tracking-wider block mb-2.5 sm:mb-3 font-semibold">
              Key Features &amp; Highlights
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              {product.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-start sm:items-center gap-2.5 bg-bg-alt/60 px-3 py-2.5 rounded-xl border border-border/40 transition-all hover:bg-bg-alt"
                >
                  <CheckCircle2 className="w-[18px] h-[18px] sm:w-4 sm:h-4 text-primary shrink-0 mt-0.5 sm:mt-0" />
                  <span className="text-text font-medium text-[14.5px] sm:text-sm leading-snug sm:leading-tight">
                    {feat}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 md:mt-8 flex flex-wrap gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onAddToCart(product)}
          className="flex-1 min-w-0 sm:w-auto sm:min-w-[200px] bg-primary text-white px-4 py-3 sm:px-8 sm:py-4 rounded-xl text-sm sm:text-base font-bold hover:bg-primary-dark transition-colors shadow-sm hover:shadow-md text-center flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-[22px] w-[22px] sm:h-5 sm:w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span>Add to Cart</span>
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-w-0 sm:w-auto sm:min-w-[200px] bg-accent text-text-on-accent px-4 py-3 sm:px-8 sm:py-4 rounded-xl text-sm sm:text-base font-bold hover:bg-accent-dark transition-colors shadow-sm hover:shadow-md text-center flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-[22px] h-[22px] sm:w-5 sm:h-5 shrink-0" fill="currentColor" viewBox="0 0 16 16">
            <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z" />
          </svg>
          <span className="sm:hidden">WhatsApp</span>
          <span className="hidden sm:inline">Order on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}

function SpecCard({ label, value }) {
  return (
    <div className="bg-bg-alt rounded-xl sm:rounded-2xl p-3.5 sm:p-4 border border-border/40">
      <span className="text-text-light text-[10px] sm:text-xs uppercase tracking-wider block font-semibold">
        {label}
      </span>
      <p className="font-semibold text-text mt-1 text-xs sm:text-sm break-words">
        {value}
      </p>
    </div>
  );
}

export default ProductInfoPanel;
