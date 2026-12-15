# Sprzęt który się opłaca

Next.js 15 (App Router) + Tailwind + next-intl (pl, en, de, fr) + Supabase.

## Uruchomienie
1. `npm install`
2. Ustaw `NEXT_PUBLIC_SUPABASE_URL` i `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (patrz `.env.example`; na Vercel już są).
3. Wykonaj `supabase/migrations/001_init.sql` w Supabase (SQL Editor).
4. `npm run dev` → http://localhost:3000 (przekierowuje na /pl, /en, /de lub /fr).

Bez zmiennych środowiskowych strona działa na danych awaryjnych (bez opinii).
