'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('header');

  function change(next: string) {
    // zapis wyboru na rok, żeby przy kolejnej wizycie język był zapamiętany
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    router.replace(pathname, { locale: next as (typeof routing.locales)[number] });
  }

  return (
    <nav aria-label={t('language')} className="flex items-center text-sm">
      {routing.locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className="px-1 text-slate-600" aria-hidden="true">|</span>}
          <button
            type="button"
            onClick={() => change(l)}
            aria-current={l === locale ? 'true' : undefined}
            className={`rounded px-1.5 py-1 font-semibold ${l === locale ? 'bg-white text-slate-900' : 'text-slate-300 hover:text-white'}`}
          >
            {l.toUpperCase()}
          </button>
        </span>
      ))}
    </nav>
  );
}
