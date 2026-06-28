'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CartLine = {
  productId: string;
  slug: string;
  nameAr: string;
  nameFr: string;
  priceCents: number;
  image: string;
  quantity: number;
  stock: number;
};

type CartState = {
  lines: CartLine[];
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (line: Omit<CartLine, 'quantity'>, qty?: number) => void;
  remove: (productId: string) => void;
  setQuantity: (productId: string, qty: number) => void;
  clear: () => void;
  totalCents: () => number;
  totalItems: () => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      isOpen: false,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      add: (line, qty = 1) => {
        const lines = [...get().lines];
        const existing = lines.find((l) => l.productId === line.productId);
        if (existing) {
          existing.quantity = Math.min(existing.quantity + qty, existing.stock || 99);
        } else {
          lines.push({ ...line, quantity: Math.min(qty, line.stock || 99) });
        }
        set({ lines, isOpen: true });
      },
      remove: (productId) =>
        set({ lines: get().lines.filter((l) => l.productId !== productId) }),
      setQuantity: (productId, qty) =>
        set({
          lines: get().lines.map((l) =>
            l.productId === productId ? { ...l, quantity: Math.max(1, qty) } : l
          )
        }),
      clear: () => set({ lines: [] }),
      totalCents: () => get().lines.reduce((sum, l) => sum + l.priceCents * l.quantity, 0),
      totalItems: () => get().lines.reduce((sum, l) => sum + l.quantity, 0)
    }),
    { name: 'souq-cart' }
  )
);
