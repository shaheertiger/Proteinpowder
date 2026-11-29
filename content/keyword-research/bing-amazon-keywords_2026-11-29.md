# Bing: Amazon-buyer keywords and what Bing likes (2026-11-29)

Source: `node scripts/bing-amazon-keywords.mjs` (Bing Webmaster GetRelatedKeywords, US, last 180 days,
42 Amazon-intent seeds -> 837 related keywords -> 243 on-topic buyer keywords, full list in the CSV)
plus Vercel Web Analytics (bing.com, duckduckgo.com and search.yahoo.com referrers, last 30 days;
DDG and Yahoo run on Bing's index) and the 2026-11-28 Bing Webmaster snapshot.

## Highest-volume buyer keywords with no page (Bing impressions, 180 days)

| Keyword | Imp. | Note |
|---|---:|---|
| premier protein shakes / shake / drink(s) | ~19,800 combined | RTD shakes, not the powder; one "best Premier Protein shake" page |
| collagen supplements / best collagen supplements | ~10,400 | have best-collagen-protein-powder; a supplements roundup is new |
| creatine supplement(s) / creatine pills / gummies | ~11,400 | have best-creatine-monohydrate; gummies and pills are separate intents |
| best collagen for women (+ over 50, for women) | ~6,800 | women-specific collagen roundup |
| orgain protein shake(s) | ~5,500 | RTD shake page |
| muscle milk protein shake | 2,533 | RTD shake |
| gold standard whey / optimum nutrition gold standard whey | ~2,900 | product page for ON Gold Standard (brand review exists, product page doesn't) |
| vegan protein powder | 1,867 | have best-plant-based; a "best vegan protein powder" page targets the word people type |
| alani protein shake | 1,397 | RTD shake |
| protein shakes for weight loss | 1,276 | |
| transparent labs whey isolate / creatine HMB | ~2,250 | product pages |
| thorne creatine monohydrate | 1,115 | product page |
| isopure protein water | 930 | |

Amazon-named queries are small on Bing: creatine amazon 680, amazon creatine 583,
amazon protein powder 540, protein powder amazon 137. Covered by /amazon-protein-powder except
the creatine pair (worth a section or a "best creatine on Amazon" page).

## What Bing likes now (Vercel + Bing Webmaster)

Bing-family referrals, last 30 days: bing.com 64 visitors, duckduckgo.com 157, yahoo 20
(vs google.com 226). Bing visits by week: 4, 9, 13, 27, 15.

Pages Bing sends people to: /happy-viking-protein-powder-review, /best-whey-protein-powder,
/is-elevation-protein-powder-good, /protein-powder-comparison, /best-aldi-protein-powder,
/just-ingredients-protein-powder-review, /oath-protein-powder-review, /ascent-protein-powder-review,
/prodough-protein-powder-review, /ballerina-farm-protein-powder-review.

Pattern: single-brand reviews of smaller DTC brands, store-brand pages (Aldi, Costco, Walmart),
and head-to-head "X vs Y" queries. Rising on Bing: best-aldi (39 -> 90 imp/week),
is-elevation-good (7 -> 55), oath review (25 -> 64), isopure review (0 -> 14).

Page-one with no clicks (title/description fixes): "does ascent native whey contain casein"
(81 imp, pos 1), devotion protein powder (28, pos 6.5), just ingredients protein powder (27, pos 9.4),
oath protein (23), best whey protein powder (22, pos 7.7), costco protein powder (13).
