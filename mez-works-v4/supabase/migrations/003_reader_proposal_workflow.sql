-- MEZ WORKS 003 (POPRAWIONA): ranking, język propozycji, bezpieczne głosowanie.
-- Wymaga wcześniej wykonanych migracji 001 i 002 (w tej kolejności).
-- NIE usuwa produktów, NIE usuwa opinii, NIE zmienia żadnych ID. Można uruchomić wielokrotnie.

-- 1) Kolejność w rankingu (tylko dodaje kolumnę i ustawia pozycje 1-10 dla 60 nowych produktów)
alter table public.products add column if not exists ranking_position integer;

update public.products set ranking_position = v.pos
from (values
('ninja-foodi-dual-zone-air-fryer',1),('philips-dual-basket-air-fryer',2),('cosori-turboblaze-air-fryer',3),('instant-vortex-plus-air-fryer',4),('tefal-easy-fry-air-fryer',5),('ninja-foodi-multi-cooker',6),('instant-pot-duo-multi-cooker',7),('kenwood-kmix-stand-mixer',8),('bosch-mum-series-food-processor',9),('de-longhi-dedica-espresso-machine',10),
('shark-stratos-cordless-vacuum',1),('dyson-v8-cordless-vacuum',2),('dyson-v15-detect-vacuum',3),('henry-hvr160-vacuum-cleaner',4),('shark-detect-pro-cordless-vacuum',5),('eufy-x10-pro-omni-robot-vacuum',6),('roborock-qrevo-robot-vacuum',7),('eufy-clean-x8-pro-robot-vacuum',8),('vax-spotwash-spot-cleaner',9),('kärcher-wd-3-wet-and-dry-vacuum',10),
('bosch-professional-18v-drill-driver',1),('dewalt-18v-xr-combi-drill',2),('makita-dhp484-combi-drill',3),('milwaukee-m18-drill-driver',4),('ryobi-one-drill-driver',5),('einhell-power-x-change-drill',6),('bosch-universalimpact-18v',7),('worx-wx354-brushless-drill',8),('stanley-fatmax-tool-set',9),('dewalt-18v-impact-driver',10),
('bosch-universalgrasscut-18v-trimmer',1),('flymo-easistore-340r-lawn-mower',2),('einhell-ge-cm-18-33-li-mower',3),('worx-landroid-robotic-mower',4),('bosch-advancedhedgecut-36v-hedge-trimmer',5),('makita-dux60-garden-multi-tool',6),('kärcher-k4-power-control-pressure-washer',7),('bosch-easyaquatak-120-pressure-washer',8),('gardena-comfort-highflex-hose',9),('greenworks-40v-leaf-blower',10),
('tado-smart-thermostat-x',1),('hive-thermostat-mini',2),('google-nest-learning-thermostat',3),('tp-link-tapo-smart-plug',4),('philips-hue-white-led-bulb',5),('ikea-trådfri-led-bulb',6),('samsung-ecobubble-washing-machine',7),('bosch-series-6-washing-machine',8),('hotpoint-activecare-washer-dryer',9),('meacodry-arete-one-dehumidifier',10),
('joie-i-spin-360-car-seat',1),('maxi-cosi-pebble-360-pro-car-seat',2),('cybex-solution-g-i-fix-booster-seat',3),('joie-mimzy-recline-highchair',4),('stokke-tripp-trapp-highchair',5),('tommee-tippee-video-baby-monitor',6),('vtech-vm5254-baby-monitor',7),('babybjörn-bouncer-bliss',8),('nuna-trvl-compact-stroller',9),('chicco-next2me-bedside-crib',10)
) as v(slug,pos)
where public.products.slug = v.slug;

-- 2) Język propozycji + indeks rankingu głosowania
alter table public.reader_proposals add column if not exists language text not null default 'pl'
  check (language in ('pl','en','de','fr'));
create index if not exists reader_proposals_public_rank_idx
  on public.reader_proposals(category, votes desc, created_at asc) where status='approved';

-- 3) Zgłoszenia: zawsze 'pending', 0 głosów, poprawny język
drop policy if exists "reader proposals public submit" on public.reader_proposals;
drop policy if exists "reader proposals public submit pending" on public.reader_proposals;
create policy "reader proposals public submit pending" on public.reader_proposals
  for insert to anon, authenticated
  with check (status='pending' and votes=0 and language in ('pl','en','de','fr'));

-- 4) GŁOSY: usuwamy publiczne wstawianie. Głos można dodać TYLKO przez serwer (service role).
--    (Stara polityka pozwalała każdemu z publicznym kluczem wstawiać głosy z dowolnym "hashem" = nieograniczone głosowanie.)
drop policy if exists "public vote proposals" on public.reader_proposal_votes;
drop policy if exists "public vote approved proposals" on public.reader_proposal_votes;
-- (brak nowej polityki INSERT dla anon = anon nie może głosować bezpośrednio)

-- 5) OPINIE: zapis tylko przez serwer po moderacji (service role). Istniejące opinie zostają bez zmian.
drop policy if exists "reviews public insert approved" on public.reviews;
