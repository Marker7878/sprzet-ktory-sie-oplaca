import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import LanguageSwitcher from './LanguageSwitcher';
import Logo from './Logo';
export default function Header(){const t=useTranslations('header');return <header className="site-header"><div className="header-inner"><Link href="/" className="brand-link"><Logo small/></Link><nav><Link href="/">{t('home')}</Link><Link href="/#rankings">{t('rankings')}</Link><Link href="/o-nas">{t('about')}</Link></nav><div className="header-actions"><LanguageSwitcher/><Link className="header-cta" href="/#rankings">{t('findRanking')} →</Link></div></div></header>}
