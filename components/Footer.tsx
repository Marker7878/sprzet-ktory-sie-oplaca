import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import Logo from './Logo';
export default function Footer(){const t=useTranslations('footer');return <footer className="site-footer"><div className="footer-grid">
 <div><Link href="/"><Logo small/></Link><p>{t('tagline')}</p></div>
 <div><h3>{t('aboutTitle')}</h3><Link href="/o-nas">{t('who')}</Link><Link href="/o-nas">{t('testing')}</Link><a href="mailto:kontakt@mezworks.example">{t('contact')}</a></div>
 <div><h3>{t('legalTitle')}</h3>{['terms','privacy','cookies','conditions','affiliateInfo'].map(k=><p key={k}>{t(k)}</p>)}</div>
 <div><h3>{t('categoriesTitle')}</h3>{['kitchen','cleaning','tools','garden','home-saving','kids-family'].map(k=><Link key={k} href={`/#rankings`}>{t(`category_${k}`)}</Link>)}<h3 className="newsletter-title">{t('newsletter')}</h3><p>{t('newsletterText')}</p><form className="newsletter"><input type="email" placeholder={t('email')} aria-label={t('email')}/><button>{t('subscribe')} →</button></form></div>
 </div><div className="footer-bottom">© 2026 MEZ WORKS. {t('rights')}</div></footer>}
