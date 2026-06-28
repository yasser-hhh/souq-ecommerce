'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  Cpu,
  Shirt,
  Sofa,
  Sparkles,
  Dumbbell,
  BookOpen,
  type LucideIcon
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  electronics: Cpu,
  fashion: Shirt,
  home: Sofa,
  beauty: Sparkles,
  sports: Dumbbell,
  books: BookOpen
};

export default function CategoryCard({ slug, count }: { slug: string; count: number }) {
  const { locale } = useParams() as { locale: string };
  const t = useTranslations('categories');
  const Icon = ICONS[slug] ?? Cpu;

  return (
    <Link
      href={`/${locale}/products?category=${slug}`}
      className="group flex flex-col items-center gap-3 border border-line bg-white px-4 py-7 text-center transition-colors hover:border-ink"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-sand group-hover:border-gold group-hover:bg-gold/10">
        <Icon size={22} className="text-ink" />
      </span>
      <span className="text-sm font-semibold">{t(slug)}</span>
      <span className="text-xs text-ink-light/50 font-mono">{count}</span>
    </Link>
  );
}
