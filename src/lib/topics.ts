// Topic map helpers. data/topics.json puts every content page in exactly one
// topic; this module answers "which topic is this page in, and what are its
// siblings?" for the layout, the article header and the topic hub pages.
//
// Link labels and blurbs are read from each page's own source (its H1 slot and
// `description`), so they never drift from what the page says.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import TOPICS_JSON from '../../data/topics.json';

export type PageType = 'best' | 'cost' | 'how-to' | 'question' | 'review' | 'vs' | 'other';

export interface TopicPage {
  url: string;
  type: PageType;
}

export interface Topic {
  slug: string;
  name: string;
  keyword: string;
  hub: string;
  main: string;
  mainAnchor: string;
  intro: string;
  related: string[];
  pages: TopicPage[];
}

export const TOPICS = TOPICS_JSON.topics as Topic[];

/** Display order and headings for page types. */
export const TYPE_ORDER: PageType[] = ['best', 'cost', 'how-to', 'question', 'review', 'vs', 'other'];
export const TYPE_LABEL: Record<PageType, string> = {
  best: "Buyer's Guides",
  cost: 'Cost Guides',
  'how-to': 'How-Tos',
  question: 'Questions Answered',
  review: 'Reviews',
  vs: 'Comparisons',
  other: 'More Guides',
};

const byUrl = new Map<string, Topic>();
const byHub = new Map<string, Topic>();
const bySlug = new Map<string, Topic>();
for (const t of TOPICS) {
  bySlug.set(t.slug, t);
  byHub.set(t.hub, t);
  for (const p of t.pages) byUrl.set(p.url, t);
}

const norm = (pathname: string) => {
  const p = pathname.replace(/index\.html$/, '');
  return p.endsWith('/') ? p : `${p}/`;
};

export const topicForPage = (pathname: string) => byUrl.get(norm(pathname));
export const topicForHub = (pathname: string) => byHub.get(norm(pathname));
export const topicBySlug = (slug: string) => bySlug.get(slug);

export interface PageMeta {
  url: string;
  title: string;
  label: string;
  description: string;
}

const metaCache = new Map<string, PageMeta>();
const clean = (s: string) =>
  s
    .replace(/<[^>]*>/g, '')
    .replace(/\{[^}]*\}/g, '')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** Title, short label (the page's H1) and description, read from the page source. */
export function pageMeta(url: string): PageMeta {
  const hit = metaCache.get(url);
  if (hit) return hit;
  const slug = url.replace(/^\/|\/$/g, '');
  const file = join(process.cwd(), 'src', 'pages', `${slug || 'index'}.astro`);
  let title = slug;
  let label = '';
  let description = '';
  if (existsSync(file)) {
    const src = readFileSync(file, 'utf8');
    title = /const title =\s*\n?\s*"([^"]*)"/.exec(src)?.[1] ?? slug;
    description = /const description =\s*\n?\s*"([^"]*)"/.exec(src)?.[1] ?? '';
    label = clean(/<Fragment slot="title">([\s\S]*?)<\/Fragment>/.exec(src)?.[1] ?? '');
  }
  const meta = { url, title: clean(title), label: label || clean(title), description: clean(description) };
  metaCache.set(url, meta);
  return meta;
}

/** A topic's pages grouped by type, in display order. Main page first in its group. */
export function groupedPages(topic: Topic, exclude?: string) {
  return TYPE_ORDER.map((type) => ({
    type,
    label: TYPE_LABEL[type],
    pages: topic.pages
      .filter((p) => p.type === type && p.url !== exclude)
      .sort((a, b) => (a.url === topic.main ? -1 : b.url === topic.main ? 1 : 0))
      .map((p) => pageMeta(p.url)),
  })).filter((g) => g.pages.length > 0);
}

/**
 * 4–8 guides from neighbouring topics: each neighbour's main page, then its next
 * buyer's guide, skipping the current page.
 */
export function relatedGuides(topic: Topic, current: string, max = 6): PageMeta[] {
  const picks: string[] = [];
  const neighbours = topic.related.map((s) => bySlug.get(s)).filter((t): t is Topic => Boolean(t));
  for (const t of neighbours) picks.push(t.main);
  for (const t of neighbours) {
    const next = t.pages.find((p) => p.type === 'best' && p.url !== t.main && !picks.includes(p.url));
    if (next) picks.push(next.url);
  }
  return picks
    .filter((u) => u !== current)
    .slice(0, max)
    .map(pageMeta);
}

/** Breadcrumb trail for a page in a topic: Home > hub > page. */
export function breadcrumbsFor(pathname: string) {
  const topic = topicForPage(pathname);
  if (!topic) return null;
  const url = norm(pathname);
  return [
    { name: 'Home', url: '/' },
    { name: topic.name, url: topic.hub },
    { name: pageMeta(url).label, url },
  ];
}
