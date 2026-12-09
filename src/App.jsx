import { Component } from 'react';
import { createBrowserRouter, RouterProvider, Outlet, useRouteError, Link, Navigate } from 'react-router-dom';
import { Loader2, RefreshCw, AlertTriangle } from 'lucide-react';
import { CatalogueProvider, useCatalogue } from './context/CatalogueContext';
import { ToastProvider } from './context/ToastContext';
import { ConfirmProvider } from './context/ConfirmContext';
import { useSiteMeta } from './hooks/useDocumentMeta';
import { LogoMark } from './components/Logo';

import PublicLayout from './components/PublicLayout';
import Home from './pages/Home';
import Products from './pages/Products';
import CategoryProducts from './pages/CategoryProducts';
import ProductDetails from './pages/ProductDetails';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

import AdminLayout from './admin/AdminLayout';
import Dashboard from './admin/Dashboard';
import AdminProducts from './admin/Products';
import AddProduct from './admin/AddProduct';
import AdminCategories from './admin/Categories';
import WebsiteContent from './admin/WebsiteContent';
import Settings from './admin/Settings';
import Delivery from './admin/Delivery';
import Publish from './admin/Publish';

function RouteError() {
  const error = useRouteError();
  console.error(error);
  return (
    <div className="flex min-h-screen items-center justify-center bg-offwhite p-6">
      <div className="max-w-md text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-4 font-display text-3xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-charcoal-muted">{error?.message || 'An unexpected error occurred on this page.'}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => window.location.reload()} className="rounded-full bg-walnut-700 px-5 py-2.5 text-sm font-semibold text-cream-50">Reload</button>
          <Link to="/" className="rounded-full border border-walnut-300 px-5 py-2.5 text-sm font-semibold text-walnut-800">Go home</Link>
        </div>
      </div>
    </div>
  );
}

function Root() {
  useSiteMeta();
  return <Outlet />;
}

const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteError />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: '/', element: <Home /> },
          { path: '/products', element: <Products /> },
          { path: '/products/:id', element: <ProductDetails /> },
          { path: '/category/:slug', element: <CategoryProducts /> },
          { path: '/categories', element: <Navigate to="/" replace /> },
          { path: '/about', element: <About /> },
          { path: '/contact', element: <Contact /> },
          { path: '*', element: <NotFound /> },
        ],
      },
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'products', element: <AdminProducts /> },
          { path: 'products/new', element: <AddProduct /> },
          { path: 'products/:id/edit', element: <AddProduct key="edit" /> },
          { path: 'categories', element: <AdminCategories /> },
          { path: 'delivery', element: <Delivery /> },
          { path: 'content', element: <WebsiteContent /> },
          { path: 'settings', element: <Settings /> },
          { path: 'publish', element: <Publish /> },
        ],
      },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' });

async function resetStorage() {
  try {
    localStorage.clear();
    await new Promise((res) => {
      const req = indexedDB.deleteDatabase('wooden-catalogue');
      req.onsuccess = req.onerror = req.onblocked = () => res();
    });
  } finally {
    window.location.reload();
  }
}

function Gate() {
  const { status, error, retry } = useCatalogue();

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-offwhite">
        <LogoMark className="h-14 w-14 animate-pulse text-walnut-700" />
        <p className="flex items-center gap-2 text-sm text-charcoal-muted"><Loader2 className="h-4 w-4 animate-spin" /> Loading catalogue…</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-offwhite p-6">
        <div className="max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-soft">
          <AlertTriangle className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-4 font-display text-3xl font-semibold">Couldn’t open the catalogue</h1>
          <p className="mt-2 text-sm text-charcoal-muted">{error}</p>
          <p className="mt-2 text-xs text-charcoal-muted">Private browsing modes may block local storage. If the data is corrupted you can reset it.</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button onClick={retry} className="inline-flex items-center justify-center gap-2 rounded-full bg-walnut-700 px-5 py-2.5 text-sm font-semibold text-cream-50"><RefreshCw className="h-4 w-4" /> Try again</button>
            <button onClick={resetStorage} className="rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600">Reset local data</button>
          </div>
        </div>
      </div>
    );
  }

  return <RouterProvider router={router} />;
}

class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error(error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-offwhite p-6 text-center">
          <div>
            <h1 className="font-display text-3xl font-semibold">Something went wrong</h1>
            <p className="mt-2 text-sm text-charcoal-muted">{String(this.state.error?.message || this.state.error)}</p>
            <button onClick={() => window.location.reload()} className="mt-6 rounded-full bg-walnut-700 px-5 py-2.5 text-sm font-semibold text-cream-50">Reload</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <ConfirmProvider>
          <CatalogueProvider>
            <Gate />
          </CatalogueProvider>
        </ConfirmProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
