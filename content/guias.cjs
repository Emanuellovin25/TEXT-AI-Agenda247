// /guias · the hub: every guide, by topic. Opened from "Guías" in the menu at the top of every page.
// listed: false, so it is not a guide itself (not in the footer's "Guías" row nor in "Sigue leyendo"). The build refuses to run
// if a listed guide is missing from the {{cards}} below: add each new guide to one of the groups.
// Build: node scripts/build-pages.cjs
module.exports = {
  listed: false,
  order: 90,
  updated: "2026-12-10",
  schemaType: "CollectionPage",
  related: false,
  title: "Guías para clínicas dentales · AgendaDental24/7",
  description: "Guías para clínicas dentales en España: contestar WhatsApp e Instagram a tiempo, la API y sus precios, plantillas, recordatorios, reseñas y pacientes que no vuelven.",
  nav: "Guías",
  h1: "Guías para clínicas dentales: mensajes, citas y pacientes",
  lead: "Lo que hemos escrito para dueños y equipos de clínicas dentales en España: cómo contestar a tiempo en WhatsApp, Instagram y los formularios, qué cuesta cada herramienta y qué hacer después de la cita.",
  body: `
<h2 id="contestar">Contestar a tiempo</h2>
<p>Quien escribe a una clínica para pedir cita no siempre espera: a veces la pide en la primera que le contesta. Estas guías van de quién le contesta, dónde y a qué hora.</p>
<div class="g-cards">
  {{cards:recepcionista-virtual-clinica-dental,whatsapp-clinica-dental,instagram-clinica-dental,citas-fuera-de-horario-clinica-dental,chatbot-clinica-dental}}
</div>

<h2 id="whatsapp">WhatsApp: herramientas y precios</h2>
<p>La app o la API, lo que cobra Meta en España, los mensajes listos para copiar y cómo enviar el recordatorio de la cita.</p>
<div class="g-cards">
  {{cards:whatsapp-business-api-clinica-dental,mensajes-whatsapp-clinica-dental,recordatorio-citas-whatsapp-clinica-dental}}
</div>

<h2 id="anuncios">Anuncios y pacientes perdidos</h2>
<p>Cada formulario de un anuncio te ha costado dinero. Qué pasa con los que nadie contesta a tiempo, y cuántos son en tu clínica.</p>
<div class="g-cards">
  {{cards:leads-clinica-dental,calculadora-citas-perdidas}}
</div>

<h2 id="despues">Después de la cita</h2>
<p>Lo que se puede escribir a un paciente cuando no escribe él: la reseña, la revisión y el seguimiento de quien no llegó a reservar.</p>
<div class="g-cards">
  {{cards:resenas-google-clinica-dental,reactivar-pacientes-clinica-dental,seguimiento-pacientes-clinica-dental}}
</div>

<div class="g-inline-cta">
  <b>Y si prefieres verlo funcionando</b>
  <p>La demo es el WhatsApp de una clínica de ejemplo. Escríbele a Sofía como lo haría un paciente.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
};
