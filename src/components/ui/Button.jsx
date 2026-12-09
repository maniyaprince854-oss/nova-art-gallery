import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cx } from '../../utils/helpers';

const VARIANTS = {
  primary: 'bg-walnut-700 text-cream-50 hover:bg-walnut-800 shadow-sm',
  secondary: 'bg-cream-200 text-walnut-800 hover:bg-cream-300',
  outline: 'border border-walnut-300 text-walnut-800 hover:border-walnut-600 hover:bg-walnut-50',
  ghost: 'text-charcoal-light hover:bg-walnut-50 hover:text-walnut-800',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  light: 'bg-cream-50 text-walnut-800 hover:bg-white',
  outlineLight: 'border border-cream-100/50 text-cream-50 hover:border-cream-50 hover:bg-cream-50/10',
  whatsapp: 'bg-[#1f9d55] text-white hover:bg-[#188247] shadow-sm',
};
const SIZES = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-7 text-[15px] gap-2.5',
  icon: 'h-10 w-10 justify-center',
};

const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', className, loading, disabled, children, to, href, icon: Icon, ...rest },
  ref,
) {
  const classes = cx(
    'inline-flex items-center justify-center rounded-full font-semibold tracking-wide transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-walnut-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[.98]',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
  const content = (
    <>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4 shrink-0" /> : null}
      {children}
    </>
  );
  if (to) return <Link ref={ref} to={to} className={classes} {...rest}>{content}</Link>;
  if (href) return <a ref={ref} href={href} className={classes} {...rest}>{content}</a>;
  return (
    <button ref={ref} type="button" className={classes} disabled={disabled || loading} {...rest}>
      {content}
    </button>
  );
});

export default Button;
