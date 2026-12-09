import { useState } from 'react';
import { Clock, MessageCircle, Send } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import { ContactCards } from '../components/ContactSection';
import Button from '../components/ui/Button';
import { Field, Input, Textarea } from '../components/ui/Form';
import PageHeader from './PageHeader';
import { whatsappLink } from '../utils/helpers';

export default function Contact() {
  usePageTitle('Contact');
  const { settings } = useCatalogue();
  const [form, setForm] = useState({ name: '', company: '', message: '' });
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // No backend in phase 1 — the enquiry is composed into a WhatsApp message.
  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Please enter your name';
    if (!form.message.trim()) errs.message = 'Please tell us what you are looking for';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const text = `Hello ${settings.companyName},\n\nName: ${form.name}${form.company ? `\nCompany: ${form.company}` : ''}\n\n${form.message}`;
    window.open(whatsappLink(settings.whatsapp, text), '_blank', 'noopener');
  };

  return (
    <>
      <PageHeader
        title="Contact Us"
        subtitle="Whether you need a single sample or a container load, we would love to hear from you."
        crumbs={[{ label: 'Contact' }]}
      />
      <section className="container-x grid gap-12 py-16 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl font-semibold">Reach us directly</h2>
          {settings.businessHours && <p className="mt-2 flex items-center gap-2 text-sm text-charcoal-muted"><Clock className="h-4 w-4" />{settings.businessHours}</p>}
          <div className="mt-8"><ContactCards /></div>
        </div>
        <form onSubmit={submit} className="rounded-3xl border border-walnut-100 bg-white p-6 shadow-soft sm:p-10" noValidate>
          <h2 className="font-display text-3xl font-semibold">Send an enquiry</h2>
          <p className="mt-2 text-sm text-charcoal-muted">Your message will open in WhatsApp, ready to send to our sales team.</p>
          <div className="mt-8 space-y-5">
            <Field label="Your name" required error={errors.name} htmlFor="c-name">
              <Input id="c-name" value={form.name} onChange={set('name')} error={errors.name} placeholder="Full name" />
            </Field>
            <Field label="Company (optional)" htmlFor="c-company">
              <Input id="c-company" value={form.company} onChange={set('company')} placeholder="Company or store name" />
            </Field>
            <Field label="Message" required error={errors.message} htmlFor="c-msg">
              <Textarea id="c-msg" rows={5} value={form.message} onChange={set('message')} error={errors.message} placeholder="Products, quantities, customisation needs…" />
            </Field>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button type="submit" variant="whatsapp" size="lg" icon={MessageCircle} className="flex-1">Send via WhatsApp</Button>
            {settings.email && (
              <Button
                variant="outline"
                size="lg"
                icon={Send}
                href={`mailto:${settings.email}?subject=${encodeURIComponent(`Enquiry from ${form.name || 'website'}`)}&body=${encodeURIComponent(form.message)}`}
              >
                Email instead
              </Button>
            )}
          </div>
        </form>
      </section>
    </>
  );
}
