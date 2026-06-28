'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { formatPrice } from '@/lib/format';
import { Trash2, Pencil, Plus } from 'lucide-react';

type Product = {
  id: string;
  slug: string;
  nameAr: string;
  nameFr: string;
  priceCents: number;
  stock: number;
  image: string;
  categoryId: string;
};

type Category = { id: string; slug: string; nameAr: string; nameFr: string };

const blank = {
  slug: '',
  nameAr: '',
  nameFr: '',
  descriptionAr: '',
  descriptionFr: '',
  priceCents: 0,
  stock: 0,
  image: '',
  categoryId: ''
};

export default function AdminProductsTable({
  initialProducts,
  categories,
  locale
}: {
  initialProducts: Product[];
  categories: Category[];
  locale: string;
}) {
  const t = useTranslations('admin');
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [editing, setEditing] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const isNew = !editing.id;
    const res = await fetch(isNew ? '/api/admin/products' : `/api/admin/products/${editing.id}`, {
      method: isNew ? 'POST' : 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing)
    });
    if (res.ok) {
      setShowForm(false);
      setEditing(null);
      router.refresh();
      const data = await res.json();
      if (isNew) setProducts((p) => [data, ...p]);
      else setProducts((p) => p.map((x) => (x.id === data.id ? data : x)));
    }
  }

  async function remove(id: string) {
    if (!confirm('?')) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) setProducts((p) => p.filter((x) => x.id !== id));
  }

  return (
    <div>
      <button
        onClick={() => {
          setEditing({ ...blank });
          setShowForm(true);
        }}
        className="btn-primary mb-5 inline-flex !py-2 text-xs"
      >
        <Plus size={14} /> {t('addProduct')}
      </button>

      {showForm && (
        <form onSubmit={save} className="border border-line bg-white p-5 mb-6 grid gap-3 sm:grid-cols-2">
          <input required placeholder="slug" className="input-souq" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
          <select required className="input-souq" value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}>
            <option value="">—</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{locale === 'ar' ? c.nameAr : c.nameFr}</option>
            ))}
          </select>
          <input required placeholder="الاسم (عربي)" className="input-souq" value={editing.nameAr} onChange={(e) => setEditing({ ...editing, nameAr: e.target.value })} />
          <input required placeholder="Nom (français)" className="input-souq" value={editing.nameFr} onChange={(e) => setEditing({ ...editing, nameFr: e.target.value })} />
          <textarea required placeholder="الوصف (عربي)" className="input-souq sm:col-span-2" value={editing.descriptionAr} onChange={(e) => setEditing({ ...editing, descriptionAr: e.target.value })} />
          <textarea required placeholder="Description (français)" className="input-souq sm:col-span-2" value={editing.descriptionFr} onChange={(e) => setEditing({ ...editing, descriptionFr: e.target.value })} />
          <input required type="number" placeholder={`${t('price')} (cents)`} className="input-souq" value={editing.priceCents} onChange={(e) => setEditing({ ...editing, priceCents: Number(e.target.value) })} />
          <input required type="number" placeholder={t('stock')} className="input-souq" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} />
          <input required placeholder="image URL" className="input-souq sm:col-span-2" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} />
          <div className="flex gap-3 sm:col-span-2">
            <button className="btn-primary">{t('save')}</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">{t('cancel')}</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full text-sm">
          <thead className="bg-sand-dim text-xs uppercase tracking-widest text-ink-light/60">
            <tr>
              <th className="p-3 text-start">{locale === 'ar' ? 'الاسم' : 'Nom'}</th>
              <th className="p-3 text-start">{t('price')}</th>
              <th className="p-3 text-start">{t('stock')}</th>
              <th className="p-3 text-start" />
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-line/60">
                <td className="p-3">{locale === 'ar' ? p.nameAr : p.nameFr}</td>
                <td className="p-3 font-mono">{formatPrice(p.priceCents, locale)}</td>
                <td className="p-3 font-mono">{p.stock}</td>
                <td className="p-3 flex gap-3">
                  <button
                    onClick={() => {
                      setEditing(p);
                      setShowForm(true);
                    }}
                  >
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => remove(p.id)} className="text-rust">
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
