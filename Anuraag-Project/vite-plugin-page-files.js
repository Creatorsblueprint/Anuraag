import fs from 'fs';
import path from 'path';
import { PAGES } from './src/router/routes.js';
import { PAGE_CONTENT } from './src/Pages/pageContent.js';
import { CONSULTATIONS, CONSULTATION_FACTS, CONSULTATION_INTRO } from './src/Pages/consultations.js';

// Runs after "npm run build". Two jobs:
//
// 1. A real file for every page (dist/speaking/index.html, dist/about/...).
//    The site is plain files on GitHub Pages. Without these, opening
//    /speaking directly finds no file, so GitHub answers "404 not found"
//    and 404.html bounces the visitor to the home page and back. People
//    still see the page, but Google may skip it and link previews (WhatsApp,
//    LinkedIn) show the home page. Each file is a copy of index.html with
//    that page's title, description and address filled in.
//
// 2. sitemap.xml, the list of pages Google reads, made from the same list
//    of pages (src/router/routes.js), so a new page is never forgotten.
//
// The event page is left out of job 1: vite-plugin-event-page.js makes its
// file, with its own picture for link previews.

const SITE = 'https://dranuraagguglaani.com';

// One sentence per page, shown by Google and in link previews.
// (The home page keeps the description written in index.html.)
const DESCRIPTIONS = {
  about: 'The story, roles and recognition of Dr. Anuraag Guglaani, Group CEO and Chair of Wazir Holdings and The Family Business Doctor™.',
  speaking: 'Keynotes, panels and talks by Dr. Anuraag Guglaani on family business, governance and enterprise transformation.',
  'board-advisory': 'Board and advisory roles held by Dr. Anuraag Guglaani across business, governance and education.',
  academic: 'Dr. Anuraag Guglaani\'s academic work as Adjunct Professor of Strategy and Enterprise Governance.',
  book: 'You Will Not Fly: Grounded at Twenty, Airborne Ever Since. The book by Dr. Anuraag Guglaani.',
  insights: 'Articles and updates from Dr. Anuraag Guglaani on family business, leadership and governance.',
  'media-kit': 'Biography, honours and awards of Dr. Anuraag Guglaani for press and event organisers.',
  contact: 'Book a paid one-on-one video consultation with Dr. Anuraag Guglaani, family business advisor in Dubai, or send a speaking, board or media enquiry.'
};

// The Person schema already in index.html (copied into every page file).
// Each Service below names him as its provider by this id.
const PERSON_ID = `${SITE}/#person`;

// The address of an inner page, with the trailing slash ("/speaking/").
// GitHub Pages serves each page from its folder (dist/speaking/index.html)
// and redirects "/speaking" to "/speaking/", so the slash form is the one that
// opens directly (200). Canonical tags, og:url, the sitemap and the schema all
// use it (January 2027). Internal links keep the short form.
function pageUrl(address) {
  return address === '' ? `${SITE}/` : `${SITE}/${address}/`;
}

// Service schema (structured data for Google, January 2027) for the pages
// that offer a service. Every text comes from what the page itself shows
// (pageContent.js, consultations.js), so the schema never says something the
// visitor cannot read. Returns null for pages without a service.
function serviceSchemaFor(address) {
  const url = pageUrl(address);
  const content = PAGE_CONTENT[address] || {};
  const base = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    url,
    provider: { '@id': PERSON_ID }
  };

  if (address === 'contact') {
    return {
      ...base,
      name: 'One-on-one video consultation with Dr. Anuraag Guglaani',
      description: CONSULTATION_INTRO,
      availableChannel: { '@type': 'ServiceChannel', name: CONSULTATION_FACTS[0] }, // "Video call on Google Meet"
      offers: CONSULTATIONS.map((option) => ({
        '@type': 'Offer',
        name: `${option.minutes}-minute consultation`,
        description: option.text,
        price: option.price.replace(/[^0-9.]/g, ''), // "$139" -> "139"
        priceCurrency: 'USD',
        url: option.url
      }))
    };
  }

  if (address === 'board-advisory') {
    return {
      ...base,
      name: content.title, // "Board and advisory roles"
      description: content.text,
      serviceType: ['Board member', 'Chairperson', 'Board advisor', 'Directorship mentoring'],
      areaServed: ['Middle East', 'Africa', 'Asia', 'North America']
    };
  }

  if (address === 'speaking') {
    // The "Topics" cards on the Speaking page.
    const topics = (content.sections || []).find((section) => section.heading === 'Topics');
    return {
      ...base,
      name: content.title, // "Keynotes, panels and juries"
      description: content.text,
      serviceType: 'Keynote speaking',
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: topics ? topics.heading : 'Topics', // the section heading on the page
        itemListElement: (topics ? topics.items : []).map((topic) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: topic.title, description: topic.text }
        }))
      }
    };
  }

  return null;
}

// The plain-HTML copy inside <div id="root"> (for visitors and crawlers that
// do not run JavaScript; React replaces it on load) is the home page's text
// in index.html. Each inner page gets its own <main> here instead, so a
// no-JavaScript fetch of /speaking shows the Speaking page, not the home page.
//   - pages with text in pageContent.js: their label, heading and text;
//   - Contact: its booking heading, intro and the two options;
//   - About and Book: the matching sections of the home copy (ids below).
const SECTIONS_FROM_HOME_COPY = {
  about: ['story', 'expertise', 'roles', 'recognition'],
  book: ['book']
};

const SHELL_STYLE = 'max-width:1320px;margin:0 auto;padding:60px 20px;';

function staticMainFor(address, html) {
  if (SECTIONS_FROM_HOME_COPY[address]) {
    const sections = SECTIONS_FROM_HOME_COPY[address]
      .map((id) => (html.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`)) || [''])[0])
      .filter(Boolean)
      // The first section's heading becomes the page's h1.
      .map((section, i) => (i === 0 ? section.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/, '<h1$1>$2</h1>') : section));
    return sections.length ? `<main>\n      ${sections.join('\n\n      ')}\n    </main>` : null;
  }

  if (address === 'contact') {
    const options = CONSULTATIONS.map(
      (option) => `<li><a href="${option.url}">${option.minutes} minutes · ${escapeHtml(option.price)}</a>: ${escapeHtml(option.text)}</li>`
    ).join('\n          ');
    return `<main>
      <section id="book-a-consultation" style="${SHELL_STYLE}">
        <p>CONTACT · CONSULTATIONS</p>
        <h1>Book a consultation with me</h1>
        <p>${escapeHtml(CONSULTATION_INTRO)}</p>
        <ul>
          ${options}
        </ul>
        <p>${escapeHtml(CONSULTATION_FACTS.join(' · '))}</p>
      </section>
    </main>`;
  }

  const content = PAGE_CONTENT[address];
  if (content && content.title) {
    return `<main>
      <section style="${SHELL_STYLE}">
        <p>${escapeHtml((content.eyebrow || '').toUpperCase())}</p>
        <h1>${escapeHtml(content.title)}</h1>
        <p>${escapeHtml(content.text || '')}</p>
      </section>
    </main>`;
  }

  return null; // keep the home copy
}

// A <script> tag holding one schema. "<" is written as \u003c so no text
// inside can end the script early.
function schemaScriptTag(schema) {
  const json = JSON.stringify(schema, null, 2).replace(/</g, '\\u003c');
  return `  <script type="application/ld+json">\n${json}\n  </script>\n`;
}

// Makes text safe to place inside an HTML attribute or tag ("&" -> "&amp;").
function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Replaces one tag in the page's <head>, e.g. the <meta property="og:url" ... />.
// "pattern" finds the old tag; "tag" is the new one.
function replaceTag(html, pattern, tag) {
  return html.replace(pattern, tag);
}

export default function pageFilesPlugin() {
  return {
    name: 'page-files-and-sitemap',
    closeBundle() {
      const distIndex = path.resolve('dist/index.html');
      if (!fs.existsSync(distIndex)) return;
      const html = fs.readFileSync(distIndex, 'utf8');

      // Job 1: one file per page (not the home page, not the event page).
      const made = [];
      for (const [address, { page, title }] of Object.entries(PAGES)) {
        if (address === '' || page === 'event') continue;

        const url = pageUrl(address);
        const safeTitle = escapeHtml(title);
        const description = escapeHtml(DESCRIPTIONS[address] || '');

        let pageHtml = html;
        pageHtml = replaceTag(pageHtml, /<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
        pageHtml = replaceTag(pageHtml, /<link\s+rel="canonical"[\s\S]*?\/>/, `<link rel="canonical" href="${url}" />`);
        pageHtml = replaceTag(pageHtml, /<meta\s+property="og:url"[\s\S]*?\/>/, `<meta property="og:url" content="${url}" />`);
        pageHtml = replaceTag(pageHtml, /<meta\s+property="og:title"[\s\S]*?\/>/, `<meta property="og:title" content="${safeTitle}" />`);
        pageHtml = replaceTag(pageHtml, /<meta\s+name="twitter:url"[\s\S]*?\/>/, `<meta name="twitter:url" content="${url}" />`);
        pageHtml = replaceTag(pageHtml, /<meta\s+name="twitter:title"[\s\S]*?\/>/, `<meta name="twitter:title" content="${safeTitle}" />`);
        if (description) {
          pageHtml = replaceTag(pageHtml, /<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${description}" />`);
          pageHtml = replaceTag(pageHtml, /<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${description}" />`);
          pageHtml = replaceTag(pageHtml, /<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${description}" />`);
        }

        // This page's own text in the no-JavaScript copy (see staticMainFor).
        const staticMain = staticMainFor(address, html);
        if (staticMain) {
          pageHtml = pageHtml.replace(/<main>[\s\S]*?<\/main>/, () => staticMain);
        }

        // Service schema for pages that offer one, placed just before </head>.
        const service = serviceSchemaFor(address);
        if (service) {
          pageHtml = pageHtml.replace('</head>', `${schemaScriptTag(service)}</head>`);
        }

        const dir = path.resolve('dist', address);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), pageHtml, 'utf8');
        made.push(address);
      }
      console.log(`✓ Generated page files: ${made.join(', ')}`);

      // Job 2: sitemap.xml with every page, dated today.
      const today = new Date().toISOString().slice(0, 10);
      const urls = Object.keys(PAGES).map((address) => {
        const loc = pageUrl(address);
        return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`;
      });
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
      fs.writeFileSync(path.resolve('dist/sitemap.xml'), sitemap, 'utf8');
      console.log(`✓ Generated sitemap.xml with ${urls.length} pages`);
    }
  };
}
