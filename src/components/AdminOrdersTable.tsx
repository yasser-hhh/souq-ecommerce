'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { formatPrice } from '@/lib/format';

const STATUSES = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

type Order = {
  id: string;
  status: string;
  totalCents: number;
  createdAt: string | Date;
  user: { name: string; email: string };
};

export default function AdminOrdersTable({ initialOrders, locale }: { initialOrders: Order[]; locale: string }) {
  const t = useTranslations();
  const [orders, setOrders] = useState(initialOrders);

  async function updateStatus(id: string, status: string) {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    }
  }

  return (
    <div className="overflow-x-auto border border-line bg-white">
      <table className="w-full text-sm">
        <thead className="bg-sand-dim text-xs uppercase tracking-widest text-ink-light/60">
          <tr>
            <th className="p-3 text-start">#</th>
            <th className="p-3 text-start">{locale === 'ar' ? 'العميل' : 'Client'}</th>
            <th className="p-3 text-start">{t('admin.price')}</th>
            <th className="p-3 text-start">{t('account.orderStatus')}</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t border-line/60">
              <td className="p-3 font-mono">#{o.id.slice(-8).toUpperCase()}</td>
              <td className="p-3">
                <p className="font-semibold">{o.user.name}</p>
                <p className="text-xs text-ink-light/50">{o.user.email}</p>
              </td>
              <td className="p-3 font-mono">{formatPrice(o.totalCents, locale)}</td>
              <td className="p-3">
                <select
                  value={o.status}
                  onChange={(e) => updateStatus(o.id, e.target.value)}
                  className="border border-line bg-white px-2 py-1.5 text-xs font-semibold"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {t(`order.status.${s}`)}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
