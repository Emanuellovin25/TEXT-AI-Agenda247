// The personalised demos: /demo?c=<slug> opens the WhatsApp demo with a real clinic's name, and Sofía answers with
// that clinic's data, taken from its own website. A demo lives in one of two places:
// - the store (api/_store.js), where /admin writes the demos made in the browser, and the changes made there to any demo;
// - _demos.json, where npm run demo (scripts/demo-clinica.cjs) writes them, published with the site.
// The store comes first; a demo deleted in /admin is kept there as { borrado: true }, so the file can't bring it back.
//
// Each clinic, in both places:
//
//   "<slug>": {
//     nombre, ciudad, web, avatar,          the name and city Sofía uses, its site, the picture in the chat's header ("" = ours)
//     horario: { lunes: [["09:00", "14:00"], ["16:00", "20:00"]], …, domingo: [] } or null when the site doesn't say,
//     info: "Nombre: …\nDirección: …\n…",  the "Información de la clínica" block of Sofía's prompt, facts of the site only
//     creado: "2026-12-11",
//     pais: "mx", zona: "America/Cancun"   a Mexican clinic (none or "es": Spain): Mexico's Sofía, on its clock
//   }
//
// The diary of the demo (consultar_agenda) opens at the clinic's hours, so Sofía never offers a slot when it is closed.

const DEMOS = require("./_demos.json");
const store = require("./_store");

const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/;
const DAYS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
// a clinic whose site gives no hours: the usual hours of a clinic in Spain, Monday to Friday
const USUAL = [null, ...Array(5).fill([[540, 840], [960, 1200]]), null];
// and of a consultorio in Mexico: Monday to Friday 9:00 am to 7:00 pm, Saturday 9:00 am to 2:00 pm
const USUAL_MX = [null, ...Array(5).fill([[540, 1140]]), [[540, 840]]];
// a Mexican clinic's clock (api/_create-demo.js, ZONES_MX): Mexico City's unless its state is elsewhere
const CDMX = "America/Mexico_City";
const ZONES_MX = new Set([CDMX, "America/Cancun", "America/Mazatlan", "America/Hermosillo", "America/Tijuana", "America/Ciudad_Juarez", "America/Matamoros"]);

const mins = (s) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || "").trim());
  return m && +m[1] <= 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null;
};
const plain = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** { lunes: [["09:00", "14:00"]], … } → the diary's hours: index 0 = Sunday, each day null (closed) or [[open, close], …] in minutes.
 *  Without hours, a clinic's usual ones in its country (pais "mx": Mexico's). */
function hoursOf(horario, pais) {
  const usual = pais === "mx" ? USUAL_MX : USUAL;
  if (!horario || typeof horario !== "object") return usual;
  const byDay = {};
  for (const [k, v] of Object.entries(horario)) byDay[plain(k)] = v;
  const hours = DAYS.map((d) => {
    const list = (Array.isArray(byDay[d]) ? byDay[d] : [])
      .map((r) => [mins(r?.[0]), mins(r?.[1])])
      .filter(([a, b]) => a != null && b != null && b - a >= 30)
      .sort((x, y) => x[0] - y[0]);
    return list.length ? list : null;
  });
  return hours.some(Boolean) ? hours : usual;
}

/** A demo as Sofía uses it, or null: { slug, nombre, ciudad, avatar, info, hours, pais }, and a Mexican one's tz. */
function shape(slug, d) {
  if (!d || d.borrado || !d.nombre || !d.info) return null;
  const pais = d.pais === "mx" ? "mx" : "es";
  return {
    slug,
    nombre: String(d.nombre),
    ciudad: String(d.ciudad || ""),
    avatar: /^https:\/\//.test(d.avatar || "") ? d.avatar : "",
    info: String(d.info),
    hours: hoursOf(d.horario, pais),
    pais,
    ...(pais === "mx" ? { tz: ZONES_MX.has(d.zona) ? d.zona : CDMX } : {}),
  };
}

const cache = new Map();
function fromFile(slug) {
  if (!Object.prototype.hasOwnProperty.call(DEMOS, slug)) return null;
  if (!cache.has(slug)) cache.set(slug, shape(slug, DEMOS[slug]));
  return cache.get(slug);
}

/** The clinic of a personalised demo, or null. Asks the store first (a short wait at most), then _demos.json. */
async function demoFor(slug) {
  slug = String(slug || "").trim().toLowerCase();
  if (!SLUG.test(slug)) return null;
  if (store.ready) {
    try {
      const d = store.json(await store.one("HGET", "demos", slug));
      if (d) return shape(slug, d);
    } catch (e) {
      console.error("[demo] store:", e.message);
    }
  }
  return fromFile(slug);
}

module.exports = { demoFor, hoursOf, SLUG, ZONES_MX, FILE_DEMOS: DEMOS };
