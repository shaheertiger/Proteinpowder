#!/usr/bin/env node
// High-volume, Amazon-buyer keywords from the Bing Webmaster keyword research API.
//
//   node scripts/bing-amazon-keywords.mjs            # default Amazon-intent seeds
//   node scripts/bing-amazon-keywords.mjs "seed" ... # your own seeds
//
// Calls GetRelatedKeywords (last 180 days, US, en-US) for each seed, merges and dedupes
// the results, keeps the ones a shopper on Amazon would type (brand, product type,
// "best", "amazon", buy/deal/price), and flags whether a page already targets each one.
// Writes content/keyword-research/bing-amazon-keywords_<today>.csv and prints the top rows.
// Key: BING_WEBMASTER_API_KEY, BINGAPIKEY2, APIKEYBING3, apikey (first that is not
// throttled). Never print or commit it.
import { readdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';

const KEYS = ['BING_WEBMASTER_API_KEY', 'BINGAPIKEY2', 'APIKEYBING3', 'apikey', 'BING_API_KEY']
  .map((k) => (process.env[k] || '').trim()).filter(Boolean);
if (!KEYS.length) { console.log('[bing-amz] No Bing key in the environment.'); process.exit(2); }

const DEFAULT_SEEDS = [
  'protein powder amazon', 'amazon protein powder', 'best protein powder on amazon',
  'whey protein amazon', 'amazon basics protein powder', 'protein powder deals',
  'best protein powder', 'best whey protein powder', 'best plant based protein powder',
  'best protein powder for women', 'best protein powder for weight loss',
  'best protein powder for muscle gain', 'best vegan protein powder', 'best tasting protein powder',
  'clear whey protein', 'whey isolate protein powder', 'casein protein powder', 'mass gainer',
  'collagen protein powder', 'egg white protein powder', 'protein powder for kids',
  'optimum nutrition gold standard whey', 'orgain protein powder', 'premier protein powder',
  'dymatize iso100', 'isopure protein powder', 'ghost protein powder', 'garden of life protein powder',
  'vital proteins collagen', 'muscle milk protein powder', 'six star protein powder',
  'naked whey protein', 'transparent labs protein', 'gold standard whey', 'kos protein powder',
  'creatine monohydrate amazon', 'protein shake amazon', 'unflavored protein powder',
  'chocolate protein powder', 'vanilla protein powder', 'low carb protein powder', 'keto protein powder',
];
const seeds = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_SEEDS;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const day = (d) => d.toISOString().slice(0, 10);
const end = new Date(); const start = new Date(Date.now() - 180 * 864e5);
let keyIdx = 0;

async function related(q) {
  for (let t = 0; t < 4; t++) {
    const key = KEYS[keyIdx % KEYS.length];
    const url = `https://ssl.bing.com/webmaster/api.svc/json/GetRelatedKeywords?q=${encodeURIComponent(q)}&country=us&language=en-US&startDate=${day(start)}&endDate=${day(end)}&apikey=${encodeURIComponent(key)}`;
    try {
      const res = await fetch(url);
      const text = await res.text();
      if (res.ok) return JSON.parse(text).d || [];
      if (/Throttle/i.test(text) && KEYS.length > 1) keyIdx++;
    } catch {}
    await sleep(1500 * (t + 1));
  }
  console.error(`[bing-amz] gave up on "${q}"`);
  return [];
}

// Buyer intent: things people shop for on Amazon. Drops info queries and retail rivals.
const BRANDS = /optimum|gold standard|orgain|premier|dymatize|iso ?100|isopure|ghost|garden of life|vital proteins|muscle ?milk|six star|naked|transparent labs|kos|vega|quest|myprotein|bsn|syntha|muscletech|nitro tech|body ?fortress|ascent|legion|now foods|sports research|ancient nutrition|owyn|huel|ryse|alani|1st phorm|kaged|nutricost|jocko|levels|isolate|bare performance|truvani|raw|clean simple eats|pescience|redcon|cellucor|evlution|amazon|unjury|devotion|oath|nature'?s bounty|vital|sunwarrior|orgain|pea|whey|casein|collagen|creatine|gainer/i;
const SHOP = /\b(best|top|amazon|buy|deal|deals|sale|price|cheap|cheapest|bulk|vs|review|reviews|for (women|men|kids|weight loss|muscle|seniors|diabetics|bariatric))\b/i;
// Must be about a supplement we cover; drops "amazon prime", "ghost energy drink", vitamins.
const TOPIC = /protein|whey|casein|creatine|collagen|gainer|isolate|pre ?workout|shake|bcaa|electrolyte/i;
const OFFTOPIC = /energy drink|probiotic|vitamin|prime|books|basin|basics (mouse|speakers)|shelving|gp\/cart|benefits|side effects|lifestyle|coffee creamer|oikos|yogurt|bar\b|bars\b|chips|cereal/i;
const INFO = /\b(what|how|why|when|is |are |does|side effects|recipe|recipes|calories in|ingredients|meaning|definition|near me|walmart|costco|target|aldi|gnc|sam'?s|kroger|cvs|walgreens|trader joe)\b/i;

// Raw API rows are cached per day so the filter can be tuned without re-calling Bing.
const RAW = `content/keyword-research/bing-amazon-keywords_${day(end)}.raw.json`;
const merged = new Map(existsSync(RAW) && !process.argv.slice(2).length ? JSON.parse(readFileSync(RAW, 'utf8')).map((r) => [r.query, r]) : []);
for (const s of merged.size ? [] : seeds) {
  const rows = await related(s);
  for (const r of rows) {
    const q = (r.Query || '').toLowerCase().trim();
    if (!q) continue;
    const prev = merged.get(q);
    const imp = r.Impressions || 0;
    if (!prev || imp > prev.impressions) merged.set(q, { query: q, impressions: imp, broad: r.BroadImpressions || 0, seed: s });
  }
  process.stderr.write(`.`);
  await sleep(400);
}
process.stderr.write('\n');
if (!existsSync(RAW) && !process.argv.slice(2).length) writeFileSync(RAW, JSON.stringify([...merged.values()], null, 1));

// Existing page slugs, to flag gaps.
const slugs = readdirSync('src/pages').filter((f) => f.endsWith('.astro')).map((f) => f.replace(/\.astro$/, ''));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\bprotein powders\b/, 'protein powder').trim();
const words = (s) => norm(s).split(' ').filter((w) => w && !['the', 'a', 'for', 'on', 'of', 'and', 'best', 'review', 'vs', 'powder', 'whey', 'organic', 'nutrition'].includes(w));
function covering(q) {
  const qw = words(q);
  let best = '', bestExtra = Infinity;
  for (const slug of slugs) {
    const sw = words(slug.replace(/-/g, ' '));
    const set = new Set(sw);
    const all = qw.every((w) => set.has(w) || set.has(w.replace(/s$/, '')));
    const extra = sw.length - qw.length;
    if (all && extra < bestExtra) { bestExtra = extra; best = slug; }
  }
  return bestExtra <= 3 ? best : '';
}

const out = [...merged.values()]
  .map((r) => ({ ...r, amazon: /amazon/.test(r.query), buyer: (SHOP.test(r.query) || BRANDS.test(r.query)) && !INFO.test(r.query) }))
  .filter((r) => r.buyer && TOPIC.test(r.query) && !OFFTOPIC.test(r.query))
  .sort((a, b) => b.impressions - a.impressions)
  .map((r) => ({ ...r, page: covering(r.query) }));

const file = `content/keyword-research/bing-amazon-keywords_${day(end)}.csv`;
const esc = (v) => (/[",]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v);
writeFileSync(file, ['Keyword,Impressions180d,BroadImpressions180d,MentionsAmazon,ExistingPage,Seed',
  ...out.map((r) => [r.query, r.impressions, r.broad, r.amazon ? 'yes' : '', r.page, r.seed].map(esc).join(','))].join('\n') + '\n');

console.log(`${merged.size} related keywords from ${seeds.length} seeds; ${out.length} with buyer intent. Saved ${file}\n`);
console.log('Top buyer keywords (Bing impressions, last 180 days):');
for (const r of out.slice(0, 60)) console.log(`${String(r.impressions).padStart(8)}  ${r.query}${r.amazon ? '  [amazon]' : ''}${r.page ? `  -> /${r.page}` : '  (no page)'}`);
console.log('\nBiggest gaps (no matching page):');
for (const r of out.filter((r) => !r.page).slice(0, 30)) console.log(`${String(r.impressions).padStart(8)}  ${r.query}`);
console.log('\nQueries that name Amazon:');
for (const r of out.filter((r) => r.amazon).slice(0, 25)) console.log(`${String(r.impressions).padStart(8)}  ${r.query}${r.page ? `  -> /${r.page}` : ''}`);
