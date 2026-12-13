# What works: click-rate rewrites log

Click-rate rule (from Dec 12, 2026, when the Nov 28 title freeze ends): any page with
300+ Bing impressions and under 1% CTR, or at average position 4-10, gets a title and
description rewrite: the answer in the title, the exact query in the H1 and first
sentence, FAQ entries for that query, and a real content update. At most 5 pages a
week. Judge each after 14 days against the same query in `npm run bing`.

| Date | URL | Query | Before (impr., clicks, CTR, pos.) | Change | Judge on | After (14 days) | Verdict |
|---|---|---|---|---|---|---|---|
| 2026-12-12 | /best-protein-powder-for-weight-gain/ | best weight gain protein powder (11 impr., 0 clicks, pos. 7.9); also weight gain protein powder (8, pos. 6.4), top weight gaining protein powder (5, pos. 4.4) | Page: 250 impr., 2 clicks, 0.8% CTR, pos. 6.8 (Bing, 28 days to Dec 12) | Title "6 Best Weight Gain Protein Powders in 2026: Up to 1,250 Calories" → "Best Weight Gain Protein Powder 2026: 6 Picks, 1,250 Calories" (exact query first); description leads with the query and a dated price ($7.19 a serving); H1 and first sentence now use the exact query; badge Updated December 2026; content: dated brand-site price table (Dec 8, 2026) for 7 gainer bags with cost per serving, per 1,000 calories and per 25 g; 3 new FAQs with the exact Bing queries | 2026-12-26 | | |
| 2026-12-13 | /oath-protein-powder-review/ | oath clear protein (181 Bing volume; 13 impr., pos. 5.5 in the Dec 13 query report), oath clear protein powder (5, pos. 10), is oath clear protein healthy (1); head term oath protein powder kept first | Page: 264 impr., 8 clicks, 3.0% CTR, pos. 7.1 (Bing page stats to Dec 4) | Title "Oath Protein Powder Review 2026: 20 g Clear Whey, No NSF Seal" → "Oath Protein Powder Review 2026: Clear Protein at $2.78/25 g" (60 chars); description leads with the query, "Oath Clear Protein" and a dated price; H1 now "Oath Protein Powder Review: Oath Clear Protein"; lede answers with the Dec 13 price; badge Updated December 2026; content: dated price table (oathnutrition.com and Target, Dec 13, 2026) with cost per 25 g; testing answer re-checked against NSF and Informed lists (Dec 13); 3 new FAQs on the exact Bing queries | 2026-12-27 | | |
