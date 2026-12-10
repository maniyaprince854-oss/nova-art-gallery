import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import StoredImage from './StoredImage';
import { cx } from '../utils/helpers';

export default function CategoryCard({ category, count = 0, showDescription = false, className, tall = false }) {
  return (
    <Link
      to={`/category/${category.slug}`}
      className={cx('group relative block overflow-hidden rounded-2xl bg-walnut-800 shadow-soft', tall ? 'aspect-[3/4]' : 'aspect-[16/10]', className)}
    >
      <StoredImage size="thumb" id={category.imageId} alt={category.name} className="absolute inset-0 h-full w-full" imgClassName="transition-transform duration-[900ms] ease-out group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-walnut-900/90 via-walnut-900/30 to-transparent transition-opacity duration-500 group-hover:from-walnut-900/95" />
      <div className="absolute inset-x-0 bottom-0 p-6">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-beige-light">
          {count} {count === 1 ? 'Product' : 'Products'}
        </p>
        <h3 className="mt-1.5 font-display text-[28px] font-semibold leading-tight text-cream-50">{category.name}</h3>
        {showDescription && category.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-cream-100/80">{category.description}</p>
        )}
        <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cream-50">
          View category
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
        </span>
      </div>
    </Link>
  );
}
