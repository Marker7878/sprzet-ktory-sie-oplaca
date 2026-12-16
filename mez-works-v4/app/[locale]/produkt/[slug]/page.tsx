import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import Stars from '@/components/Stars';
import ReviewsSection from '@/components/ReviewsSection';
import ProductImage from '@/components/ProductImage';
import { getProduct, getReviews } from '@/lib/data';
import { SPECS } from '@/lib/products';
import { OPERATING_COSTS } from '@/lib/operating-costs';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!(slug in SPECS)) return {};
  const t = await getTranslations({ locale, namespace: 'product' });
  return { title: t(`${slug}.name`), description: t(`${slug}.description`) };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = await getProduct(slug);
  if (!product) notFound();

  const [t, tp, tc, ts, tcat, reviews] = await Promise.all([
    getTranslations('product'),
    getTranslations('productPage'),
    getTranslations('card'),
    getTranslations('specLabels'),
    getTranslations('categories'),
    getReviews(product.id)
  ]);
  const href = '#';
  const specs = SPECS[slug] ?? [];
  const runningCost = OPERATING_COSTS[product.category];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/" className="text-sm font-medium text-brand hover:underline">← {tp('back')}</Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <header>
            <span className="rounded bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-dark">{tcat(`${product.category}.name`)}</span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t(`${slug}.name`)}</h1>
          </header>

          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Product photos">
            {[1,2,3,4].map((n) => <div key={n} className="aspect-square overflow-hidden rounded-xl bg-stone-200">
              <ProductImage src={`/images/${slug}-${n}.webp`} alt={`${t(`${slug}.name`)} – ${n}`} />
            </div>)}
          </section>
          <section>
            <h2 className="text-xl font-bold">{tp('description')}</h2>
            <p className="mt-2 max-w-2xl text-slate-700">{t(`${slug}.description`)}</p>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <h2 className="font-bold text-emerald-800">{tp('pros')}</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-800">
                {[1, 2, 3].map((n) => <li key={n} className="flex gap-2"><span aria-hidden="true" className="text-emerald-600">+</span>{t(`${slug}.pros.${n}`)}</li>)}
              </ul>
            </section>
            <section className="rounded-lg border border-rose-200 bg-rose-50 p-4">
              <h2 className="font-bold text-rose-800">{tp('cons')}</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-800">
                {[1, 2].map((n) => <li key={n} className="flex gap-2"><span aria-hidden="true" className="text-rose-600">−</span>{t(`${slug}.cons.${n}`)}</li>)}
              </ul>
            </section>
          </div>

          <section className="rounded-xl border border-orange-200 bg-orange-50 p-4">
            <h2 className="font-bold text-slate-900">{tp('monthlyCostTitle')}</h2>
            <p className="mt-1 text-2xl font-black text-orange-700">£{runningCost.low}–£{runningCost.high} / {locale === 'pl' ? 'miesiąc' : locale === 'de' ? 'Monat' : locale === 'fr' ? 'mois' : 'month'}</p>
            <p className="mt-1 text-sm text-slate-600">{tp('monthlyCostNote')}</p>
          </section>

          <section>
            <h2 className="text-xl font-bold">{tp('specs')}</h2>
            <table className="mt-2 w-full max-w-xl overflow-hidden rounded-lg border border-slate-200 bg-white text-sm">
              <tbody>
                {specs.map(([key, value]) => (
                  <tr key={key} className="border-b border-slate-100 last:border-0">
                    <th scope="row" className="w-1/2 bg-slate-50 px-3 py-2 text-left font-medium text-slate-600">{ts(key)}</th>
                    <td className="px-3 py-2">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <ReviewsSection slug={slug} reviews={reviews} avg={product.avg} />
        </div>

        <aside className="h-fit space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
          <p className="text-4xl font-extrabold">£{product.price_gbp.toFixed(2)}</p>
          <p className="text-sm text-slate-600">{tc('shop')}: <b className="text-slate-900">{product.shop}</b></p>
          <p className="text-xs text-slate-500">{tp('priceNote')}</p>
          <dl className="space-y-2 border-t border-slate-100 pt-3 text-sm">
            <div className="flex items-center justify-between gap-2"><dt>{tc('editorial')}</dt><dd className="flex items-center gap-2"><Stars value={product.editorial_score} /><b>{product.editorial_score.toFixed(1)}</b></dd></div>
            <div className="flex items-center justify-between gap-2"><dt>{tc('users')}</dt><dd className="flex items-center gap-2">{product.avg !== null ? (<><Stars value={product.avg} /><b>{product.avg.toFixed(1)}</b></>) : <span className="text-slate-500">{tc('noReviews')}</span>}</dd></div>
            <div className="flex items-center justify-between gap-2"><dt>{tc('count', { count: product.count })}</dt><dd className="font-bold text-brand">{tp('rankScore')}: {product.score.toFixed(2)}</dd></div>
          </dl>
          <a href={href} rel="sponsored nofollow noopener" className="block rounded-md bg-brand px-4 py-2.5 text-center font-semibold text-white hover:bg-brand-dark">{tc('checkPrice')}</a>
          <a href="#reviews" className="block rounded-md border border-slate-300 px-4 py-2.5 text-center font-semibold hover:bg-slate-50">{tc('seeReviews')}</a>
          <a href="#add-review" className="block rounded-md border border-slate-300 px-4 py-2.5 text-center font-semibold hover:bg-slate-50">{tc('addReview')}</a>
        </aside>
      </div>
    </div>
  );
}
