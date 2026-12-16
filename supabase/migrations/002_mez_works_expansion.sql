-- MEZ WORKS: expand categories and reader proposals; preserve existing product/review UUIDs.
alter table public.products drop constraint if exists products_category_check;
alter table public.products add constraint products_category_check
  check (category in ('kitchen','cleaning','tools','garden','home-saving','kids-family','home'));
create table if not exists public.reader_proposals (
 id uuid primary key default gen_random_uuid(),
 category text not null check (category in ('kitchen','cleaning','tools','garden','home-saving','kids-family')),
 product_name text not null check (char_length(product_name) between 2 and 160),
 product_url text not null check (product_url ~ '^https?://'),
 reason text not null check (char_length(reason) between 10 and 1200),
 votes integer not null default 0 check (votes >= 0),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
alter table public.reader_proposals enable row level security;
drop policy if exists "reader proposals public read" on public.reader_proposals;
create policy "reader proposals public read" on public.reader_proposals for select to anon, authenticated using (status='approved');
drop policy if exists "reader proposals public submit" on public.reader_proposals;
create policy "reader proposals public submit" on public.reader_proposals for insert to anon, authenticated with check (status='pending' and votes=0);
create table if not exists public.reader_proposal_votes (
 id uuid primary key default gen_random_uuid(),
 proposal_id uuid not null references public.reader_proposals(id) on delete cascade,
 voter_hash text not null,
 created_at timestamptz not null default now(),
 unique(proposal_id,voter_hash)
);
alter table public.reader_proposal_votes enable row level security;
drop policy if exists "public vote proposals" on public.reader_proposal_votes;
create policy "public vote proposals" on public.reader_proposal_votes for insert to anon, authenticated with check (true);

-- Initial catalogue expansion (editorial scores intentionally unset until source review).
insert into public.products(id,slug,category,price_gbp,shop,editorial_score) values
('905af4be-023d-5fc2-8b5d-d6b44a9d35b0','ninja-foodi-dual-zone-air-fryer','kitchen',49,'Amazon UK',0.0),
('e20c334b-7e8e-5354-8277-83b57ebffd71','philips-dual-basket-air-fryer','kitchen',89,'Amazon UK',0.0),
('00b2f5a6-5c29-509a-aa1d-a8d3bd6a2bfc','cosori-turboblaze-air-fryer','kitchen',129,'Amazon UK',0.0),
('429f7b59-1549-5407-9e9c-3cf68b8ce859','instant-vortex-plus-air-fryer','kitchen',179,'Amazon UK',0.0),
('0306c0ca-7825-5eb8-b98b-3f795b64fe8c','tefal-easy-fry-air-fryer','kitchen',229,'Amazon UK',0.0),
('e1372b39-899d-5d6a-9a10-d308e3df2b67','ninja-foodi-multi-cooker','kitchen',299,'Amazon UK',0.0),
('9e73979e-e408-5b4e-b237-c02b8b3228bd','instant-pot-duo-multi-cooker','kitchen',349,'Amazon UK',0.0),
('9c99d9b6-f596-55a2-9f16-5818b17b5da7','kenwood-kmix-stand-mixer','kitchen',399,'Amazon UK',0.0),
('fc647fea-48fd-5355-9340-4d7196c9e456','bosch-mum-series-food-processor','kitchen',79,'Amazon UK',0.0),
('48aaccdf-1031-5a63-aef2-a713d8721852','de-longhi-dedica-espresso-machine','kitchen',119,'Amazon UK',0.0),
('1e87ffd5-390e-5cee-8c60-8871a4db9b79','shark-stratos-cordless-vacuum','cleaning',49,'Amazon UK',0.0),
('743bc90a-365b-5c08-a74b-ae6632fb2ede','dyson-v8-cordless-vacuum','cleaning',89,'Amazon UK',0.0),
('923eddb5-4e1d-599f-a9eb-9cf3ed8f6814','dyson-v15-detect-vacuum','cleaning',129,'Amazon UK',0.0),
('fa33278b-af86-5a25-8f52-9f1975ba1281','henry-hvr160-vacuum-cleaner','cleaning',179,'Amazon UK',0.0),
('6c5408bf-8040-577a-bfc9-29841414ef7b','shark-detect-pro-cordless-vacuum','cleaning',229,'Amazon UK',0.0),
('8b5e3627-a2c2-5180-a725-25b24d26e924','eufy-x10-pro-omni-robot-vacuum','cleaning',299,'Amazon UK',0.0),
('2993b3ab-a541-5679-9040-59816065d479','roborock-qrevo-robot-vacuum','cleaning',349,'Amazon UK',0.0),
('921729c5-cbd6-5f9e-9963-ae829a14f6ce','eufy-clean-x8-pro-robot-vacuum','cleaning',399,'Amazon UK',0.0),
('542d1c91-a180-5224-a9e7-07d4be3796cb','vax-spotwash-spot-cleaner','cleaning',79,'Amazon UK',0.0),
('52407ba9-1cc3-5fca-940d-efff5270c47c','kärcher-wd-3-wet-and-dry-vacuum','cleaning',119,'Amazon UK',0.0),
('76bbd6ad-e8f5-5db0-9c4f-634aadbd6754','bosch-professional-18v-drill-driver','tools',49,'Amazon UK',0.0),
('019b85ed-3aa4-5370-b4e7-a867d9c0bee3','dewalt-18v-xr-combi-drill','tools',89,'Amazon UK',0.0),
('ad0ee7d5-cf7a-51f2-9ecc-63b4cd39e661','makita-dhp484-combi-drill','tools',129,'Amazon UK',0.0),
('f9e5a684-ac0c-5985-b3ec-0afe5dc5e6a4','milwaukee-m18-drill-driver','tools',179,'Amazon UK',0.0),
('f1374022-9561-5ee1-bdd8-62421384fba6','ryobi-one-drill-driver','tools',229,'Amazon UK',0.0),
('dde591a2-b2d6-5c64-9dc0-eaf60f8a096a','einhell-power-x-change-drill','tools',299,'Amazon UK',0.0),
('c7c0a4ff-cd2c-5908-97e6-1684a182d482','bosch-universalimpact-18v','tools',349,'Amazon UK',0.0),
('855dd939-5a83-5911-b593-7e0f6136ac45','worx-wx354-brushless-drill','tools',399,'Amazon UK',0.0),
('ae1ece93-51b1-5580-9a63-0ec2681213c3','stanley-fatmax-tool-set','tools',79,'Amazon UK',0.0),
('71a81fa1-8605-5797-8d59-1c9dfa16d05a','dewalt-18v-impact-driver','tools',119,'Amazon UK',0.0),
('57ef9090-b1f1-567b-9943-419ca8bd3540','bosch-universalgrasscut-18v-trimmer','garden',49,'Amazon UK',0.0),
('8d8a99d0-48ca-5ecf-849f-53728a3c499d','flymo-easistore-340r-lawn-mower','garden',89,'Amazon UK',0.0),
('6621b5fc-6b09-54ab-bec6-b929b1a0725d','einhell-ge-cm-18-33-li-mower','garden',129,'Amazon UK',0.0),
('a2a092ab-8d7a-51bb-a626-65bb9e73c7e4','worx-landroid-robotic-mower','garden',179,'Amazon UK',0.0),
('ae5f8d4d-d9ba-5ade-966a-ebc13c51e32c','bosch-advancedhedgecut-36v-hedge-trimmer','garden',229,'Amazon UK',0.0),
('614730ff-6e7b-55b2-be3c-971f2e380f59','makita-dux60-garden-multi-tool','garden',299,'Amazon UK',0.0),
('95096f13-aee1-516d-b78a-57f8def43614','kärcher-k4-power-control-pressure-washer','garden',349,'Amazon UK',0.0),
('77cc58be-5964-5767-9b98-b0e0137d4976','bosch-easyaquatak-120-pressure-washer','garden',399,'Amazon UK',0.0),
('4b0a316d-02b6-5a83-b0df-0031838da9e4','gardena-comfort-highflex-hose','garden',79,'Amazon UK',0.0),
('e6fe6184-397a-542b-b2aa-43f3c8fdd8bd','greenworks-40v-leaf-blower','garden',119,'Amazon UK',0.0),
('fef9ef0f-b926-56b8-a0f0-4ad706682cd1','tado-smart-thermostat-x','home-saving',49,'Amazon UK',0.0),
('f13bc285-7766-59b9-8f68-5b895541453f','hive-thermostat-mini','home-saving',89,'Amazon UK',0.0),
('e3972bf9-e552-5f71-90de-b472ee380b23','google-nest-learning-thermostat','home-saving',129,'Amazon UK',0.0),
('95625b37-ac17-5c3d-9cf6-cf5ddb1563e6','tp-link-tapo-smart-plug','home-saving',179,'Amazon UK',0.0),
('24f5a5b1-d1d5-5003-a50e-76ca3b4f4c72','philips-hue-white-led-bulb','home-saving',229,'Amazon UK',0.0),
('b0c34e59-0ca8-51c6-b996-a4f3f026f1e4','ikea-trådfri-led-bulb','home-saving',299,'Amazon UK',0.0),
('d74ec3aa-88f1-59ca-89b5-22f3e6a636a7','samsung-ecobubble-washing-machine','home-saving',349,'Amazon UK',0.0),
('97a0e6f3-889f-590c-abb6-89eb0c5c5e54','bosch-series-6-washing-machine','home-saving',399,'Amazon UK',0.0),
('bd5c37fc-68f6-56eb-8bef-f792fd9a6f90','hotpoint-activecare-washer-dryer','home-saving',79,'Amazon UK',0.0),
('582ac0dc-c892-53d5-bea5-59b3cf2b18e6','meacodry-arete-one-dehumidifier','home-saving',119,'Amazon UK',0.0),
('8bd1153d-b2dd-5b8b-a82d-fe299fe73999','joie-i-spin-360-car-seat','kids-family',49,'Amazon UK',0.0),
('1c210897-ee6e-5f08-8032-fa4989e6c451','maxi-cosi-pebble-360-pro-car-seat','kids-family',89,'Amazon UK',0.0),
('4c0d60cb-e48d-58c6-9f27-fc7ec6aa18db','cybex-solution-g-i-fix-booster-seat','kids-family',129,'Amazon UK',0.0),
('feb55454-9865-5b01-acef-2979ce59432d','joie-mimzy-recline-highchair','kids-family',179,'Amazon UK',0.0),
('fe61cbc3-6133-537e-8e34-cfce5aee017d','stokke-tripp-trapp-highchair','kids-family',229,'Amazon UK',0.0),
('fac3adce-af78-5451-ba21-28a37dec9de1','tommee-tippee-video-baby-monitor','kids-family',299,'Amazon UK',0.0),
('2a3af630-855c-5c50-9850-e565d9f6f9e9','vtech-vm5254-baby-monitor','kids-family',349,'Amazon UK',0.0),
('989387b4-68cb-578b-85ed-a6e4e36ce0df','babybjörn-bouncer-bliss','kids-family',399,'Amazon UK',0.0),
('32abf505-13df-58ad-a409-6c2b3fd44b33','nuna-trvl-compact-stroller','kids-family',79,'Amazon UK',0.0),
('4f708837-3c29-5871-a092-100c40c82560','chicco-next2me-bedside-crib','kids-family',119,'Amazon UK',0.0)
on conflict (slug) do nothing;

create or replace function public.increment_reader_proposal_votes()
returns trigger language plpgsql security definer set search_path = public as $$
begin
 update public.reader_proposals set votes = votes + 1 where id = new.proposal_id and status = 'approved';
 return new;
end; $$;
drop trigger if exists reader_proposal_vote_count on public.reader_proposal_votes;
create trigger reader_proposal_vote_count after insert on public.reader_proposal_votes
for each row execute function public.increment_reader_proposal_votes();
