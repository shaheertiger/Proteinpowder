#!/usr/bin/env node
// Checks every amazonUrl ASIN on the given pages against the Amazon Creators API:
// listing title, live buy-box price, seller and availability.
//
//   node scripts/verify-page-asins.mjs best-creatine-gummies premier-protein-shake-review ...
//
// Needs AMAZON_CREATORS_CLIENT_ID, AMAZON_CREATORS_CLIENT_SECRET, AMAZON_CREATORS_PARTNER_TAG.
// Prints JSON lines (one per card) so a reviewer can compare card name vs Amazon title.
import { ApiClient, TypedDefaultApi, GetItemsRequestContent } from 'amazon-creators-api';
import { readFileSync } from 'node:fs';

const slugs = process.argv.slice(2);
const client = new ApiClient();
client.credentialId = process.env.AMAZON_CREATORS_CLIENT_ID;
client.credentialSecret = process.env.AMAZON_CREATORS_CLIENT_SECRET;
client.version = process.env.AMAZON_CREATORS_VERSION || '3.1';
client.marketplace = process.env.AMAZON_CREATORS_MARKETPLACE || 'www.amazon.com';
const api = new TypedDefaultApi(client);

const cards = [];
for (const slug of slugs) {
  const src = readFileSync(`src/pages/${slug}.astro`, 'utf8');
  const re = /"id": "([^"]+)",\s*"name": "([^"]+)"[\s\S]*?"amazonUrl": "https:\/\/www\.amazon\.com\/dp\/([A-Z0-9]{10})/g;
  let m;
  while ((m = re.exec(src))) cards.push({ slug, id: m[1], name: m[2], asin: m[3] });
}
const asins = [...new Set(cards.map((c) => c.asin))];
const items = {};
for (let i = 0; i < asins.length; i += 10) {
  const req = new GetItemsRequestContent(process.env.AMAZON_CREATORS_PARTNER_TAG, asins.slice(i, i + 10));
  req.resources = ['itemInfo.title', 'offersV2.listings.price', 'offersV2.listings.availability', 'offersV2.listings.merchantInfo', 'offersV2.listings.isBuyBoxWinner'];
  try {
    const r = await api.getItems(client.marketplace, req);
    for (const it of r?.itemsResult?.items || []) items[it.asin] = it;
    for (const e of r?.errors || []) console.error('[api]', e.code, e.message);
  } catch (e) { console.error('[api] batch failed:', e?.message || e); }
  await new Promise((r) => setTimeout(r, 1100));
}
for (const c of cards) {
  const it = items[c.asin];
  const l = (it?.offersV2?.listings || []).find((x) => x.isBuyBoxWinner) || it?.offersV2?.listings?.[0];
  console.log(JSON.stringify({
    page: c.slug, id: c.id, card: c.name, asin: c.asin,
    amazonTitle: it?.itemInfo?.title?.displayValue ?? 'NOT FOUND',
    price: l?.price?.money?.displayAmount ?? l?.price?.displayAmount ?? null,
    perUnit: l?.price?.pricePerUnit?.displayAmount ?? null,
    seller: l?.merchantInfo?.name ?? null,
    availability: l?.availability?.message ?? l?.availability?.type ?? null,
  }));
}
