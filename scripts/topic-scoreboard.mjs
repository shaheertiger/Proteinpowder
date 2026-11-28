#!/usr/bin/env node
// Topic scoreboard: how each topic in data/topics.json is doing on Bing (and the
// engines that use Bing's index), and which page types it is still missing.
//
//   npm run topics:score                    # write docs/topic-scoreboard.md
//   npm run topics:score -- --check           # also fail if a live page is in no topic, or in two
//
// Reads:
//   data/topics.json                               the topic map
//   content/analytics/bing/<latest>/pages.json     Bing Webmaster page stats (npm run bing)
//   data/vercel-search-<latest>.json               Vercel visitors from bing.com, duckduckgo.com,
//                                                  search.yahoo.com, ecosia.org, search.brave.com
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const topics = JSON.parse(readFileSync(join(ROOT, 'data/topics.json'), 'utf8'));
const CHECK = process.argv.includes('--check');

// Types every topic should have. Reviews are optional by design (no new
// brand-only reviews without 20+ Bing impressions for the brand query).
const WANTED = ['best', 'cost', 'how-to', 'question', 'vs'];
const TARGET_PAGES = 15;

const latestDir = (dir) => {
  if (!existsSync(dir)) return null;
  const d = readdirSync(dir).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)).sort().at(-1);
  return d ? join(dir, d) : null;
};
const toDate = (s) => {
  const m = /\/Date\((-?\d+)/.exec(s || '');
  return m ? new Date(Number(m[1])).toISOString().slice(0, 10) : null;
};
const pathOf = (u) => {
  try {
    const p = new URL(u).pathname;
    return p.endsWith('/') ? p : `${p}/`;
  } catch {
    return u.endsWith('/') ? u : `${u}/`;
  }
};

// Bing page stats.
const bingDir = latestDir(join(ROOT, 'content/analytics/bing'));
const bing = new Map();
let bingRange = 'no Bing export found';
if (bingDir && existsSync(join(bingDir, 'pages.json'))) {
  const rows = JSON.parse(readFileSync(join(bingDir, 'pages.json'), 'utf8'));
  const dates = rows.map((r) => toDate(r.Date)).filter(Boolean).sort();
  bingRange = `Bing Webmaster page stats, ${rows.length} rows, weeks starting ${dates[0]} to ${dates.at(-1)} (${bingDir.replace(ROOT + '/', '')}/pages.json)`;
  for (const r of rows) {
    const p = pathOf(r.Query);
    const x = bing.get(p) ?? { imp: 0, clicks: 0, posw: 0 };
    x.imp += r.Impressions;
    x.clicks += r.Clicks;
    if (r.AvgImpressionPosition > 0) x.posw += r.AvgImpressionPosition * r.Impressions;
    bing.set(p, x);
  }
}

// Vercel search visitors.
const vercelFile = existsSync(join(ROOT, 'data'))
  ? readdirSync(join(ROOT, 'data')).filter((f) => /^vercel-search-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().at(-1)
  : null;
const visitors = new Map();
let vercelRange = 'no Vercel export found';
if (vercelFile) {
  const v = JSON.parse(readFileSync(join(ROOT, 'data', vercelFile), 'utf8'));
  vercelRange = `Vercel search visitors ${v.range} (data/${vercelFile})`;
  for (const [path, , n] of v.rows) {
    const p = path.endsWith('/') ? path : `${path}/`;
    visitors.set(p, (visitors.get(p) ?? 0) + n);
  }
}

// Integrity: every page in exactly one topic.
const seen = new Map();
const problems = [];
for (const t of topics.topics) {
  for (const p of t.pages) {
    if (seen.has(p.url)) problems.push(`${p.url} is in both ${seen.get(p.url)} and ${t.slug}`);
    seen.set(p.url, t.slug);
    if (!topics.types.includes(p.type)) problems.push(`${p.url} has unknown type "${p.type}"`);
  }
  if (!t.pages.some((p) => p.url === t.main)) problems.push(`${t.slug}: main page ${t.main} is not in the topic`);
}
const pagesDir = join(ROOT, 'src/pages');
const live = readdirSync(pagesDir)
  .filter((f) => /^[a-z0-9-]+\.astro$/.test(f))
  .map((f) => `/${f.replace(/\.astro$/, '')}/`)
  .filter((u) => u !== '/index/' && u !== '/404/');
const site = new Set(topics.site.pages);
for (const u of live) if (!seen.has(u) && !site.has(u)) problems.push(`${u} is in no topic`);
for (const u of seen.keys()) if (!live.includes(u)) problems.push(`${u} is in a topic but has no page`);

// Per-topic rows.
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const rows = topics.topics.map((t) => {
  const counts = {};
  let imp = 0;
  let clicks = 0;
  let posw = 0;
  let vis = 0;
  for (const p of t.pages) {
    counts[p.type] = (counts[p.type] ?? 0) + 1;
    const b = bing.get(p.url);
    if (b) {
      imp += b.imp;
      clicks += b.clicks;
      posw += b.posw;
    }
    vis += visitors.get(p.url) ?? 0;
  }
  const missing = WANTED.filter((w) => !counts[w]);
  return {
    t,
    n: t.pages.length,
    counts,
    missing,
    imp,
    clicks,
    pos: imp ? posw / imp : null,
    vis,
    perPage: imp / t.pages.length,
  };
});

const typeList = (counts) =>
  topics.types.filter((k) => counts[k]).map((k) => `${k} ${counts[k]}`).join(', ');

const lines = [];
lines.push('# Topic scoreboard');
lines.push('');
lines.push(`Generated by \`npm run topics\` from \`data/topics.json\`. Do not edit by hand.`);
lines.push('');
lines.push(`- Bing: ${bingRange}.`);
lines.push(`- Search visitors: ${vercelRange}.`);
lines.push(`- Missing = which of ${WANTED.join(', ')} the topic has no page for yet. A topic is "full" at ${TARGET_PAGES}+ pages.`);
lines.push('');
lines.push('## Summary');
lines.push('');
lines.push('| Topic | Pages | Types present | Types missing | Bing impr. | Clicks | Avg pos. | Impr./page | Search visitors |');
lines.push('|---|---|---|---|---|---|---|---|---|');
for (const r of rows) {
  lines.push(
    `| [${r.t.name}](${r.t.hub}) | ${r.n}${r.n < TARGET_PAGES ? ' (thin)' : ''} | ${typeList(r.counts)} | ${r.missing.join(', ') || 'none'} | ${r.imp} | ${r.clicks} | ${r.pos ? r.pos.toFixed(1) : '-'} | ${fmt(Math.round(r.perPage * 10) / 10)} | ${r.vis} |`,
  );
}
const totImp = rows.reduce((s, r) => s + r.imp, 0);
const totClicks = rows.reduce((s, r) => s + r.clicks, 0);
const totPages = rows.reduce((s, r) => s + r.n, 0);
lines.push(`| **All topics** | ${totPages} | | | ${totImp} | ${totClicks} | | ${(totImp / totPages).toFixed(1)} | ${rows.reduce((s, r) => s + r.vis, 0)} |`);
lines.push('');

// Fill order: thin topics ranked by Bing impressions per page (best-earning but thinnest first).
lines.push('## What to fill next');
lines.push('');
lines.push('Thin topics (under 15 pages), best-earning per page first. Fill the top one with its next missing type.');
lines.push('');
const thin = rows.filter((r) => r.n < TARGET_PAGES).sort((a, b) => b.perPage - a.perPage);
thin.forEach((r, i) =>
  lines.push(`${i + 1}. **${r.t.name}**: ${r.n} pages, ${fmt(Math.round(r.perPage * 10) / 10)} impressions/page; missing ${r.missing.join(', ') || 'no core type'}.`),
);
lines.push('');

lines.push('## Pages by topic');
lines.push('');
for (const r of rows) {
  lines.push(`### ${r.t.name}`);
  lines.push('');
  lines.push(`Hub: [${r.t.hub}](${r.t.hub}) · main page: [${r.t.main}](${r.t.main}) · ${r.n} pages`);
  lines.push('');
  lines.push('| Page | Type | Bing impr. | Clicks | Avg pos. | Search visitors |');
  lines.push('|---|---|---|---|---|---|');
  const pages = [...r.t.pages].sort((a, b) => (bing.get(b.url)?.imp ?? 0) - (bing.get(a.url)?.imp ?? 0));
  for (const p of pages) {
    const b = bing.get(p.url);
    lines.push(
      `| ${p.url}${p.url === r.t.main ? ' (main)' : ''} | ${p.type} | ${b?.imp ?? 0} | ${b?.clicks ?? 0} | ${b?.imp ? (b.posw / b.imp).toFixed(1) : '-'} | ${visitors.get(p.url) ?? 0} |`,
    );
  }
  lines.push('');
}

mkdirSync(join(ROOT, 'docs'), { recursive: true });
writeFileSync(join(ROOT, 'docs/topic-scoreboard.md'), lines.join('\n'));
console.log(`[topics] Wrote docs/topic-scoreboard.md (${rows.length} topics, ${totPages} pages).`);
if (problems.length) {
  console.log(`[topics] ${problems.length} problem(s):`);
  for (const p of problems) console.log(`  ${p}`);
  if (CHECK) process.exit(1);
} else {
  console.log('[topics] Every live page is in exactly one topic.');
}
