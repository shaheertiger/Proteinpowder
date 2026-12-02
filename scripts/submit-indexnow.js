#!/usr/bin/env node
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_HOST, INDEXNOW_KEY } from '../site.config.mjs';

const HOST = SITE_HOST;
const SITE = `https://${HOST}`;
const KEY = process.env.INDEXNOW_KEY || INDEXNOW_KEY;
const KEY_LOCATION = `${SITE}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/IndexNow';
const DIST = join(process.cwd(), 'dist');

// Set by the `postbuild` hook so this runs unattended after every `npm run build`.
// In that mode we only submit on real Vercel production deploys (never local/CI builds
// or preview deploys), and we never fail the build.
// The flag is how postbuild passes this, because `VAR=1 node ...` is not valid on
// Windows shells; the env var is still honoured for anything already using it.
const AUTO = process.argv.includes('--auto') || process.env.INDEXNOW_AUTO === '1';
const IS_VERCEL_PRODUCTION = process.env.VERCEL === '1' && process.env.VERCEL_ENV === 'production';

// Which URLs to send. IndexNow is for telling engines what CHANGED, so by default
// only new URLs and URLs whose sitemap <lastmod> moved are sent:
//   (default)          diff the built sitemap against the one still live. During a
//                      Vercel build the previous deployment is still serving, so the
//                      live sitemap is exactly "what Bing was last told".
//   --urls a,b         send just these URLs (paths or full URLs). For the daily loop.
//   --all              send every URL in the built sitemap (one-off catch-up only).
//   --dry-run          print what would be sent, send nothing.
// If the live sitemap can't be read, fall back to URLs whose lastmod is within the
// last 2 days, never to the whole site.
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? null : process.argv[i + 1] ?? '';
};
const ALL = process.argv.includes('--all');
const DRY = process.argv.includes('--dry-run');
const ONLY = arg('--urls');

if (AUTO && !IS_VERCEL_PRODUCTION) {
  console.log(`[indexnow] Skipping auto-submit (VERCEL=${process.env.VERCEL}, VERCEL_ENV=${process.env.VERCEL_ENV})`);
  process.exit(0);
}

function collectEntries(xml, map) {
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>([^<]+)<\/loc>/.exec(m[1])?.[1]?.trim();
    const lastmod = /<lastmod>([^<]+)<\/lastmod>/.exec(m[1])?.[1]?.trim() ?? '';
    if (loc && loc.startsWith(SITE) && !loc.endsWith('.xml')) map.set(loc, lastmod);
  }
}

async function builtEntries() {
  const map = new Map();
  if (!existsSync(DIST)) return map;
  const files = (await readdir(DIST)).filter((f) => f.startsWith('sitemap-') && f.endsWith('.xml') && f !== 'sitemap-index.xml');
  for (const file of files) collectEntries(await readFile(join(DIST, file), 'utf8'), map);
  return map;
}

async function fetchXml(url) {
  const res = await fetch(url, { headers: { 'Cache-Control': 'no-cache' } });
  if (!res.ok) throw new Error(`GET ${url} returned ${res.status}`);
  return res.text();
}

async function liveEntries() {
  const index = await fetchXml(`${SITE}/sitemap-index.xml`);
  const sitemaps = [...index.matchAll(/<loc>([^<]+\.xml)<\/loc>/g)].map((m) => m[1].trim());
  const map = new Map();
  for (const sitemap of sitemaps) collectEntries(await fetchXml(sitemap), map);
  return map;
}

const day = (s) => (s ? s.slice(0, 10) : '');

async function changedUrls(built) {
  try {
    const live = await liveEntries();
    if (live.size === 0) throw new Error('live sitemap is empty');
    const out = [];
    for (const [url, lastmod] of built) {
      if (!live.has(url) || day(live.get(url)) !== day(lastmod)) out.push(url);
    }
    console.log(`[indexnow] Compared ${built.size} built URLs with ${live.size} live URLs: ${out.length} new or changed.`);
    return out;
  } catch (err) {
    const cutoff = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
    const out = [...built].filter(([, lastmod]) => day(lastmod) >= cutoff).map(([url]) => url);
    console.log(`[indexnow] Live sitemap unavailable (${err.message}); sending ${out.length} URLs with lastmod since ${cutoff}.`);
    return out;
  }
}

async function submit(urlList) {
  const body = JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  });
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body,
  });
  return { status: res.status, text: await res.text().catch(() => '') };
}

try {
  const built = await builtEntries();
  let urls;
  if (ONLY !== null) {
    urls = ONLY.split(',').map((u) => u.trim()).filter(Boolean).map((u) => (u.startsWith('http') ? u : `${SITE}${u.startsWith('/') ? '' : '/'}${u}`));
  } else {
    if (built.size === 0) throw new Error('No URLs found. Run `astro build` first.');
    urls = ALL ? [...built.keys()] : await changedUrls(built);
  }
  if (urls.length === 0) {
    console.log('[indexnow] Nothing new or changed; nothing sent.');
    process.exit(0);
  }
  // IndexNow accepts up to 10,000 URLs per request.
  urls = urls.slice(0, 10000);
  console.log(`[indexnow] ${DRY ? 'Would submit' : 'Submitting'} ${urls.length} URL(s) to ${ENDPOINT}`);
  for (const u of urls.slice(0, 50)) console.log(`  ${u}`);
  if (urls.length > 50) console.log(`  ...and ${urls.length - 50} more`);
  if (DRY) process.exit(0);
  const { status, text } = await submit(urls);
  console.log(`[indexnow] Response ${status}${text ? `: ${text}` : ''}`);
  if (status >= 400) throw new Error(`IndexNow returned ${status}`);
} catch (err) {
  console.error(`[indexnow] ${err.message}`);
  // Never fail the deploy over an IndexNow hiccup; manual runs should still report failure.
  process.exit(AUTO ? 0 : 1);
}
