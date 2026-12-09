import { cx } from '../utils/helpers';

export default function SectionHeading({ eyebrow, title, subtitle, align = 'left', light = false, action, className }) {
  return (
    <div className={cx('flex flex-col gap-6 md:flex-row md:items-end md:justify-between', align === 'center' && 'items-center text-center md:flex-col md:items-center', className)}>
      <div className={cx('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && (
          <p className={cx('eyebrow', light && 'text-beige-light', align === 'center' && 'justify-center')}>
            {eyebrow}
          </p>
        )}
        <h2 className={cx('mt-3 font-display text-4xl font-semibold leading-[1.08] sm:text-5xl', light ? 'text-cream-50' : 'text-charcoal')}>{title}</h2>
        {subtitle && <p className={cx('mt-4 text-base leading-relaxed', light ? 'text-cream-100/75' : 'text-charcoal-muted')}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
