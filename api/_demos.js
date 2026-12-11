// The personalised demos: /demo?c=<slug> opens the WhatsApp demo with a real clinic's name, and Sofía answers with
// that clinic's data, taken from its own website. scripts/demo-clinica.cjs writes each clinic into _demos.json:
//
//   "<slug>": {
//     nombre, ciudad, web, avatar,          the name and city Sofía uses, its site, the picture in the chat's header ("" = ours)
//     horario: { lunes: [["09:00", "14:00"], ["16:00", "20:00"]], …, domingo: [] } or null when the site doesn't say,
//     info: "Nombre: …\nDirección: …\n…",  the "Información de la clínica" block of Sofía's prompt, facts of the site only
//     creado: "2026-12-11"
//   }
//
// The diary of the demo (consultar_agenda) opens at the clinic's hours, so Sofía never offers a slot when it is closed.

const DEMOS = require("./_demos.json");

const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/;
const DAYS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
// a clinic whose site gives no hours: the usual hours of a clinic in Spain, Monday to Friday
const USUAL = [null, ...Array(5).fill([[540, 840], [960, 1200]]), null];

const mins = (s) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || "").trim());
  return m && +m[1] <= 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null;
};
const plain = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** { lunes: [["09:00", "14:00"]], … } → the diary's hours: index 0 = Sunday, each day null (closed) or [[open, close], …] in minutes. */
function hoursOf(horario) {
  if (!horario || typeof horario !== "object") return USUAL;
  const byDay = {};
  for (const [k, v] of Object.entries(horario)) byDay[plain(k)] = v;
  const hours = DAYS.map((d) => {
    const list = (Array.isArray(byDay[d]) ? byDay[d] : [])
      .map((r) => [mins(r?.[0]), mins(r?.[1])])
      .filter(([a, b]) => a != null && b != null && b - a >= 30)
      .sort((x, y) => x[0] - y[0]);
    return list.length ? list : null;
  });
  return hours.some(Boolean) ? hours : USUAL;
}

const cache = new Map();
/** The clinic of a personalised demo, or null: { slug, nombre, ciudad, avatar, info, hours }. */
function demoFor(slug) {
  slug = String(slug || "").trim().toLowerCase();
  if (!SLUG.test(slug) || !Object.prototype.hasOwnProperty.call(DEMOS, slug)) return null;
  if (!cache.has(slug)) {
    const d = DEMOS[slug];
    if (!d || !d.nombre || !d.info) return null;
    cache.set(slug, {
      slug,
      nombre: String(d.nombre),
      ciudad: String(d.ciudad || ""),
      avatar: /^https:\/\//.test(d.avatar || "") ? d.avatar : "",
      info: String(d.info),
      hours: hoursOf(d.horario),
    });
  }
  return cache.get(slug);
}

module.exports = { demoFor, hoursOf };
