'use client';

import { FormEvent, useState } from 'react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import Stars from './Stars';
import type { Review } from '@/lib/products';

type Status = 'idle' | 'sending' | 'ok' | 'moderation' | 'invalid' | 'error';

export default function ReviewsSection({ slug, reviews, avg }: { slug: string; reviews: Review[]; avg: number | null }) {
  const t = useTranslations('reviews');
  const locale = useLocale();
  const format = useFormatter();
  const router = useRouter();
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, author, rating, body, language: locale })
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setAuthor(''); setBody(''); setRating(5); setStatus('ok');
        router.refresh();
      } else if (json.error === 'moderation') setStatus('moderation');
      else if (json.error === 'invalid') setStatus('invalid');
      else setStatus('error');
    } catch {
      setStatus('error');
    }
  }

  const msg: Record<string, [string, string]> = {
    ok: ['thanks', 'text-emerald-700'],
    moderation: ['moderationRejected', 'text-red-700'],
    invalid: ['invalid', 'text-red-700'],
    error: ['error', 'text-red-700']
  };
  const input = 'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base';

  return (
    <section id="reviews" className="scroll-mt-6">
      <h2 className="text-xl font-bold">{t('title')}</h2>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
        {avg !== null && (<><Stars value={avg} /><b className="text-slate-900">{avg.toFixed(1)}</b></>)}
        <span>{reviews.length > 0 ? t('count', { count: reviews.length }) : t('none')}</span>
      </p>
      <p className="mt-1 text-xs text-slate-500">{t('originalLanguage')}</p>

      <ul className="mt-4 space-y-3">
        {reviews.map((r) => (
          <li key={r.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <b>{r.author}</b>
              <Stars value={r.rating} />
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">{r.language.toUpperCase()}</span>
              <time className="text-slate-500" dateTime={r.created_at}>{format.dateTime(new Date(r.created_at), { dateStyle: 'medium' })}</time>
            </div>
            <p lang={r.language} className="mt-2 whitespace-pre-line break-words text-slate-800">{r.body}</p>
          </li>
        ))}
      </ul>

      <form id="add-review" onSubmit={submit} className="mt-6 scroll-mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-lg font-semibold">{t('add')}</h3>
        <label className="block text-sm font-medium">
          {t('name')}
          <input className={input} value={author} onChange={(e) => setAuthor(e.target.value)} required minLength={2} maxLength={40} autoComplete="given-name" />
        </label>
        <fieldset>
          <legend className="text-sm font-medium">{t('rating')}</legend>
          <div className="mt-1 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRating(n)} aria-pressed={rating === n} aria-label={`${n} / 5`}
                className={`h-10 w-10 rounded-md border text-lg ${rating >= n ? 'border-amber-400 bg-amber-50 text-amber-500' : 'border-slate-300 text-slate-300'}`}>★</button>
            ))}
          </div>
        </fieldset>
        <label className="block text-sm font-medium">
          {t('text')}
          <textarea className={input} rows={4} value={body} onChange={(e) => setBody(e.target.value)} required minLength={10} maxLength={2000} />
        </label>
        <p className="text-xs text-slate-500">{t('moderationHint')}</p>
        <button type="submit" disabled={status === 'sending'} className="rounded-md bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
          {status === 'sending' ? t('sending') : t('submit')}
        </button>
        {msg[status] && <p role="status" className={`text-sm font-medium ${msg[status][1]}`}>{status === 'moderation' ? t('moderationRejected') : t(msg[status][0])}</p>}
      </form>
    </section>
  );
}
