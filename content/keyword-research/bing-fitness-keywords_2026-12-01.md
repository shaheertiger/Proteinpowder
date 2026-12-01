# Bing: fitness sub-categories beyond protein powder (2026-12-01)

Source: Bing Webmaster Keyword Research API. `GetRelatedKeywords` (US, en-US, last 180 days)
for 60 seeds: 30 sports-supplement seeds (pre-workout, electrolytes, BCAA, EAA, glutamine,
beta-alanine, citrulline, carnitine, fat burners, greens, HMB, ashwagandha, magnesium,
testosterone, nitric oxide, joint, fish oil, turmeric, sleep, colostrum, protein bars) and
30 fitness-gear and "<x> amazon" seeds (dumbbells, walking pads, massage guns, yoga mats,
resistance bands, weighted vests and so on). Then `GetKeywordStats` (`npm run bing:kw`) for
current demand: **Bing impressions over the last 4 weeks**. On-topic rows are in
`bing-fitness-keywords_2026-12-01.csv` (1,443 rows, with 180-day impressions).

Related-keyword output is noisy (for example, "beta alanine" returns beta blockers and
"intra workout" returns Intralinks). EAA, beta-alanine, citrulline, HMB, carnitine and
colostrum returned almost no buyer queries, so they are not worth a page yet.

## Supplements: demand and page status (4-week Bing impressions)

| Sub-category | Buyer keywords (4 wk) | Head term (4 wk) | Page today | Verdict |
|---|---|---:|---|---|
| Electrolyte powder | best electrolyte powder 264, best electrolytes 80 | electrolyte powder 408; LMNT 1,047 | none | **Write: Amazon roundup** (LMNT review next) |
| Magnesium glycinate | best magnesium glycinate 474, magnesium glycinate amazon 158 | | none | **Write: Amazon roundup** |
| Pre-workout | best pre workout 120 | pre workout 545; Bucked Up 627 | none | **Write: Amazon roundup** (Bucked Up review next) |
| Joint supplements | best supplement for joint pain 290, best joint supplement for men 259 | | none | **Write: roundup for lifters** |
| L-glutamine | | l glutamine 449 | none | **Write: Amazon roundup** |
| AG1 (greens) | | ag1 4,833 | best-greens-protein-powder only | Brand review ("is AG1 worth it"); DTC, not an Amazon guide |
| David protein bars | | 701 | best-protein-bars exists | Brand review spoke under best-protein-bars |
| Testosterone for seniors | best testosterone supplements for seniors 202 | | none | Skip: medical claims, low trust |
| BCAA | bcaa supplements 152 | | none | Later, low |
| Turmeric / nitric oxide / ashwagandha | 120 / 83 / 70 | | none | Low; skip for now |
| Fish oil, sleep supplements | 0 / 19 | | none | No current demand |

## Fitness gear: demand (4-week Bing impressions)

| Gear | Keywords (4 wk) | 180 d | Amazon-named |
|---|---|---:|---|
| Walking pad | best walking pad 282, walking pad amazon 161 | ~5,200 | yes (amazon walking pad 1,175 / 180 d) |
| Massage gun | best massage gun 245, massage gun amazon 204 | ~2,100 | yes |
| Adjustable dumbbells | best adjustable dumbbells 296 | 5,891 | |
| Yoga mats | best yoga mats 247 | 5,327 | yoga mats amazon 565 / 180 d |
| Weighted vest for women | 205 | 1,442 | |
| Gym bags for men | 192 | 853 | |
| Exercise bike / rowing machine | 123 / 106 | | |
| Foam roller amazon / resistance bands amazon | 110 / 98 | | yes |
| Smart scale, knee sleeves, kettlebells, home gym | 56-88 | | |

Gear demand is real and Amazon-shaped, but it is off-topic for a site named Best Protein
Powder: Bing and Google rank by topical relevance, and gear pages would sit outside every
existing cluster. Treat gear as an owner decision (a gear section, or a sister site), not
a daily slot.

## Written 2026-12-01 (Amazon guides, the `best-creatine-on-amazon` pattern)

`best-electrolyte-powder`, `best-magnesium-glycinate`, `best-pre-workout`,
`best-joint-supplements`, `best-l-glutamine-powder`. Judge them on Bing impressions on or
after 15 Dec (rule P5).

## Next in these clusters

LMNT review (1,047), Bucked Up pre-workout review (627), David protein bars review (701),
AG1 review (4,833), then "electrolytes vs <brand>" and "magnesium glycinate vs citrate".
