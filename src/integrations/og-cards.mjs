// A unique Open Graph image (title card) for every built page.
//
// After `astro build`, each HTML page gets a 1200x630 PNG at /og/<path>.png:
//
//   /                           -> /og/index.png
//   /best-whey-protein-powder/  -> /og/best-whey-protein-powder.png
//   /protein-powder/naked-whey/ -> /og/protein-powder/naked-whey.png
//
// src/components/SEO.astro points og:image and twitter:image at the same path,
// so a page never needs to pass its own image. The card shows the page's topic
// (from data/topics.json) and its title, read from the rendered HTML, so it
// always matches what the page says.
//
// Text is drawn by sharp's own text renderer with the bundled Inter files in
// src/assets/fonts (SIL Open Font License), so it does not depend on fonts
// being installed on the build machine. No new dependencies: sharp ships with Astro.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { SITE_NAME } from '../../site.config.mjs';

const FONT_BLACK = fileURLToPath(new URL('../assets/fonts/Inter-Black.otf', import.meta.url));
const FONT_SEMI = fileURLToPath(new URL('../assets/fonts/Inter-SemiBold.otf', import.meta.url));
const TOPICS = fileURLToPath(new URL('../../data/topics.json', import.meta.url));

const W = 1200;
const H = 630;
const PAD = 80;
const SKIP = new Set(['/404/']);

/** Path of a page's card, relative to the site root. Shared with SEO.astro. */
export function ogPathFor(pathname) {
  const clean = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '');
  return `/og${clean || '/index'}.png`;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (name === 'index.html') out.push(full);
  }
  return out;
}

function topicNames() {
  const map = new Map();
  if (!existsSync(TOPICS)) return map;
  const data = JSON.parse(readFileSync(TOPICS, 'utf8'));
  for (const t of data.topics ?? []) {
    map.set(t.hub, t.name);
    for (const p of t.pages) map.set(p.url, t.name);
  }
  return map;
}

async function textImage(markup, font, fontfile, width) {
  const { data, info } = await sharp({
    text: { text: markup, font, fontfile, width, rgba: true, spacing: 8 },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { data, height: info.height };
}

async function renderCard(title, kicker, file) {
  // Shrink long titles so they fit in the space above the footer.
  let size = 68;
  let titleImg;
  for (;;) {
    titleImg = await textImage(
      `<span foreground="#111827">${esc(title)}</span>`,
      `Inter Black ${size}`,
      FONT_BLACK,
      W - PAD * 2,
    );
    if (titleImg.height <= 330 || size <= 44) break;
    size -= 6;
  }
  const kickerImg = await textImage(
    `<span foreground="#C93500" letter_spacing="2048">${esc(kicker.toUpperCase())}</span>`,
    'Inter SemiBold 26',
    FONT_SEMI,
    W - PAD * 2,
  );
  const brandImg = await textImage(
    `<span foreground="#1E90FF">BEST PROTEIN</span> <span foreground="#333333">POWDER</span>`,
    'Inter Black 30',
    FONT_BLACK,
    W - PAD * 2,
  );
  const domainImg = await textImage(
    '<span foreground="#6B7280">best-proteinpowder.com</span>',
    'Inter SemiBold 24',
    FONT_SEMI,
    W - PAD * 2,
  );

  const titleTop = Math.round(150 + (330 - titleImg.height) / 2);
  const bar = Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">` +
      `<rect width="${W}" height="${H}" fill="#F6F7F9"/>` +
      `<rect x="0" y="0" width="16" height="${H}" fill="#FF4500"/>` +
      `<rect x="${PAD}" y="${H - 110}" width="${W - PAD * 2}" height="2" fill="#E5E7EB"/>` +
      `</svg>`,
  );
  mkdirSync(dirname(file), { recursive: true });
  await sharp(bar)
    .composite([
      { input: kickerImg.data, left: PAD, top: 90 },
      { input: titleImg.data, left: PAD, top: titleTop },
      { input: brandImg.data, left: PAD, top: H - 82 },
      { input: domainImg.data, left: W - PAD - 290, top: H - 76 },
    ])
    .png({ compressionLevel: 9, palette: true })
    .toFile(file);
}

export default function ogCards() {
  return {
    name: 'og-cards',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const topics = topicNames();
        const pages = walk(root);
        const jobs = [];
        for (const html of pages) {
          const pathname = '/' + relative(root, dirname(html)).split(sep).join('/');
          const url = pathname === '/' ? '/' : `${pathname}/`;
          if (SKIP.has(url) || url.startsWith('/og/')) continue;
          const src = readFileSync(html, 'utf8');
          const og = /<meta property="og:title" content="([^"]*)"/.exec(src)?.[1];
          const raw = decode(og ?? /<title>([^<]*)<\/title>/.exec(src)?.[1] ?? SITE_NAME);
          const title = raw.replace(new RegExp(`\\s*\\|\\s*${SITE_NAME}$`), '').trim() || SITE_NAME;
          const section = /<meta property="article:section" content="([^"]*)"/.exec(src)?.[1];
          const kicker = topics.get(url) ?? (section ? decode(section) : 'Independent protein powder reviews');
          jobs.push({ title, kicker, file: join(root, ogPathFor(url).slice(1)) });
        }
        // A few at a time: sharp is already multi-threaded per image.
        const CONCURRENCY = 6;
        for (let i = 0; i < jobs.length; i += CONCURRENCY) {
          await Promise.all(jobs.slice(i, i + CONCURRENCY).map((j) => renderCard(j.title, j.kicker, j.file)));
        }
        logger.info(`Wrote ${jobs.length} Open Graph title cards to /og/`);
      },
    },
  };
}
