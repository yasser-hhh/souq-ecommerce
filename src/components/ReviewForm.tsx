'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { Star } from 'lucide-react';

export default function ReviewForm({ productId }: { productId: string }) {
  const t = useTranslations('product');
  const { data: session } = useSession();
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!session) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, rating, comment })
    });
    setSubmitting(false);
    setComment('');
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="border border-line bg-white p-5 max-w-md">
      <p className="label-souq">{t('yourRating')}</p>
      <div className="flex gap-1 mb-4">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setRating(n)}>
            <Star
              size={20}
              className={n <= rating ? 'text-gold-dark' : 'text-line'}
              fill={n <= rating ? 'currentColor' : 'none'}
            />
          </button>
        ))}
      </div>
      <p className="label-souq">{t('yourComment')}</p>
      <textarea
        required
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        className="input-souq mb-4"
      />
      <button disabled={submitting} className="btn-primary">
        {t('submitReview')}
      </button>
    </form>
  );
}
