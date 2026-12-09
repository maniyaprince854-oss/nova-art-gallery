import { Phone, Mail, MapPin, MessageCircle, Clock } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { telLink, whatsappLink } from '../utils/helpers';
import SectionHeading from './SectionHeading';
import Button from './ui/Button';

export function ContactCards() {
  const { settings } = useCatalogue();
  const items = [
    settings.phone && { icon: Phone, label: 'Call us', value: settings.phone, href: telLink(settings.phone) },
    settings.whatsapp && { icon: MessageCircle, label: 'WhatsApp', value: `+${settings.whatsapp.replace(/\D/g, '')}`, href: whatsappLink(settings.whatsapp), external: true },
    settings.email && { icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}` },
    settings.address && { icon: MapPin, label: 'Visit the workshop', value: settings.address, href: `https://maps.google.com/?q=${encodeURIComponent(settings.address)}`, external: true },
  ].filter(Boolean);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map(({ icon: Icon, label, value, href, external }) => (
        <a
          key={label}
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noreferrer' : undefined}
          className="group flex gap-4 rounded-2xl border border-walnut-100 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-walnut-200 hover:shadow-lift"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream-200 text-walnut-700 transition group-hover:bg-walnut-700 group-hover:text-cream-50">
            <Icon className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-semibold uppercase tracking-wide text-walnut-500">{label}</span>
            <span className="mt-1 block break-words text-[15px] font-medium leading-snug text-charcoal">{value}</span>
          </span>
        </a>
      ))}
    </div>
  );
}

export default function ContactSection() {
  const { settings } = useCatalogue();
  return (
    <section className="section bg-cream-100">
      <div className="container-x grid gap-12 lg:grid-cols-5 lg:items-center">
        <div className="lg:col-span-2">
          <SectionHeading
            eyebrow="Contact"
            title="Let’s build something beautiful together"
            subtitle="Tell us about your project — bulk orders, retail supply or a fully custom design. Our team usually replies within a few hours."
          />
          {settings.businessHours && (
            <p className="mt-6 flex items-center gap-2 text-sm text-charcoal-muted"><Clock className="h-4 w-4 text-walnut-500" /> {settings.businessHours}</p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="whatsapp" size="lg" icon={MessageCircle} href={whatsappLink(settings.whatsapp, `Hello ${settings.companyName}, I would like to discuss an order.`)} target="_blank" rel="noreferrer">
              WhatsApp us
            </Button>
            <Button variant="outline" size="lg" to="/contact">Contact page</Button>
          </div>
        </div>
        <div className="lg:col-span-3"><ContactCards /></div>
      </div>
    </section>
  );
}
