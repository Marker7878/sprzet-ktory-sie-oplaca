'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import ProductCard from './ProductCard';
import { CATEGORIES, type Category } from '@/lib/products';
import type { ProductView } from '@/lib/data';

type Sort = 'best' | 'cheapest' | 'priciest';
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function ProductBrowser({ products }: { products: ProductView[] }) {
  const t = useTranslations('home');
  const tp = useTranslations('product');
  const tcat = useTranslations('categories');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [sort, setSort] = useState<Sort>('best');

  const visible = useMemo(() => {
    const needle = fold(q.trim());
    const list = products.filter(
      (p) => (cat === 'all' || p.category === cat) && (!needle || fold(tp(`${p.slug}.name`)).includes(needle))
    );
    return [...list].sort((a, b) =>
      sort === 'cheapest' ? a.price_gbp - b.price_gbp : sort === 'priciest' ? b.price_gbp - a.price_gbp : b.score - a.score
    );
  }, [products, q, cat, sort, tp]);

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm font-medium ${active ? 'border-brand bg-brand text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'}`;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">{t('searchLabel')}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-base"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <span>{t('sortLabel')}</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-md border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900">
            <option value="best">{t('sortBest')}</option>
            <option value="cheapest">{t('sortCheapest')}</option>
            <option value="priciest">{t('sortPriciest')}</option>
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t('categoriesLabel')}>
        <button type="button" aria-pressed={cat === 'all'} onClick={() => setCat('all')} className={chip(cat === 'all')}>{t('allCategories')}</button>
        {CATEGORIES.map((c) => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={chip(cat === c)}>{tcat(`${c}.name`)}</button>
        ))}
      </div>
      {cat !== 'all' && <p className="mt-3 max-w-2xl text-sm text-slate-600">{tcat(`${cat}.description`)}</p>}

      {visible.length === 0 ? (
        <p className="mt-10 text-center text-slate-500">{t('noResults')}</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  );
}
