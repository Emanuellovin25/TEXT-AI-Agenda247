// The content pages (SEO): one file per page in content/, one shared shell here.
//   node scripts/build-pages.cjs
// For every content/<slug>.cjs it writes <slug>.html at the root (served at /<slug>, cleanUrls), then:
//   - sitemap.xml: the pages between <!-- guides:start --> and <!-- guides:end -->
//   - index.html:  the footer's "Guías" row between the same two markers
//   - every page:  "Sigue leyendo" with the other pages
// The WhatsApp number, its opening message and the email come from site-config.js, as on the rest of the site.
// In a page's body: {{arrow}} is the button arrow, {{wa}} the WhatsApp icon, {{wahref}} the WhatsApp link with its opening message,
// {{email}} the contact email, {{wanumber}} the WhatsApp number as it is read (+34 663 291 101), and {{cards:slug,slug}} the cards
// of those guides (the hub /guias, which must show every listed guide).
// A page with listed: false (the hub, the questions, contact) stays out of the footer's "Guías" row and of "Sigue leyendo",
// but goes in the sitemap; it may also set faqBand: false, related: false, meta: false, schemaType and ogType.
// content/ and scripts/ stay off the site (.vercelignore): only the .html this writes is published.
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const SITE = "https://agendadental247.com";
const CONTENT = path.join(ROOT, "content");

// ---------- site-config.js: one source for the number, the message and the email
const cfgSrc = fs.readFileSync(path.join(ROOT, "site-config.js"), "utf8");
const cfg = (key) => (new RegExp(`${key}:\\s*"([^"]*)"`).exec(cfgSrc) || [])[1] || "";
const WA_NUM = cfg("whatsapp").replace(/\D/g, "");
const WA_TEXT = cfg("whatsappText");
const EMAIL = cfg("email");
const waHref = (text) => `https://wa.me/${WA_NUM}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
const WA_WANT = "Hola, quiero a Sofía contestando el WhatsApp de mi clínica.";
const WA_SHOWN = WA_NUM.replace(/^34(\d{3})(\d{3})(\d{3})$/, "+34 $1 $2 $3");
// the menu at the top of every page, the same one as on the home page
const MENU = [["/#como", "Cómo funciona"], ["/#precios", "Precios"], ["/guias", "Guías"], ["/preguntas-frecuentes", "Preguntas"], ["/sobre-nosotros", "Nosotros"], ["/contacto", "Contacto"]];

// ---------- helpers
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const text = (html) => String(html).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
const ld = (obj) => JSON.stringify(obj, null, 2).replace(/<\//g, "<\\/");
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const longDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} de ${MONTHS[m - 1]} de ${y}`; };
const ARROW = '<svg class="g-arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 6h8.5M6.5 2.5 10 6l-3.5 3.5"/></svg>';
const TICKS = '<svg class="g-ticks" viewBox="0 0 16 11" fill="currentColor" role="img" aria-label="Leído"><path d="M11.07.65 4.5 7.6 1.65 4.7.5 5.85l4 4.05 7.72-8.1zM14.85.65 8.3 7.6l-.75-.76-1.15 1.17 1.9 1.94 7.72-8.13z"/></svg>';
const WA_ICON = (s) => `<img src="/assets/icons/whatsapp.svg" alt="" width="${s}" height="${s}">`;

// ---------- the pages
const pages = fs.readdirSync(CONTENT).filter((f) => f.endsWith(".cjs")).map((f) => {
  const p = require(path.join(CONTENT, f));
  const slug = path.basename(f, ".cjs");
  const listed = p.listed !== false;
  for (const k of ["title", "description", "nav", "h1", "lead", "updated", "body", ...(listed ? ["blurb", "faq"] : [])]) {
    if (!p[k]) throw new Error(`content/${f}: missing "${k}"`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.updated)) throw new Error(`content/${f}: "updated" must be YYYY-MM-DD`);
  return { ...p, slug, listed, faq: p.faq || [], url: `${SITE}/${slug}`, order: p.order ?? 99 };
}).sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
const guides = pages.filter((p) => p.listed);

// {{cards:a,b}}: the cards of those guides; the hub must show every listed guide, so a new one can't be left out of it
function cards(list, where) {
  return list.split(",").map((slug) => slug.trim()).map((slug) => {
    const p = guides.find((g) => g.slug === slug);
    if (!p) throw new Error(`${where}: {{cards}} names "${slug}", which is not a listed guide`);
    return `<a class="g-card" href="/${p.slug}">
    <b>${esc(p.nav)}</b>
    <span>${esc(p.blurb)}</span>
    <i>Leer${ARROW}</i>
  </a>`;
  }).join("\n  ");
}
for (const p of pages) {
  const named = [...p.body.matchAll(/\{\{cards:([^}]+)\}\}/g)].flatMap((m) => m[1].split(",").map((x) => x.trim()));
  if (!named.length) continue;
  const missing = guides.filter((g) => !named.includes(g.slug)).map((g) => g.slug);
  if (missing.length) throw new Error(`content/${p.slug}.cjs: the hub leaves out ${missing.join(", ")}`);
}

// ---------- pieces
function chat(c) {
  if (!c) return "";
  const ig = c.app === "instagram";
  const rows = c.messages.map((m) => {
    if (m.from === "note") return `<p class="g-chat__note">${esc(m.text)}</p>`;
    const out = m.from === "patient";
    const meta = ig ? "" : `<span class="g-msg__meta"><time>${esc(m.time)}</time>${out ? TICKS : ""}</span>`;
    return `<p class="g-msg g-msg--${out ? "out" : "in"}">${esc(m.text)}${meta}</p>`;
  }).join("\n          ");
  const head = ig
    ? `<span class="g-chat__av"><img src="/assets/img/logo.webp" alt="" width="218" height="192"></span>
          <span class="g-chat__who"><b>${esc(c.handle || "dentalsonrisa")}</b><small>${esc(c.clinic || "Dental Sonrisa")} · Clínica dental</small></span>
          <img class="g-chat__app" src="/assets/icons/instagram.svg" alt="" width="22" height="22">`
    : `<span class="g-chat__av"><img src="/assets/img/logo.webp" alt="" width="218" height="192"></span>
          <span class="g-chat__who"><b>${esc(c.clinic || "Dental Sonrisa")}</b><small>en línea</small></span>`;
  return `<figure class="g-chat${ig ? " g-chat--ig" : ""}">
      <div class="g-chat__phone" role="img" aria-label="${esc(c.alt)}">
        <div class="g-chat__head">
          ${head}
        </div>
        <div class="g-chat__body" aria-hidden="true">
          <p class="g-chat__day">${esc(c.day || "Hoy")}</p>
          ${rows}${c.seen ? `\n          <p class="g-chat__seen">${esc(c.seen)}</p>` : ""}
        </div>
      </div>
      <figcaption>${c.caption}</figcaption>
    </figure>`;
}

// "En esta página": the article's h2 that carry an id, beside the column from 1100px (the column alone under that)
function toc(page) {
  const items = [...page.body.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(([, id, h]) => `<li><a href="#${id}">${h}</a></li>`);
  if (items.length < 3) return "";
  return `<nav class="g-toc" aria-labelledby="toc-h">
        <p id="toc-h">En esta página</p>
        <ol>
          ${items.join("\n          ")}
          ${hasBand(page) ? '<li><a href="#faq-h">Preguntas frecuentes</a></li>' : ""}
        </ol>
      </nav>`;
}

const hasBand = (page) => page.faq.length > 0 && page.faqBand !== false;

function faq(items) {
  return items.map((it) => `
          <details class="g-qa__item" name="faq">
            <summary><span>${esc(it.q)}</span><span class="g-qa__icon" aria-hidden="true"></span></summary>
            <div class="g-qa__a">${(/^\s*</.test(it.a) ? it.a : `<p>${it.a}</p>`).replace(/\{\{wahref\}\}/g, waHref(WA_TEXT))}</div>
          </details>`).join("");
}

function related(page) {
  if (page.related === false) return "";
  const others = page.related
    ? page.related.map((slug) => guides.find((p) => p.slug === slug) || (() => { throw new Error(`content/${page.slug}.cjs: related "${slug}" not found`); })())
    : guides.filter((p) => p !== page).sort((a, b) => Math.abs(a.order - page.order) - Math.abs(b.order - page.order) || a.order - b.order).slice(0, 3);
  const cards = others.map((p) => `
        <a class="g-card" href="/${p.slug}">
          <b>${esc(p.nav)}</b>
          <span>${esc(p.blurb)}</span>
          <i>Leer${ARROW}</i>
        </a>`).join("");
  return `<section class="g-band g-band--surface" aria-labelledby="mas-h">
    <div class="g-wrap">
      <h2 id="mas-h" class="g-h2">Sigue leyendo</h2>
      <div class="g-cards">${cards}
        <a class="g-card g-card--demo" href="/demo">
          <b>Prueba la demo</b>
          <span>Escríbele a Sofía por WhatsApp como si fueras un paciente y mira cuánto tarda en darte cita.</span>
          <i>Abrir la demo${ARROW}</i>
        </a>
      </div>
    </div>
  </section>`;
}

function schema(page) {
  const graph = [
    {
      "@type": page.schemaType || "WebPage",
      "@id": `${page.url}#webpage`,
      url: page.url,
      name: page.h1,
      description: page.description,
      inLanguage: "es-ES",
      datePublished: page.published || page.updated,
      dateModified: page.updated,
      isPartOf: { "@id": `${SITE}/#website` },
      about: { "@id": `${SITE}/#software` },
      publisher: { "@id": `${SITE}/#organization` },
      breadcrumb: { "@id": `${page.url}#breadcrumb` },
      primaryImageOfPage: { "@type": "ImageObject", url: `${SITE}/share.jpg`, width: 1440, height: 900 },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${page.url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "AgendaDental24/7", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: page.nav, item: page.url },
      ],
    },
    ...(page.faq.length ? [{
      "@type": "FAQPage",
      "@id": `${page.url}#faq`,
      mainEntity: page.faq.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: text(it.a) } })),
    }] : []),
    // the company and the product, by the same @id as on the home page, so both pages speak of one thing
    { "@type": "Organization", "@id": `${SITE}/#organization`, name: "AgendaDental24/7", legalName: "REFLUXE LOIAL SRL", url: `${SITE}/` },
    { "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: "AgendaDental24/7", publisher: { "@id": `${SITE}/#organization` } },
    { "@type": "SoftwareApplication", "@id": `${SITE}/#software`, name: "AgendaDental24/7", applicationCategory: "BusinessApplication", operatingSystem: "Web", publisher: { "@id": `${SITE}/#organization` } },
  ];
  return ld({ "@context": "https://schema.org", "@graph": graph });
}

function menu(page) {
  return MENU.map(([href, label]) => href === `/${page.slug}` ? `<a href="${href}" aria-current="page">${label}</a>` : `<a href="${href}">${label}</a>`).join("\n        ");
}

function render(page) {
  const waInfo = waHref(WA_TEXT);
  const waWant = waHref(WA_WANT);
  return `<!doctype html>
<html lang="es-ES">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- written by scripts/build-pages.cjs from content/${page.slug}.cjs: change that file, then run the script -->
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${page.url}">
<meta property="og:type" content="${page.ogType || "article"}">
<meta property="og:site_name" content="AgendaDental24/7">
<meta property="og:locale" content="es_ES">
<meta property="og:url" content="${page.url}">
<meta property="og:title" content="${esc(page.h1)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:image" content="${SITE}/share.jpg">
<meta property="og:image:width" content="1440">
<meta property="og:image:height" content="900">
<meta property="og:image:alt" content="«¿Cuántas citas pierde tu clínica dental por responder tarde?» y, al lado, un móvil con el WhatsApp de la clínica Dental Sonrisa, donde Sofía saluda al paciente">
<meta property="article:modified_time" content="${page.updated}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0b0d">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script type="application/ld+json">
${schema(page)}
</script>
<link rel="preload" href="/assets/fonts/inter-tight-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/fonts/fonts.css">
<link rel="stylesheet" href="/assets/guide/guide.css">
<script src="/site-config.js" defer></script>
</head>
<body>
<header class="g-top">
  <div class="g-wrap g-top__bar">
    <a class="skip-link" href="#contenido">Saltar al contenido</a>
    <a class="g-brand" href="/"><img src="/assets/img/logo.webp" alt="" width="218" height="192">AgendaDental24/7</a>
    <nav class="g-top__links" aria-label="Principal">
      ${menu(page)}
    </nav>
    <a class="g-btn g-btn--primary g-btn--sm" href="/demo">Prueba la demo</a>
    <details class="g-menu">
      <summary aria-label="Menú"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></summary>
      <nav class="g-menu__panel" aria-label="Menú">
        ${menu(page)}
        <a class="g-btn g-btn--primary g-menu__demo" href="/demo">Prueba la demo${ARROW}</a>
      </nav>
    </details>
  </div>
</header>

<main id="contenido">
  <section class="g-hero" aria-labelledby="h">
    <div class="g-wrap g-hero__grid${page.chat || page.hero ? "" : " g-hero__grid--solo"}">
      <div class="g-hero__text">
        <nav class="g-crumbs" aria-label="Estás en"><a href="/">AgendaDental24/7</a><span aria-hidden="true">/</span><span aria-current="page">${esc(page.nav)}</span></nav>
        <h1 id="h">${esc(page.h1)}</h1>
        <p class="g-lead">${page.lead}</p>
        <div class="g-btns">
          <a class="g-btn g-btn--primary" href="/demo">Prueba la demo${ARROW}</a>
          <a class="g-btn g-btn--ghost" href="${waWant}" data-link="whatsapp" data-wa-text="${esc(WA_WANT)}">${WA_ICON(20)}La quiero en mi clínica</a>
        </div>
      </div>
      ${page.hero || chat(page.chat)}
    </div>
  </section>

  <article class="g-band" aria-labelledby="h">
    <div class="g-wrap g-article">
      ${toc(page)}
      <div class="g-prose">
${page.meta === false ? "" : `        <p class="g-meta">Por el equipo de AgendaDental24/7 · Actualizado el <time datetime="${page.updated}">${longDate(page.updated)}</time></p>`}
${page.body.trim().replace(/\{\{arrow\}\}/g, ARROW).replace(/\{\{wa\}\}/g, WA_ICON(26)).replace(/\{\{wahref\}\}/g, waInfo).replace(/\{\{email\}\}/g, EMAIL).replace(/\{\{wanumber\}\}/g, WA_SHOWN).replace(/\{\{cards:([^}]+)\}\}/g, (m, list) => cards(list, `content/${page.slug}.cjs`)).replace(/^/gm, "        ")}
      </div>
    </div>
  </article>

  ${hasBand(page) ? `<section class="g-band g-band--line" aria-labelledby="faq-h">
    <div class="g-wrap g-qa">
      <div class="g-qa__lead">
        <h2 id="faq-h" class="g-h2">Preguntas frecuentes</h2>
        <a class="g-link" href="${waInfo}" data-link="whatsapp">${WA_ICON(24)}Pregúntanos por WhatsApp</a>
      </div>
      <div class="g-qa__list">${faq(page.faq)}
      </div>
    </div>
  </section>` : ""}

  ${related(page)}
</main>

<footer class="g-close" aria-labelledby="close-h">
  <div class="g-wrap">
    <div class="g-close__head">
      <h2 id="close-h">${esc(page.closeTitle || "¿Cuántos pacientes has pagado este mes para otra clínica?")}</h2>
      <p>${page.closeText || "Escríbele a Sofía como lo haría uno de tus pacientes y mira cuánto tarda en contestarte y darte cita."}</p>
      <div class="g-btns">
        <a class="g-btn g-btn--primary" href="/demo">Prueba la demo${ARROW}</a>
        <a class="g-btn g-btn--boxed" href="${waWant}" data-link="whatsapp" data-wa-text="${esc(WA_WANT)}">${WA_ICON(20)}La quiero en mi clínica</a>
      </div>
    </div>
    <nav class="g-foot__guides" aria-label="Guías">
      ${guides.map((p) => p === page ? `<span aria-current="page">${esc(p.nav)}</span>` : `<a href="/${p.slug}">${esc(p.nav)}</a>`).join("\n      ")}
    </nav>
    <div class="g-foot">
      <span class="g-foot__id"><a href="/" aria-label="AgendaDental24/7, página principal"><img src="/assets/img/logo.webp" alt="" width="218" height="192" loading="lazy" decoding="async"></a>&copy; 2026 AgendaDental24/7 · REFLUXE LOIAL SRL</span>
      <nav aria-label="Contacto e información legal"><a href="/sobre-nosotros">Sobre nosotros</a><a href="/contacto">Contacto</a><a href="${waInfo}" data-link="whatsapp">WhatsApp</a><a href="mailto:${EMAIL}" data-link="email">Correo</a><a href="/aviso-legal">Aviso legal</a><a href="/privacidad">Privacidad</a><a href="/cookies">Cookies</a></nav>
    </div>
  </div>
</footer>

<!-- phone bar: under 640px, once the hero's buttons have scrolled away -->
<nav class="g-bar" aria-label="Acciones rápidas">
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo</a>
  <a class="g-btn g-btn--boxed" href="${waInfo}" data-link="whatsapp">${WA_ICON(18)}WhatsApp</a>
</nav>
<script>
  (() => {
    // the phone menu closes on a click outside it, on Escape, and after following one of its links
    const m = document.querySelector('.g-menu');
    if (m) {
      document.addEventListener('click', (e) => { if (m.open && !m.contains(e.target)) m.open = false; });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.open) { m.open = false; m.querySelector('summary').focus(); } });
      m.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { m.open = false; }));
    }
  })();
  (() => {
    const btns = document.querySelector('.g-hero .g-btns'), close = document.querySelector('.g-close'), bar = document.querySelector('.g-bar');
    if (!btns || !bar || !('IntersectionObserver' in window)) return;
    let past = false, atClose = false;
    const set = () => bar.classList.toggle('is-on', past && !atClose);
    new IntersectionObserver(([e]) => { past = !e.isIntersecting && e.boundingClientRect.top < 0; set(); }).observe(btns);
    new IntersectionObserver(([e]) => { atClose = e.isIntersecting; set(); }).observe(close);
  })();
</script>${page.script ? `\n<script>\n${page.script.trim()}\n</script>` : ""}
</body>
</html>
`;
}

// ---------- write
for (const page of pages) {
  fs.writeFileSync(path.join(ROOT, `${page.slug}.html`), render(page));
  console.log(`${page.slug}.html`);
}

function between(file, start, end, inner) {
  const p = path.join(ROOT, file);
  const src = fs.readFileSync(p, "utf8");
  const i = src.indexOf(start), j = src.indexOf(end);
  if (i < 0 || j < i) throw new Error(`${file}: markers ${start} … ${end} not found`);
  fs.writeFileSync(p, src.slice(0, i + start.length) + inner + src.slice(j));
  console.log(file);
}

between("sitemap.xml", "<!-- guides:start -->", "<!-- guides:end -->",
  "\n" + pages.map((p) => `  <url><loc>${p.url}</loc><lastmod>${p.updated}</lastmod></url>`).join("\n") + "\n  ");

between("index.html", "<!-- guides:start -->", "<!-- guides:end -->",
  `\n      <nav class="footer__guides" aria-label="Guías">\n        ${guides.map((p) => `<a href="/${p.slug}">${esc(p.nav)}</a>`).join("\n        ")}\n      </nav>\n      `);
