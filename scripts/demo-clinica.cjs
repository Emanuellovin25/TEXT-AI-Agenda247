// A personalised demo for a dental clinic: reads the clinic's website, takes its data out and writes the WhatsApp
// message that sends it the demo.
//
//   npm run demo -- https://www.clinicaejemplo.es           one clinic
//   npm run demo -- clinicas.txt                            many: one link per line (# starts a comment)
//   npm run demo -- https://… --whatsapp 612345678          the number to write to, when the site has none
//   npm run demo -- https://… --slug clinica-ruiz           the demo's address (default: from the clinic's name)
//   npm run demo -- https://… --pais mx                     a Mexican clinic's demo (default: the site says: .mx, +52…)
//   npm run demo -- clinicas.txt --rehacer                  again, for clinics already done
//   npm run demo -- --lista                                 only rebuilds demos/index.html
//
// For each clinic:
// 1. Reads its home page and up to 7 more of its pages (prices, treatments, contact, team…), as text.
// 2. Claude Haiku 5.5 takes out the clinic's data (only what the site says) and writes the message.
// 3. Writes the clinic into api/_demos.json: its demo is /demo?c=<slug> (on agendadental247.com once published).
// 4. Writes the message and the contacts into demos/clinicas.json and rebuilds demos/index.html, the list to
//    send the messages from (open it in the browser).
//
// Needs ANTHROPIC_API_KEY (.env.local). DEMO_FIRMA="Nombre" in .env.local signs the messages with that name.
// The reading of the site and Claude are in api/_create-demo.js, shared with /admin (which keeps its demos in its
// own store, not in these files).

"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { Anthropic } = require("@anthropic-ai/sdk");

const ROOT = path.resolve(__dirname, "..");
const DEMOS_FILE = path.join(ROOT, "api", "_demos.json");
const OUT_DIR = path.join(ROOT, "demos");
const LIST_FILE = path.join(OUT_DIR, "clinicas.json");
const PAGE_FILE = path.join(OUT_DIR, "index.html");
const LOCAL = `http://localhost:${process.env.PORT || 4174}`;
const { createDemo, host, prettyPhone } = require("../api/_create-demo.js");

/* ------------------------------------------------------------ the clinic's files */

const readJson = (file, empty) => { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return empty; } };
const sorted = (obj) => Object.fromEntries(Object.keys(obj).sort().map((k) => [k, obj[k]]));
// one opening range per line: ["10:00", "14:00"]
const writeJson = (file, obj) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const text = JSON.stringify(sorted(obj), null, 2).replace(/\[\s*("\d\d:\d\d"),\s*("\d\d:\d\d")\s*\]/g, "[$1, $2]");
  fs.writeFileSync(file, `${text}\n`);
};

async function makeDemo(url, opts) {
  // the files are read when they're needed: other clinics may be written meanwhile (--paralelo)
  const d = await createDemo(url, {
    slug: opts.slug,
    whatsapp: opts.whatsapp,
    pais: opts.pais,
    webOf: (s) => readJson(DEMOS_FILE, {})[s]?.web || readJson(LIST_FILE, {})[s]?.web || null,
    slugOfHost: (h) => { const list = readJson(LIST_FILE, {}); return Object.keys(list).find((s) => host(list[s].web) === h); },
  });
  if (d.poco_texto) console.warn(`  ! ${url}: site-ul are foarte puțin text fără JavaScript: demo-ul va ști puține lucruri`);

  const demos = readJson(DEMOS_FILE, {});
  demos[d.slug] = { nombre: d.nombre, ciudad: d.ciudad, web: d.web, avatar: d.avatar, horario: d.horario, info: d.info, creado: d.creado,
    ...(d.pais === "mx" ? { pais: "mx", zona: d.zona } : {}) }; // a Mexican clinic: Mexico's Sofía, on its clock (api/_demos.js)
  writeJson(DEMOS_FILE, demos);
  const list = readJson(LIST_FILE, {});
  list[d.slug] = {
    ...(list[d.slug] || {}),
    nombre: d.nombre, ciudad: d.ciudad, web: d.web, enlace: d.enlace, local: `${LOCAL}${d.pais === "mx" ? "/mx/demo" : "/demo"}?c=${d.slug}`,
    whatsapp: d.whatsapp, whatsapp_fuente: d.whatsapp_fuente,
    telefonos: d.telefonos, email: d.email,
    detalle: d.detalle, mensaje: d.mensaje, faltan: d.faltan,
    paginas: d.paginas, paginas_fallidas: d.paginas_fallidas,
    coste_usd: d.coste_usd, tokens: d.tokens, creado: d.creado,
  };
  writeJson(LIST_FILE, list);
  return { slug: d.slug, ...list[d.slug] };
}

/* ------------------------------------------------------------ the list to send from: demos/index.html */

function buildPage() {
  const list = readJson(LIST_FILE, {});
  const rows = Object.entries(list).map(([slug, x]) => ({ slug, ...x })).sort((a, b) => (b.creado || "").localeCompare(a.creado || "") || a.nombre.localeCompare(b.nombre));
  const json = JSON.stringify(rows).replace(/</g, "\\u003c");
  const html = `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Demo-uri de trimis · AgendaDental24/7</title>
<style>
  :root { --bg: #f4f5f7; --card: #fff; --ink: #16181d; --muted: #646b76; --line: #e2e5ea; --green: #1f9d55; --blue: #0a6ee0; --warn: #9a5b00; color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--ink); font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
  header.top { position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: center; padding: 14px 24px; background: #fff; border-bottom: 1px solid var(--line); }
  header.top h1 { margin: 0; font-size: 18px; }
  .count { color: var(--muted); }
  .top label { display: inline-flex; gap: 6px; align-items: center; color: var(--muted); }
  .top input[type=search] { flex: 1; min-width: 180px; max-width: 320px; padding: 7px 10px; border: 1px solid var(--line); border-radius: 8px; font: inherit; }
  main { max-width: 980px; margin: 0 auto; padding: 20px 16px 60px; display: grid; gap: 14px; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px 18px; display: grid; gap: 10px; }
  .card.sent { opacity: .55; }
  .head { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; }
  .head h2 { margin: 0; font-size: 17px; }
  .head .city, .meta { color: var(--muted); font-size: 14px; }
  .meta { display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: center; }
  .meta input { width: 150px; padding: 4px 8px; border: 1px solid var(--line); border-radius: 6px; font: inherit; }
  .warn { color: var(--warn); font-size: 14px; margin: 0; }
  textarea { width: 100%; min-height: 190px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px; font: inherit; resize: vertical; }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .btn { display: inline-flex; align-items: center; height: 34px; padding: 0 14px; border-radius: 8px; border: 1px solid var(--line); background: #fff; color: var(--ink); font: inherit; font-size: 14px; text-decoration: none; cursor: pointer; }
  .btn.wa { background: var(--green); border-color: var(--green); color: #fff; }
  .btn.demo { color: var(--blue); }
  .btn[aria-disabled=true] { opacity: .45; pointer-events: none; }
  .actions label { margin-left: auto; display: inline-flex; gap: 6px; align-items: center; }
  details { font-size: 13px; color: var(--muted); }
  .empty { color: var(--muted); text-align: center; padding: 60px 0; }
</style>
</head>
<body>
<header class="top">
  <h1>Demo-uri de trimis</h1>
  <span class="count"></span>
  <input type="search" placeholder="Caută o clinică sau un oraș" aria-label="Caută">
  <label><input type="checkbox" class="hide-sent"> Ascunde trimise</label>
</header>
<main></main>
<script>
const ROWS = ${json};
const KEY = "agenda247-demos";
const state = JSON.parse(localStorage.getItem(KEY) || "{}"); // { slug: { sent, text, wa } }
const save = () => localStorage.setItem(KEY, JSON.stringify(state));
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); Object.assign(e, props); e.append(...kids.filter((k) => k != null)); return e; };
const digits = (s) => { let d = String(s || "").replace(/\\D/g, "").replace(/^00/, ""); if (d.length === 9) d = "34" + d; return d; };
const main = document.querySelector("main"), q = document.querySelector("input[type=search]"), hide = document.querySelector(".hide-sent");

function card(r) {
  const st = state[r.slug] ||= {};
  const text = el("textarea", { value: st.text ?? r.mensaje, ariaLabel: "Mesajul pentru " + r.nombre });
  const wa = el("input", { value: st.wa ?? r.whatsapp, placeholder: "612 345 678", ariaLabel: "WhatsApp" });
  const send = el("a", { className: "btn wa", textContent: "Trimite pe WhatsApp", target: "_blank", rel: "noopener" });
  const link = () => { const d = digits(wa.value); send.href = d ? "https://wa.me/" + d + "?text=" + encodeURIComponent(text.value) : "#"; send.setAttribute("aria-disabled", String(!d)); };
  const sent = el("input", { type: "checkbox", checked: !!st.sent });
  const box = el("article", { className: "card" + (st.sent ? " sent" : "") });
  text.addEventListener("input", () => { st.text = text.value; save(); link(); });
  wa.addEventListener("input", () => { st.wa = wa.value; save(); link(); });
  sent.addEventListener("change", () => { st.sent = sent.checked; save(); box.classList.toggle("sent", sent.checked); count(); if (hide.checked) setTimeout(render, 400); });
  send.addEventListener("click", () => { if (!sent.checked) { sent.checked = true; sent.dispatchEvent(new Event("change")); } });
  const copy = el("button", { className: "btn", type: "button", textContent: "Copiază" });
  copy.addEventListener("click", async () => { await navigator.clipboard.writeText(text.value); copy.textContent = "Copiat ✓"; setTimeout(() => (copy.textContent = "Copiază"), 1500); });
  link();
  box.append(
    el("div", { className: "head" }, el("h2", { textContent: r.nombre }), el("span", { className: "city", textContent: r.ciudad || "" }), el("a", { href: r.web, target: "_blank", rel: "noopener", textContent: r.web.replace(/^https?:\\/\\/(www\\.)?/, "").replace(/\\/$/, "") })),
    el("div", { className: "meta" },
      el("span", {}, "WhatsApp: ", wa),
      r.whatsapp_fuente ? el("span", { textContent: "(" + r.whatsapp_fuente + ")" }) : el("span", { textContent: "(nu am găsit pe site: scrie-l tu)" }),
      r.telefonos?.length ? el("span", { textContent: "Tel: " + r.telefonos.map((d) => "+" + d).join(", ") }) : null,
      r.email ? el("span", { textContent: r.email }) : null),
    r.faltan?.length ? el("p", { className: "warn", textContent: "Nu apare pe site (Sofía va spune că i-l confirmă clinica): " + r.faltan.join(", ") }) : null,
    text,
    el("div", { className: "actions" }, send, copy,
      el("a", { className: "btn demo", href: r.enlace, target: "_blank", rel: "noopener", textContent: "Demo" }),
      el("a", { className: "btn demo", href: r.local, target: "_blank", rel: "noopener", textContent: "Demo local" }),
      el("label", {}, sent, "Trimis")),
    el("details", {}, el("summary", { textContent: "Pagini citite (" + (r.paginas?.length || 0) + ") · " + (r.coste_usd ?? 0).toFixed(3) + " $ · " + (r.creado || "") }),
      ...(r.paginas || []).map((p) => el("div", { textContent: p })),
      ...(r.paginas_fallidas || []).map((p) => el("div", { textContent: "nu s-a deschis: " + p })))
  );
  return box;
}

function render() {
  const term = q.value.trim().toLowerCase();
  const shown = ROWS.filter((r) => (!hide.checked || !state[r.slug]?.sent) && (!term || (r.nombre + " " + r.ciudad + " " + r.web).toLowerCase().includes(term)));
  main.replaceChildren(...(shown.length ? shown.map(card) : [el("p", { className: "empty", textContent: ROWS.length ? "Nicio clinică aici." : "Încă nu e nicio clinică: npm run demo -- https://site-ul-clinicii.es" })]));
  count();
}
function count() { document.querySelector(".count").textContent = ROWS.filter((r) => state[r.slug]?.sent).length + " / " + ROWS.length + " trimise"; }
q.addEventListener("input", render);
hide.addEventListener("change", render);
render();
</script>
</body>
</html>
`;
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(PAGE_FILE, html);
}

/* ------------------------------------------------------------ the command */

function parseArgs(argv) {
  const opts = { urls: [], slug: "", whatsapp: "", rehacer: false, lista: false, paralelo: 3 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--slug") opts.slug = argv[++i] || "";
    else if (a === "--whatsapp") opts.whatsapp = argv[++i] || "";
    else if (a === "--pais") opts.pais = String(argv[++i] || "").toLowerCase();
    else if (a === "--rehacer") opts.rehacer = true;
    else if (a === "--lista") opts.lista = true;
    else if (a === "--paralelo") opts.paralelo = Math.max(1, Math.min(6, Number(argv[++i]) || 3));
    else if (!/^https?:\/\//i.test(a) && fs.existsSync(a) && fs.statSync(a).isFile()) {
      opts.urls.push(...fs.readFileSync(a, "utf8").split(/\r?\n/).map((l) => l.replace(/#.*/, "").trim()).filter(Boolean));
    } else if (/^(https?:\/\/)?[\w-]+(\.[\w-]+)+/i.test(a)) opts.urls.push(a);
    else throw new Error(`nu înțeleg „${a}”: dă un link (https://…) sau un fișier .txt cu un link pe linie`);
  }
  opts.urls = [...new Set(opts.urls.map((u) => (/^https?:\/\//i.test(u) ? u : `https://${u}`).replace(/#.*$/, "")))];
  if ((opts.slug || opts.whatsapp) && opts.urls.length > 1) throw new Error("--slug și --whatsapp merg doar cu o singură clinică");
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.lista || !opts.urls.length) {
    buildPage();
    if (!opts.urls.length && !opts.lista) console.log("Folosire: npm run demo -- https://site-ul-clinicii.es   (sau un fișier .txt cu un link pe linie)");
    console.log(`Lista: ${PAGE_FILE}`);
    return;
  }
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("lipsește ANTHROPIC_API_KEY (pune-l în .env.local)");

  const done = readJson(LIST_FILE, {});
  const doneHosts = new Set(Object.values(done).map((x) => host(x.web)));
  const todo = opts.urls.filter((u) => opts.rehacer || !doneHosts.has(host(u)));
  const skipped = opts.urls.length - todo.length;
  if (skipped) console.log(`${skipped} clinic${skipped === 1 ? "ă e deja făcută" : "i sunt deja făcute"} (--rehacer ca să le refaci)`);

  let usd = 0, ok = 0;
  const failed = [];
  let next = 0;
  async function worker() {
    while (next < todo.length) {
      const url = todo[next++];
      try {
        const r = await makeDemo(url, opts);
        ok++;
        usd += r.coste_usd;
        console.log(`\n✓ ${r.nombre}${r.ciudad ? ` (${r.ciudad})` : ""} · ${r.paginas.length} pagini citite · ${r.coste_usd.toFixed(3)} $`);
        console.log(`  demo:     ${r.enlace}`);
        console.log(`  local:    ${r.local}`);
        console.log(`  WhatsApp: ${r.whatsapp ? `${prettyPhone(r.whatsapp)} (${r.whatsapp_fuente})` : "nu l-am găsit: --whatsapp 6xxxxxxxx sau scrie-l în listă"}`);
        if (r.faltan.length) console.log(`  lipsesc:  ${r.faltan.join(", ")}`);
        if (todo.length === 1) console.log(`\n${r.mensaje.replace(/^/gm, "  ")}`);
      } catch (e) {
        failed.push(`${url}: ${e.message}`);
        console.error(`\n✗ ${url}: ${e instanceof Anthropic.APIError ? `Claude ${e.status}: ${e.message}` : e.message}`);
      }
      buildPage();
    }
  }
  await Promise.all(Array.from({ length: Math.min(opts.paralelo, todo.length) }, worker));
  buildPage();

  console.log(`\n${ok} demo-uri gata${failed.length ? `, ${failed.length} nereușite` : ""} · ${usd.toFixed(2)} $ în total`);
  console.log(`Lista de trimis: ${PAGE_FILE}`);
  if (ok) console.log("Linkurile agendadental247.com/demo?c=… merg după ce publici api/_demos.json (commit + deploy). Până atunci: npm run dev și „Demo local”.");
}

main().catch((e) => {
  console.error(`Eroare: ${e.message}`);
  process.exitCode = 1;
});
