'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import ProductCard from './ProductCard';
import ReaderProposals from './ReaderProposals';
import { CATEGORIES, type Category } from '@/lib/products';
import type { ProductView } from '@/lib/data';
import { Link } from '@/i18n/navigation';

type Sort = 'best' | 'cheapest' | 'priciest';
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function ProductBrowser({ products }: { products: ProductView[] }) {
  const locale = useLocale();
  const t = useTranslations('home');
  const tp = useTranslations('product');
  const tcat = useTranslations('categories');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [sort, setSort] = useState<Sort>('best');

  const visible = useMemo(() => {
    const needle = fold(q.trim());
    const legacy = new Set(['air-fryer','cordless-drill','cordless-vacuum','washing-machine','espresso-machine','robot-vacuum']);
    const list = products.filter((p) =>
      (cat === 'all' || p.category === cat) &&
      (!needle || fold(tp(`${p.slug}.name`)).includes(needle)) &&
      (!legacy.has(p.slug) || !products.some((candidate) => candidate.category === p.category && candidate.slug !== p.slug && !legacy.has(candidate.slug)))
    );
    return [...list].sort((a, b) =>
      sort === 'cheapest' ? a.price_gbp - b.price_gbp : sort === 'priciest' ? b.price_gbp - a.price_gbp : (a.editorial_score === 0 && b.editorial_score === 0 ? 0 : b.score - a.score) || (a.ranking_position ?? 99) - (b.ranking_position ?? 99) || a.slug.localeCompare(b.slug)
    );
  }, [products, q, cat, sort, tp]);

  const grouped = CATEGORIES.map((category) => ({
    category,
    items: visible.filter((p) => p.category === category).slice(0, 10)
  })).filter((group) => group.items.length > 0);

  const localeLabel = () => locale === 'pl' ? 'Pozycje oczekujące na weryfikację redakcyjną' : locale === 'de' ? 'Redaktionelle Prüfung ausstehend' : locale === 'fr' ? 'Vérification éditoriale en attente' : 'Editorial verification pending';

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
        <div className="mt-8 space-y-14">
          {grouped.map(({category,items}) => (
            <section key={category} aria-labelledby={`ranking-${category}`} className="scroll-mt-24">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
                <div><p className="text-xs font-bold uppercase tracking-widest text-orange-700">MEZ WORKS · TOP 10</p>
                  <h2 id={`ranking-${category}`} className="text-2xl font-black text-slate-900">{tcat(`${category}.name`)}</h2>
                  <p className="text-sm text-slate-600">{items.length} / 10 {t('productsCount')}</p>
                </div>
                {items.some(p => p.editorial_score === 0) && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">{localeLabel()}</span>}
              </div>
              <div className="grid items-end gap-4 md:grid-cols-3">
                {items.slice(0,3).map((p,i)=><div key={p.id} className={`relative rounded-xl border-2 bg-white p-2 shadow-sm ${i===0?'border-amber-400 md:-translate-y-2':i===1?'border-slate-300':'border-orange-300'}`}>
                  <div className="absolute left-4 top-4 z-10 rounded-full bg-slate-900 px-3 py-1 text-sm font-black text-white shadow">{i===0?'🥇 1':i===1?'🥈 2':'🥉 3'}</div>
                  <ProductCard product={p}/>
                </div>)}
              </div>
              {items.length>3 && <ol start={4} className="mt-4 grid gap-2 md:grid-cols-2">
                {items.slice(3,10).map((p,i)=><li key={p.id} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 font-black text-slate-700">{i+4}</span>
                  <div className="min-w-0 flex-1"><Link href={`/produkt/${p.slug}`} className="font-semibold text-slate-900 hover:text-orange-700">{tp(`${p.slug}.name`)}</Link><p className="text-xs text-slate-500">£{p.price_gbp.toFixed(2)} · {p.shop}</p></div>
                  <span className="text-sm font-bold text-orange-700">{p.count ? `${p.avg?.toFixed(1)} ★` : '—'}</span>
                </li>)}
              </ol>}
              <ReaderProposals category={category}/>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
