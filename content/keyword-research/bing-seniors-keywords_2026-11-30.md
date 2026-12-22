# Bing: keywords for seniors and older adults (2026-11-30)

Source: Bing Webmaster `GetRelatedKeywords` (US, en-US, last 180 days) for 51 senior-focused
seeds (protein/shakes for seniors and the elderly, over 50/60/70, sarcopenia, appetite, Ensure,
Boost, Glucerna, bone, kidney, dysphagia, menopause). 1,533 related keywords came back; most
were off-topic (phone plans, haircuts, "ensure" the word). The nutrition-relevant rows are in
`bing-seniors-keywords_2026-11-30.csv`. Current demand checked with `npm run bing:kw`
(Bing impressions, last 4 weeks).

## Finding: seniors search by brand, not by "for seniors"

Generic phrasing has little or no Bing demand: "protein shakes for seniors", "best protein drink
for seniors", "protein for elderly", "how much protein do seniors need", "weight gain shakes
for elderly", "protein powder for women over 50" all return no Bing data, and "best protein
powder for seniors" is 76 a month. The site already has /best-protein-powder-for-seniors/ and
/best-protein-drink-for-seniors/ for that intent, and they get almost no Bing impressions.
The demand is in the brand-name nutrition drinks older adults buy, and in sarcopenia.

| Cluster | Keyword | 4 wk | 180 d | Page today |
|---|---|---:|---:|---|
| Ensure range | ensure plus | 1,521 | 9,889 | none (Max review mentions it) |
| | ensure clear | 1,477 | 9,990 | none |
| | ensure plus high protein | 670 | 4,422 | partly, in /ensure-max-protein-review/ |
| | ensure high protein | 402 | 2,682 | none |
| | ensure complete | 371 | 2,403 | none |
| | ensure original | 309 | 2,067 | none |
| Boost range | boost breeze | 858 | 5,393 | none |
| | boost very high calorie | 638 | 3,947 | none |
| | boost plus | 581 | 3,648 | none |
| | boost glucose control | 503 | 3,233 | none |
| | boost high protein | 354 | 2,361 | none |
| Diabetes | glucerna | 2,619 | | none |
| | glucerna shake | 506 | 3,410 | none |
| Plant / tube-feed brand | kate farms | 2,728 | | none |
| Breakfast drink | carnation breakfast essentials | 570 | | none |
| Muscle loss | sarcopenia | 5,278 | 32,402 | none |
| | what is sarcopenia | 435 | 2,672 | none |
| Clear drinks | clear protein drinks | 288 | 2,365 | /best-clear-protein-powder/ (powder only) |
| Appetite | loss of appetite in elderly | 41 | | none |

"ensure vs boost" has no Bing data; cover it inside the pages rather than as its own URL.
Glucerna 1.2/1.5 and Ensure Clear "clear liquid diet" queries are clinical (tube feeding, pre-op);
pages should explain the products and send medical decisions to a doctor or dietitian.

## Suggested pages (by demand)

1. **Ensure shakes compared** (Plus, Original, High Protein, Complete, Clear, Max): one hub that
   answers which Ensure to buy; Ensure Clear may deserve its own page (1,477/4 wk).
2. **Boost drinks compared** (Very High Calorie, Plus, High Protein, Glucose Control, Breeze).
3. **Glucerna shake review** (diabetes nutrition shakes; link the diabetics guide).
4. **Kate Farms review** (plant-based nutrition shakes, also used in tube feeding).
5. **Sarcopenia and protein**: what it is, how much protein and which supplements have evidence
   (protein, creatine, vitamin D), linking the seniors guides and is-creatine-good-for-you.
6. **Carnation Breakfast Essentials review**.

Each also feeds the existing /best-protein-drink-for-seniors/ and /best-protein-powder-for-seniors/
pages, which should link to them.
