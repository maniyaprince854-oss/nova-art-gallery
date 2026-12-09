import { Factory, Hammer, ShieldCheck, Leaf } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import StoredImage from '../components/StoredImage';
import ContactSection from '../components/ContactSection';
import PageHeader from './PageHeader';

export default function About() {
  usePageTitle('About Us');
  const { settings } = useCatalogue();
  const pillars = [
    { icon: Factory, title: 'Manufacturing capabilities', text: settings.manufacturingInfo },
    { icon: Hammer, title: 'Craftsmanship', text: settings.craftsmanshipInfo },
    { icon: ShieldCheck, title: 'Quality assurance', text: settings.qualityInfo },
    { icon: Leaf, title: 'Responsible sourcing', text: 'We work with certified plantations and reclaimed timber suppliers, and repurpose offcuts into smaller products so that very little goes to waste.' },
  ].filter((p) => p.text);

  return (
    <>
      <PageHeader title="About Us" subtitle={settings.aboutHeading} crumbs={[{ label: 'About Us' }]} />
      <section className="section">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <StoredImage id={settings.aboutImageId} alt="Our workshop" className="aspect-[4/3] w-full rounded-3xl shadow-lift" />
          <div>
            <p className="eyebrow">Our story</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl">{settings.companyName}</h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-charcoal-light">
              {settings.aboutDescription.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <dl className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {(settings.stats || []).map((s) => (
                <div key={s.label} className="border-l-2 border-beige pl-4">
                  <dt className="font-display text-3xl font-semibold text-walnut-700">{s.value}</dt>
                  <dd className="mt-1 text-xs uppercase tracking-wide text-charcoal-muted">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <section className="section bg-cream-100 !pt-20">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {pillars.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-walnut-100 bg-white p-8 transition hover:shadow-lift">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-walnut-700 text-cream-50"><Icon className="h-5 w-5" /></span>
              <h3 className="mt-6 font-display text-2xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>
      <ContactSection />
    </>
  );
}
