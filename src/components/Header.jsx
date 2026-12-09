import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, Search, X, MessageCircle } from 'lucide-react';
import Logo from './Logo';
import SearchBar from './SearchBar';
import { useCatalogue } from '../context/CatalogueContext';
import { cx, whatsappLink } from '../utils/helpers';

const NAV = [
  { to: '/', label: 'Collections', end: true },
  { to: '/products', label: 'All Products' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export default function Header() {
  const { settings } = useCatalogue();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const onCategory = location.pathname.startsWith('/category/');
  // "Collections" stays highlighted while browsing a category page.
  const linkClass = (to) => ({ isActive: active }) => {
    const isActive = active || (to === '/' && onCategory);
    return cx(
      'relative py-2 text-[15px] font-semibold transition-colors',
      'after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-walnut-600 after:transition-transform after:duration-300',
      isActive ? 'text-walnut-700 after:scale-x-100' : 'text-charcoal-light hover:text-walnut-700 after:scale-x-0 hover:after:scale-x-100',
    );
  };

  return (
    <header
      className={cx(
        'sticky top-0 z-50 border-b transition-all duration-300',
        scrolled ? 'border-walnut-100 bg-offwhite/90 shadow-soft backdrop-blur-md' : 'border-transparent bg-offwhite',
      )}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4 sm:h-20 sm:gap-6">
        <Logo />

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkClass(n.to)}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSearchOpen((s) => !s)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-charcoal-light transition hover:bg-cream-200 hover:text-walnut-700"
            aria-label="Search"
            aria-expanded={searchOpen}
          >
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>
          <a
            href={whatsappLink(settings.whatsapp, `Hello ${settings.companyName}, I would like to know more about your products.`)}
            target="_blank"
            rel="noreferrer"
            className="hidden h-11 items-center gap-2 rounded-full bg-walnut-700 px-5 text-sm font-semibold text-cream-50 transition hover:bg-walnut-800 sm:inline-flex"
          >
            <MessageCircle className="h-4 w-4" /> Enquire
          </a>
          <button
            onClick={() => setMenuOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-charcoal-light hover:bg-cream-200 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-walnut-100 bg-offwhite animate-fade-in">
          <div className="container-x py-4">
            <SearchBar autoFocus className="mx-auto max-w-2xl" onSubmitted={() => setSearchOpen(false)} />
          </div>
        </div>
      )}

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-walnut-900/50 backdrop-blur-sm animate-fade-in" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-offwhite shadow-lift animate-slide-in">
            <div className="flex h-20 items-center justify-between border-b border-walnut-100 px-6">
              <span className="font-display text-2xl font-semibold">Menu</span>
              <button onClick={() => setMenuOpen(false)} className="rounded-full p-2 hover:bg-cream-200" aria-label="Close menu">
                <X className="h-6 w-6" />
              </button>
            </div>
            <nav className="flex flex-col p-4" aria-label="Mobile">
              {NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    cx('rounded-xl px-4 py-3.5 font-display text-2xl font-semibold transition', isActive ? 'bg-cream-200 text-walnut-700' : 'text-charcoal hover:bg-cream-100')
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-auto space-y-3 border-t border-walnut-100 p-6">
              <SearchBar onSubmitted={() => setMenuOpen(false)} />
              <a
                href={whatsappLink(settings.whatsapp)}
                target="_blank"
                rel="noreferrer"
                className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#1f9d55] text-sm font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
