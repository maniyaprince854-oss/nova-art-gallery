import { Link } from 'react-router-dom';
import { Package, FolderTree, Star, Eye, FilePen, Plus, ArrowRight, Download } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import { useToast } from '../context/ToastContext';
import StoredImage from '../components/StoredImage';
import Button from '../components/ui/Button';
import { Badge, EmptyState } from '../components/ui/Feedback';
import { Card } from '../components/ui/Form';
import { formatDate } from '../utils/helpers';

export default function Dashboard() {
  usePageTitle('Admin Dashboard');
  const { products, categories, categoryById, countByCategory, exportBackup } = useCatalogue();
  const toast = useToast();

  const stats = [
    { label: 'Total Products', value: products.length, icon: Package, to: '/admin/products', tone: 'bg-walnut-700 text-cream-50' },
    { label: 'Total Categories', value: categories.length, icon: FolderTree, to: '/admin/categories', tone: 'bg-beige text-walnut-900' },
    { label: 'Featured Products', value: products.filter((p) => p.featured).length, icon: Star, to: '/admin/products?featured=1', tone: 'bg-amber-100 text-amber-800' },
    { label: 'Published Products', value: products.filter((p) => p.status === 'published').length, icon: Eye, to: '/admin/products?status=published', tone: 'bg-emerald-100 text-emerald-800' },
    { label: 'Draft Products', value: products.filter((p) => p.status === 'draft').length, icon: FilePen, to: '/admin/products?status=draft', tone: 'bg-stone-200 text-stone-700' },
  ];

  const recent = [...products].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 6);
  const max = Math.max(1, ...categories.map((c) => countByCategory[c.id] || 0));

  const backup = async () => {
    try {
      const r = await exportBackup();
      toast.success(`Backup downloaded — ${r.products} products, ${r.categories} categories, ${r.images} images.`);
    } catch (e) {
      toast.error(`Backup failed: ${e.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-4xl font-semibold text-charcoal">Welcome back</h2>
          <p className="mt-1 text-sm text-charcoal-muted">Here is an overview of your catalogue.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button to="/admin/products/new" icon={Plus}>Quick add product</Button>
          <Button to="/admin/categories?new=1" variant="outline" icon={Plus}>Quick add category</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, to, tone }) => (
          <Link key={label} to={to} className="group rounded-2xl border border-walnut-100 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span>
            <p className="mt-4 font-display text-4xl font-semibold text-charcoal">{value}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-charcoal-muted">{label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card
          className="xl:col-span-2"
          title="Recently added products"
          actions={<Link to="/admin/products" className="inline-flex items-center gap-1 text-sm font-semibold text-walnut-700 hover:underline">View all <ArrowRight className="h-4 w-4" /></Link>}
        >
          {recent.length ? (
            <ul className="-mx-2 divide-y divide-walnut-100">
              {recent.map((p) => (
                <li key={p.id}>
                  <Link to={`/admin/products/${p.id}/edit`} className="flex items-center gap-4 rounded-xl px-2 py-3 transition hover:bg-cream-50">
                    <StoredImage size="thumb" id={p.primaryImageId} alt="" className="h-14 w-14 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-charcoal">{p.name}</p>
                      <p className="truncate text-xs text-charcoal-muted"><span className="font-mono">{p.sku}</span> · {categoryById[p.categoryId]?.name || 'Uncategorised'}</p>
                    </div>
                    <div className="hidden text-right sm:block">
                      <Badge tone={p.status === 'published' ? 'success' : 'muted'}>{p.status === 'published' ? 'Published' : 'Draft'}</Badge>
                      <p className="mt-1 text-xs text-charcoal-muted">{formatDate(p.createdAt)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No products yet" message="Add your first product to get started." action={<Button to="/admin/products/new" icon={Plus}>Add product</Button>} />
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Products by category">
            {categories.length ? (
              <ul className="space-y-4">
                {categories.map((c) => {
                  const n = countByCategory[c.id] || 0;
                  return (
                    <li key={c.id}>
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-charcoal-light">{c.name}{c.status !== 'active' && <span className="ml-2 text-xs text-charcoal-muted">(inactive)</span>}</span>
                        <span className="font-semibold">{n}</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream-200">
                        <div className="h-full rounded-full bg-walnut-600 transition-all duration-500" style={{ width: `${(n / max) * 100}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-charcoal-muted">No categories yet.</p>
            )}
          </Card>
          <Card title="Backup" description="Download a full copy of your catalogue, including images.">
            <Button variant="outline" icon={Download} onClick={backup} className="w-full">Export backup</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
