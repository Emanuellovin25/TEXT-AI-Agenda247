// /preguntas-frecuentes · every question about Sofía, by topic. Opened from "Preguntas" in the menu at the top of every page.
// The answers are the ones already on the site (index.html's #faq, the guides' questions), nothing new about the product:
// only what index.html and api/_prompt.js say. If site-config.js sets a public price, change the price answer here too.
// The questions are written in the body, by topic; faq (the same items) only feeds the FAQPage schema (faqBand: false).
// Build: node scripts/build-pages.cjs
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const groups = [
  {
    id: "sofia", title: "Sofía",
    items: [
      { q: "¿Qué es AgendaDental24/7?", a: "Es Sofía, una recepcionista virtual con inteligencia artificial para clínicas dentales. Contesta en menos de un minuto los mensajes de WhatsApp, Instagram y Messenger de tu clínica y las solicitudes de tus formularios, da la cita en tu agenda y avisa a tu equipo." },
      { q: "¿Notarán mis pacientes que Sofía es una IA?", a: "Escribe como una recepcionista, en español y con mensajes cortos. Si alguien se lo pregunta, dice que es la asistente virtual de la clínica; nunca lo niega." },
      { q: "¿Y si ya tengo recepcionista?", a: "Sofía no la sustituye: contesta cuando ella no llega, porque atiende a quien tiene delante, está al teléfono o la clínica está cerrada. Por la mañana tu recepcionista se encuentra las citas ya dadas." },
      { q: "¿Sofía contesta también las llamadas?", a: "No. Sofía contesta los mensajes escritos: WhatsApp, Instagram, Messenger y los formularios de tus anuncios y de tu web. Las llamadas siguen llegando a tu clínica como siempre." },
    ],
  },
  {
    id: "canales", title: "Canales",
    items: [
      { q: "¿Escribe desde el WhatsApp de mi clínica?", a: "Sí. Tus pacientes ven el nombre de tu clínica, como en la demo, y la conversación queda en tu WhatsApp. A quien rellena un formulario de tus anuncios o de tu web le escribe por ahí en segundos." },
      { q: "¿En qué canales contesta?", a: "En WhatsApp, Instagram y Messenger. Y a quien rellena un formulario de tus anuncios o de tu web le escribe por WhatsApp en segundos." },
      { q: "¿Contesta de noche y en festivo?", a: "Sí. Contesta en segundos a cualquier hora, también de noche, en fin de semana y en festivo, y te pasa cada cita al momento, para que la veas por la mañana." },
    ],
  },
  {
    id: "citas", title: "Citas y agenda",
    items: [
      { q: "¿Cómo da la cita?", a: "Pregunta el motivo y si es su primera visita, ofrece dos huecos concretos de las horas que le reservas, pide el nombre y el teléfono y, antes de reservar, lo confirma todo en un solo mensaje. Al momento te llega un aviso con los datos del paciente." },
      { q: "¿Funciona con el programa de gestión de mi clínica?", a: "Sí, con cualquiera: Gesden, Clinic Cloud, Doctoralia o el que uses. Cada mes bloqueas en tu programa las horas de Sofía y nos dices cuáles son. Sofía da citas solo en esas horas y te pasa cada una al momento, con el nombre, el teléfono y el motivo, para que la apuntes." },
      { q: "¿Tengo que cambiar de WhatsApp o de agenda?", a: "No. Sofía escribe desde el WhatsApp de tu clínica y da las citas en las horas que le reservas en tu programa de siempre." },
      { q: "¿Qué hace con una urgencia?", a: "Con dolor fuerte, un flemón o un diente roto, le da prioridad y busca el primer hueco libre. No da diagnósticos ni recomienda medicamentos." },
      { q: "¿Sofía envía recordatorios de cita?", a: "Sí. Si tu clínica usa AgendaDental24/7, Sofía envía dos recordatorios a cada paciente por WhatsApp: 24 horas antes de la cita y 2 horas antes. Si no, lo envía la clínica; te contamos cómo en <a href=\"/recordatorio-citas-whatsapp-clinica-dental\">recordatorio de citas por WhatsApp</a>." },
    ],
  },
  {
    id: "respuestas", title: "Lo que contesta",
    items: [
      { q: "¿Qué hace Sofía si le preguntan algo que no sabe?", a: "No se inventa nada: contesta solo con tu información. Si no sabe algo, le dice que se lo confirman en la primera visita y le ofrece cita." },
      { q: "¿Da precios?", a: "Solo los que tú le pases. Si un tratamiento tiene precio, lo dice; si depende de lo que vea el doctor, lo explica y ofrece la primera visita. No se inventa precios ni promociones." },
      { q: "¿Escribe a los pacientes por su cuenta?", a: "Sí, en cuatro momentos: envía el recordatorio de la cita 24 horas y 2 horas antes, pide una reseña en Google a quien sale de la cita, recuerda la revisión a quien lleva seis meses sin venir y vuelve a escribir a quien preguntó y no llegó a reservar." },
    ],
  },
  {
    id: "datos", title: "Datos de los pacientes",
    items: [
      { q: "¿Qué datos le pide al paciente?", a: "Los necesarios para la cita: el motivo, si es su primera visita, su nombre y su teléfono. Antes de reservar le confirma todo en un solo mensaje." },
      { q: "¿Quién es responsable de los datos de mis pacientes?", a: "Tu clínica es la responsable de los datos de sus pacientes, y nosotros los tratamos por su cuenta, como encargado del tratamiento (artículo 28 del RGPD), con el contrato de encargo que firmamos con cada clínica. Lo explicamos en nuestra <a href=\"/privacidad\">política de privacidad</a>." },
    ],
  },
  {
    id: "precio", title: "Precio y puesta en marcha",
    items: [
      { q: "¿Cuánto cuesta AgendaDental24/7?", a: "Desde 350 € al mes por clínica, con inversión del sujeto pasivo y el alta incluida. Hay tres planes: Recepción, 350 € al mes, contesta y da citas las 24 horas; Coordinación, 750 € al mes, además vuelve a escribir a quien no reservó y recupera a los pacientes que dejaron de venir, con una garantía: 30 citas nuevas en 90 días, o seguimos gratis hasta que lleguen; y Captación, 2.050 € al mes, además te hacemos una web que trae pacientes y te ayudamos a salir en Google Maps, en Google y en ChatGPT. Sin permanencia, salvo Captación: mínimo 6 meses. Lo que incluye cada uno está en <a href=\"/#precios\">Precios</a>." },
      { q: "¿Cómo se pone en marcha?", a: "En tres pasos: nos pasas tu información (tratamientos, precios, financiación, horarios y dirección), conectamos tus canales, reservas en tu programa las horas de Sofía, y Sofía empieza a contestar y a dar citas." },
      { q: "¿Puedo probarla antes?", a: "Sí: en la <a href=\"/demo\">demo</a> le escribes a Sofía como si fueras un paciente. Al final, si te interesa, te propone una llamada de 15 minutos con el creador del sistema." },
    ],
  },
];
const item = (it) => `  <details class="g-qa__item" name="faq">
    <summary><span>${esc(it.q)}</span><span class="g-qa__icon" aria-hidden="true"></span></summary>
    <div class="g-qa__a"><p>${it.a}</p></div>
  </details>`;

module.exports = {
  listed: false,
  order: 91,
  updated: "2026-12-14",
  faqBand: false,
  related: ["recepcionista-virtual-clinica-dental", "whatsapp-clinica-dental", "chatbot-clinica-dental"],
  title: "Preguntas frecuentes sobre Sofía · AgendaDental24/7",
  description: "Lo que preguntan los dentistas sobre Sofía: canales, citas y agenda, urgencias, lo que contesta y lo que no, datos de los pacientes, precio y puesta en marcha.",
  nav: "Preguntas frecuentes",
  h1: "Preguntas frecuentes sobre Sofía y AgendaDental24/7",
  lead: "Lo que nos preguntan los dentistas antes de dejar que Sofía conteste por ellos, con respuestas cortas. Si la tuya no está, escríbenos por WhatsApp.",
  body: groups.map((g) => `<h2 id="${g.id}">${g.title}</h2>
<div class="g-qa__list">
${g.items.map(item).join("\n")}
</div>`).join("\n\n") + `

<div class="g-inline-cta">
  <b>¿No está tu pregunta?</b>
  <p>Escríbenos por WhatsApp y te contestamos. O pregúntaselo a Sofía en la demo, como lo haría un paciente.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: groups.flatMap((g) => g.items),
};
