import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('footer');
  return (
    <footer className="mt-12 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-6xl space-y-2 px-4 py-8 text-sm">
        <p className="font-semibold text-white">{t('about')}</p>
        <p className="max-w-3xl">{t('affiliate')}</p>
        <p className="text-slate-400">© {new Date().getFullYear()} {t('rights')}</p>
      </div>
    </footer>
  );
}
