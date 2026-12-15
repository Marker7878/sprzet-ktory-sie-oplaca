# Research notes — MEZ WORKS draft (15 December 2026)

This is a shortlist for editorial review, not a verified ranking. The sources below were checked during this implementation pass:

- Amazon UK bestseller snapshots (secondary index reporting Amazon sales-rank categories and update frequency): https://checkeddeals.co.uk/best-sellers/
- Which? cordless vacuum buying guide, 20 August 2026: https://www.which.co.uk/reviews/cordless-vacuum-cleaners/article/how-to-buy-the-best-cordless-vacuum-cleaner-atupv7o0Grrx
- Which? robot vacuum guide, November 2026: https://www.which.co.uk/reviews/robot-vacuum-cleaners/article/how-to-buy-the-best-robot-vacuum-cleaner-aD8i64c224SY
- Which? smart thermostat guide: https://www.which.co.uk/reviews/smart-thermostats/article/how-to-buy-the-best-smart-thermostat-a3sCE7E7z92w
- Ceneo ranking methodology and category directory: https://www.ceneo.pl/rankingi
- Amazon UK product/category sales and view trends (Similarweb, Nov 2026): https://www.similarweb.com/top-amazon-brands/uk/home-kitchen/kitchen-home-appliances/

Limitations:
- Which? detailed Best Buy tables are membership-gated on some pages.
- Opineo category-specific rankings were not verified in this pass.
- The 60 candidate product names are a research queue, not a claim that every model appears across all requested ranking sources.
- Product prices, scores, monthly running costs and exact specification sheets need dated retailer/manufacturer verification before publication. The new catalogue entries deliberately use editorial score 0 as an unreviewed marker.
- Do not publish the generated entries as a final Top 10 until the editorial team has checked model variants, local availability, manufacturer specifications, total cost of ownership and independent/user-review evidence.


## Completion pass — implementation and verification boundary

- Added an explicit per-category `ranking_position` (1–10) for the 60 draft candidates. The three first positions render as a podium; positions 4–10 render as a numbered list. These are editorial shortlist positions for presentation, not independently verified test winners. Editorial scores remain `0` until a human reviewer verifies each exact model and source.
- Rewrote the 60 candidate descriptions in PL/EN/DE/FR using category-specific, original editorial copy. The copy deliberately avoids unverified model-specific performance claims and tells readers which specification, compatibility or maintenance cost to check.
- Added indicative monthly running-cost bands by category. Calculation assumptions are stated in `lib/operating-costs.ts` and on product pages: typical UK household use, illustrative 25p/kWh electricity, with important exclusions. These are not verified exact-model costs.
- Added reader proposal submission, language-aware moderation, pending/approved/rejected status, public approved list, vote endpoint, duplicate-vote constraint and a protected moderation endpoint.
- Added migration `003_reader_proposal_workflow.sql`. Apply it after `001` and `002`.
- Hardened review writes so the API must pass the existing moderation function and then use the server-only Supabase service-role key. The public insert policy is removed by migration 003.

Still required before claiming a fully fact-checked product ranking:
1. Confirm each model's exact SKU/variant and live UK/EU availability.
2. Capture dated prices from retailers and validate them against the retailer product page.
3. Verify manufacturer specification sheets model by model.
4. Calculate model-specific monthly electricity and consumables from actual rated power, realistic duty cycle, tariff and replacement-part prices.
5. Cross-check all six categories against current Amazon UK Best Sellers, Which?, Ceneo and Opineo records. Some Which? rankings are membership-gated; Opineo coverage was not confirmed in the earlier research pass.

No unverified score or price has been relabelled as an independent test result.
