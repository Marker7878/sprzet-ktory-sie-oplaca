# Sprzęt który się opłaca

Next.js 15 (App Router) + Tailwind + next-intl (pl, en, de, fr) + Supabase.

## Uruchomienie
1. `npm install`
2. Ustaw `NEXT_PUBLIC_SUPABASE_URL` i `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (patrz `.env.example`; na Vercel już są).
3. Wykonaj `supabase/migrations/001_init.sql` w Supabase (SQL Editor).
4. `npm run dev` → http://localhost:3000 (przekierowuje na /pl, /en, /de lub /fr).

Bez zmiennych środowiskowych strona działa na danych awaryjnych (bez opinii).


## MEZ WORKS redesign (draft)

- Added a warm editorial home-page shell, metal-effect CSS logo, six category cards and a four-column footer.
- Added `/[locale]/o-nas` with localized PL/EN/DE/FR copy.
- Added migration `002_mez_works_expansion.sql` for the six category taxonomy and reader proposals/voting.
- Product detail pages now support four lazy-loaded WebP image slots named `/images/<product-slug>-1.webp` through `-4.webp`.

Before production: populate the image assets, validate product shortlist and monthly running-cost calculations against dated source research, add proposal/voting UI and moderation workflow, and configure a trusted vote identity/rate limit. Do not treat the generated placeholder editorial scores/prices as verified recommendations.


## Reader proposal workflow (Top 10 + reader pick)

Apply Supabase migrations in order, including the new `003_reader_proposal_workflow.sql`.
The original product and review records are not dropped or re-keyed.

### Proposal flow
- Readers submit a product name, external URL, reason and UI language (`pl`, `en`, `de`, `fr`).
- The API validates the category, URL, field lengths and runs the existing multilingual moderation checks.
- New entries are always stored with `status = 'pending'`; pending entries are not publicly listed and cannot receive votes.
- A moderator approves or rejects a pending entry through `PUT /api/reader-proposals` with JSON `{ "id": "<uuid>", "status": "approved" }` or `rejected`, and header `Authorization: Bearer <PROPOSAL_MODERATION_SECRET>`.
- Approved proposals appear in the category's reader-vote table. A vote is counted by a database trigger. A unique `(proposal_id, voter_hash)` constraint prevents repeat votes from the same generated voter hash.

### Required Vercel environment variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only; used by the moderated review write and proposal moderation routes; never expose as `NEXT_PUBLIC_*`)
- `PROPOSAL_MODERATION_SECRET`
- `PROPOSAL_VOTE_SALT` (long random secret; required for voting)

The vote hash uses the request IP and user-agent with `PROPOSAL_VOTE_SALT`. This is a basic duplicate-vote deterrent, not identity verification; shared networks and changing browsers can affect it. For stronger vote integrity, use authenticated accounts or a CAPTCHA/rate-limiting provider.

## Ranking and research status

The 60 added models are a candidate catalogue carried forward from the draft, not evidence that all 60 have passed independent testing. The Top 10 presentation is a provisional editorial shortlist until product variants, current retailer prices, exact manufacturer specifications and independent review evidence are checked. Do not describe the current shortlist as a verified cross-site consensus.

The monthly running-cost display is explicitly an indicative category-level range based on typical UK household use and an illustrative electricity rate of 25p/kWh. It is not a measured model-specific cost and excludes purchase price, major repairs and many consumables. Replace it with a model-specific calculation once exact power ratings, duty cycles, tariff and consumable costs have been verified.

Each product detail page expects four optional WebP files at `/public/images/<product-slug>-1.webp` through `-4.webp`. Missing images remain blank placeholders rather than blocking the page.
