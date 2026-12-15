import { getTranslations, setRequestLocale } from 'next-intl/server';
import ProductBrowser from '@/components/ProductBrowser';
import { getProducts } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const products = await getProducts();

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-16">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">{t('title')}</h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">{t('subtitle')}</p>
        </div>
      </section>
      <ProductBrowser products={products} />
    </>
  );
}
