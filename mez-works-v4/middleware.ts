import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

/**
 * Wybór języka dla adresów bez prefiksu (np. "/"), w tej kolejności:
 *  1. ciasteczko NEXT_LOCALE (zapisane przy kliknięciu przełącznika PL | EN | DE | FR),
 *  2. nagłówek Accept-Language (język przeglądarki / systemu),
 *  3. język domyślny: pl.
 * Wejście na /en, /de itd. zapisuje wybór w ciasteczku na rok.
 */
export default createMiddleware(routing);

export const config = {
  matcher: ['/((?!api|trpc|_next|_vercel|.*\\..*).*)']
};
