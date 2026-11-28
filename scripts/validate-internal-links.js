#!/usr/bin/env node
// Fails the build on internal links that would 404 or that skip the site's
// canonical trailing slash. Both cost crawl budget and make Bing/Google report
// pages that are "missing from your sitemaps" (the sitemap only lists the
// canonical trailing-slash form of pages that actually exist).
import { SITE_URL } from '../site.config.mjs';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { generatedRoutes } from '../src/lib/db.mjs';

const SRC_DIR = join(import.meta.dirname, '..', 'src');
const PAGES_DIR = join(SRC_DIR, 'pages');
const SITE = SITE_URL;

function walk(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

// Static routes: src/pages/foo.astro -> foo, src/pages/foo/index.astro -> foo.
// Dynamic routes ([slug].astro) come from the label database, which generates them.
const pages = new Set(
  walk(PAGES_DIR)
    .filter((f) => f.endsWith('.astro') && !/\[/.test(f))
    .map((f) => relative(PAGES_DIR, f).replace(/\.astro$/, '').replace(/(^|\/)index$/, '').split('\\').join('/'))
    .filter(Boolean)
);
for (const { path } of generatedRoutes()) pages.add(path.replace(/^\/|\/$/g, ''));
// Topic hubs come from data/topics.json via src/pages/[hub].astro.
for (const t of JSON.parse(readFileSync(join(import.meta.dirname, '..', 'data', 'topics.json'), 'utf8')).topics) {
  pages.add(t.hub.replace(/^\/|\/$/g, ''));
}

const problems = [];

for (const file of walk(SRC_DIR)) {
  if (!/\.(astro|tsx|ts)$/.test(file)) continue;
  const source = readFileSync(file, 'utf-8');
  const rel = file.slice(SRC_DIR.length - 3);

  const refs = [
    // href="/some-page/" — the site's own routes, ignoring assets and anchors
    ...[...source.matchAll(/href="\/([^"]*)"/g)].map((m) => ({ raw: `/${m[1]}`, target: m[1] })),
    // Absolute URLs in canonical tags, JSON-LD breadcrumbs and Open Graph tags
    ...[...source.matchAll(new RegExp(`${SITE}/([^"'\\s]*)`, 'g'))].map((m) => ({
      raw: `${SITE}/${m[1]}`,
      target: m[1],
    })),
    // Route strings in data objects that later become an href, e.g. best-of.astro's
    // `{ title: '…', url: '/best-protein-powder/' }` guide cards
    ...[...source.matchAll(/\b(?:url|link|href): *['"](\/[^'"]*)['"]/g)].map((m) => ({
      raw: m[1],
      target: m[1].slice(1),
    })),
  ];

  for (const { raw, target } of refs) {
    const [path] = target.split(/[#?]/);
    if (path === '' || path.includes('.')) continue; // home page, assets, sitemap
    const slug = path.replace(/\/$/, '');
    if (!pages.has(slug)) {
      problems.push(`${rel}: ${raw} — no page src/pages/${slug}.astro`);
    } else if (!path.endsWith('/')) {
      problems.push(`${rel}: ${raw} — missing canonical trailing slash`);
    }
  }
}

if (problems.length > 0) {
  console.error('Internal link validation failed:\n');
  for (const problem of problems) console.error(`  ${problem}`);
  console.error(`\n${problems.length} bad internal link(s).`);
  process.exit(1);
}

console.log('All internal links resolve to a real page and use a trailing slash.');
