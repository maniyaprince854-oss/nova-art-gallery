import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, subtitle, crumbs = [], children }) {
  return (
    <section className="relative overflow-hidden border-b border-walnut-100 bg-cream-100">
      <div className="wood-lines pointer-events-none absolute inset-0 opacity-[0.25]" />
      <div className="container-x relative py-6 sm:py-16">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-charcoal-muted">
          <Link to="/" className="hover:text-walnut-700">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5" />
              {c.to ? <Link to={c.to} className="hover:text-walnut-700">{c.label}</Link> : <span className="text-walnut-600">{c.label}</span>}
            </span>
          ))}
        </nav>
        <h1 className="mt-2 font-display text-[32px] font-semibold capitalize leading-tight text-charcoal sm:mt-4 sm:text-6xl">{title}</h1>
        {subtitle && <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-charcoal-muted sm:mt-4 sm:line-clamp-none sm:text-base">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
