import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { useCatalogue } from '../context/CatalogueContext';
import { whatsappLink } from '../utils/helpers';

export default function PublicLayout() {
  const { settings, liveState } = useCatalogue();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-offwhite">
      {liveState?.state === 'kept-local' && (
        <div className="bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-900 sm:text-sm">
          This browser is showing your unpublished admin changes. Customers still see the published version.{' '}
          <Link to="/admin/publish" className="font-semibold underline">Publish or load the live version</Link>
        </div>
      )}
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {settings.whatsapp && (
        <a
          href={whatsappLink(settings.whatsapp, `Hello ${settings.companyName}, I have an enquiry.`)}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center sm:bottom-5 sm:right-5 sm:h-14 sm:w-14 justify-center rounded-full bg-[#1f9d55] text-white shadow-lift transition hover:scale-105 hover:bg-[#188247]"
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      )}
    </div>
  );
}
