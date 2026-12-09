import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import Logo from './Logo';
import SocialIcon from './SocialIcons';
import { useCatalogue } from '../context/CatalogueContext';
import { interpolateYear, telLink, whatsappLink } from '../utils/helpers';

export default function Footer() {
  const { settings, activeCategories } = useCatalogue();
  const socials = [
    ['instagram', settings.instagram, 'Instagram'],
    ['facebook', settings.facebook, 'Facebook'],
    ['youtube', settings.youtube, 'YouTube'],
  ].filter(([, url]) => url);

  return (
    <footer className="relative overflow-hidden bg-walnut-900 text-cream-100">
      <div className="wood-lines pointer-events-none absolute inset-0 opacity-[0.07]" />
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo light />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-cream-100/70">{settings.footerDescription}</p>
          {socials.length > 0 && (
            <div className="mt-6 flex gap-3">
              {socials.map(([name, url, label]) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-100/20 text-cream-100/80 transition hover:border-beige hover:bg-beige hover:text-walnut-900"
                >
                  <SocialIcon name={name} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <h4 className="footer-title">Explore</h4>
          <ul className="space-y-3 text-sm">
            {[['/', 'Collections'], ['/products', 'All Products'], ['/about', 'About Us'], ['/contact', 'Contact']].map(([to, label]) => (
              <li key={to}><Link to={to} className="footer-link">{label}</Link></li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h4 className="footer-title">Categories</h4>
          <ul className="space-y-3 text-sm">
            {activeCategories.slice(0, 6).map((c) => (
              <li key={c.id}><Link to={`/category/${c.slug}`} className="footer-link">{c.name}</Link></li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h4 className="footer-title">Get in touch</h4>
          <ul className="space-y-4 text-sm text-cream-100/75">
            {settings.phone && (
              <li><a href={telLink(settings.phone)} className="flex gap-3 hover:text-beige"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-beige" />{settings.phone}</a></li>
            )}
            {settings.whatsapp && (
              <li><a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noreferrer" className="flex gap-3 hover:text-beige"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-beige" />WhatsApp us</a></li>
            )}
            {settings.email && (
              <li><a href={`mailto:${settings.email}`} className="flex gap-3 break-all hover:text-beige"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-beige" />{settings.email}</a></li>
            )}
            {settings.address && (
              <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-beige" />{settings.address}</li>
            )}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-cream-100/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-cream-100/50 sm:flex-row">
          <p>{interpolateYear(settings.copyright)}</p>
          <Link to="/admin" className="hover:text-beige">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
