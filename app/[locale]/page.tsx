import { getTranslations, setRequestLocale } from 'next-intl/server';
import ProductBrowser from '@/components/ProductBrowser';
import Logo from '@/components/Logo';
import { getProducts } from '@/lib/data';
import { CATEGORIES } from '@/lib/products';
import { Link } from '@/i18n/navigation';

const icons:Record<string,string>={kitchen:'♨',cleaning:'✧',tools:'⚒',garden:'♧','home-saving':'⌂','kids-family':'♡'};
const legacySlugs=new Set(['air-fryer','cordless-drill','cordless-vacuum','washing-machine','espresso-machine','robot-vacuum']);
export const dynamic='force-dynamic';
export default async function HomePage({params}:{params:Promise<{locale:string}>}) {
 const {locale}=await params; setRequestLocale(locale);
 const [t,tc]=await Promise.all([getTranslations('home'),getTranslations('categories')]);
 const products=await getProducts();
 return <>
  <section className="hero-home">
   <div className="hero-inner">
    <div className="hero-copy"><Logo/>
     <span className="eyebrow">★ {t('eyebrow')}</span>
     <h1>{t('title')}</h1><p>{t('subtitle')}</p>
     <div className="hero-proof"><span>♢ {t('proof1')}</span><span>▥ {t('proof2')}</span><span>♙ {t('proof3')}</span></div>
    </div>
   </div>
  </section>
  <section className="category-section">
   <div className="section-heading"><div><h2>{t('categoriesTitle')}</h2><p>{t('categoriesIntro')}</p></div><span>{t('allCategories')} →</span></div>
   <div className="category-grid">
    {CATEGORIES.map((c)=> <Link key={c} href={`/?category=${c}#rankings`} className={`category-card category-${c}`}>
      <div className="category-photo" role="img" aria-label={tc(`${c}.name`)}></div>
      <div className="category-icon">{icons[c]}</div><div className="category-content">
       <h3>{tc(`${c}.name`)}</h3><p>{tc(`${c}.description`)}</p>
       <div className="category-bottom"><b>{products.filter(p=>p.category===c && !legacySlugs.has(p.slug)).length} {t('productsCount')}</b><span>{t('viewRanking')} →</span></div>
      </div>
    </Link>)}
   </div>
  </section>
  <div id="rankings"><ProductBrowser products={products}/></div>
 </>
}
