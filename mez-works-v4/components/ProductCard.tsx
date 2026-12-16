import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import Stars from './Stars';
import type { ProductView } from '@/lib/data';

export default function ProductCard({ product }: { product: ProductView }) {
  const t = useTranslations('product');
  const tc = useTranslations('card');
  const tcat = useTranslations('categories');
  const href = `/produkt/${product.slug}`;

  return (
    <article className="flex flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <span className="w-fit rounded bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-dark">
        {tcat(`${product.category}.name`)}
      </span>
      <h3 className="mt-2 text-lg font-semibold leading-snug">
        <Link href={href} className="hover:text-brand">{t(`${product.slug}.name`)}</Link>
      </h3>

      <dl className="mt-3 space-y-1.5 text-sm text-slate-600">
        <div className="flex items-center justify-between gap-2">
          <dt>{tc('editorial')}</dt>
          <dd className="flex items-center gap-2"><Stars value={product.editorial_score} /><b className="text-slate-900">{product.editorial_score.toFixed(1)}</b></dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt>{tc('users')}</dt>
          <dd className="flex items-center gap-2">
            {product.avg !== null ? (
              <>
                <Stars value={product.avg} />
                <b className="text-slate-900">{product.avg.toFixed(1)}</b>
                <span className="text-slate-500">({tc('count', { count: product.count })})</span>
              </>
            ) : (
              <span className="text-slate-500">{tc('noReviews')}</span>
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
        <p className="text-2xl font-bold">£{product.price_gbp.toFixed(2)}</p>
        <p className="text-sm text-slate-500">{tc('shop')}: <span className="font-medium text-slate-700">{product.shop}</span></p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <a href="#" rel="sponsored nofollow noopener" className="rounded-md bg-brand px-3 py-2 text-center text-sm font-semibold text-white hover:bg-brand-dark">
          {tc('checkPrice')}
        </a>
        <Link href={`${href}#reviews`} className="rounded-md border border-slate-300 px-3 py-2 text-center text-sm font-semibold text-slate-800 hover:bg-slate-50">
          {tc('seeReviews')}
        </Link>
      </div>
    </article>
  );
}
