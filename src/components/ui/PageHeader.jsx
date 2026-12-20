import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

function PageHeader({
  breadcrumbLabel,
  title,
  titleHighlight = '',
  subtitle = '',
}) {
  const renderTitle = () => {
    if (!titleHighlight || typeof title !== 'string') {
      return title;
    }
    const idx = title.toLowerCase().indexOf(titleHighlight.toLowerCase());
    if (idx === -1) {
      return (
        <>
          {title} <span className="text-[#0EA5E9]">{titleHighlight}</span>
        </>
      );
    }
    const before = title.slice(0, idx);
    const match = title.slice(idx, idx + titleHighlight.length);
    const after = title.slice(idx + titleHighlight.length);
    return (
      <>
        {before}
        <span className="text-[#0EA5E9]">{match}</span>
        {after}
      </>
    );
  };

  return (
    <section className="bg-gradient-to-b from-white to-[#F0F9FF] border-b border-[#E0F2FE] py-8 md:py-12">
      <div className="site-container">
        <nav aria-label="Breadcrumb" className="mb-2.5 flex items-center gap-1.5 text-[12.5px] text-slate-500">
          <Link
            to="/"
            className="hover:text-[#0EA5E9] transition-colors font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] rounded"
          >
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <span className="text-slate-700 font-medium truncate">{breadcrumbLabel}</span>
        </nav>

        <h1 className="font-heading font-bold text-[#1E293B] text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.15] tracking-tight">
          {renderTitle()}
        </h1>

        {subtitle && (
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-[640px] leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}

export default PageHeader;
