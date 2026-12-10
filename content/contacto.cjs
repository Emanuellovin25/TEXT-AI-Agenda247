// /contacto · how to reach us. Opened from "Contacto" in the menu at the top of every page.
// The WhatsApp number and the email come from site-config.js ({{wanumber}}, {{wahref}}, {{email}}); the company's details are
// the ones in aviso-legal.html: change both together. Build: node scripts/build-pages.cjs
module.exports = {
  listed: false,
  order: 92,
  updated: "2026-12-10",
  schemaType: "ContactPage",
  ogType: "website",
  meta: false,
  related: false,
  title: "Contacto · AgendaDental24/7",
  description: "Habla con AgendaDental24/7: escríbenos por WhatsApp o por correo, prueba la demo con Sofía o reserva desde ella una llamada de 15 minutos con el creador del sistema.",
  nav: "Contacto",
  h1: "Contacto: hablemos de tu clínica",
  lead: "Escríbenos por WhatsApp o por correo y te contamos cómo funcionaría Sofía en tu clínica y cuánto cuesta. Si prefieres verla antes, pruébala en la demo.",
  closeTitle: "¿Hablamos?",
  closeText: "Escríbenos por WhatsApp, o escríbele antes a Sofía como lo haría uno de tus pacientes y mira cuánto tarda en contestarte y darte cita.",
  body: `
<h2 id="escribenos">Escríbenos</h2>
<div class="g-cards">
  <a class="g-card" href="{{wahref}}" data-link="whatsapp">
    <b>WhatsApp</b>
    <span>{{wanumber}}. Cuéntanos cómo es tu clínica y te explicamos cómo funcionaría Sofía y cuánto cuesta.</span>
    <i>Abrir WhatsApp{{arrow}}</i>
  </a>
  <a class="g-card" href="mailto:{{email}}" data-link="email">
    <b>Correo</b>
    <span>{{email}}</span>
    <i>Escribir un correo{{arrow}}</i>
  </a>
  <a class="g-card g-card--demo" href="/demo">
    <b>Prueba la demo</b>
    <span>Escríbele a Sofía como un paciente. Al final, si te interesa, te propone una llamada de 15 minutos con el creador del sistema.</span>
    <i>Abrir la demo{{arrow}}</i>
  </a>
</div>

<h2 id="paciente">¿Eres paciente?</h2>
<p>La clínica Dental Sonrisa de la demo es de ejemplo: no existe, y las citas que se dan en la demo no son reales. Para pedir cita, escribe a tu clínica.</p>

<h2 id="empresa">Quién está detrás</h2>
<p>AgendaDental24/7 es el nombre comercial con el que REFLUXE LOIAL SRL, una sociedad rumana, presta su servicio de recepcionista virtual para clínicas dentales.</p>
<div class="g-table">
  <table>
    <caption>Datos de la empresa</caption>
    <tbody>
      <tr><th scope="row">Titular</th><td>REFLUXE LOIAL SRL</td></tr>
      <tr><th scope="row">Nombre comercial</th><td>AgendaDental24/7</td></tr>
      <tr><th scope="row">CUI</th><td>49608591 (código de identificación fiscal rumano)</td></tr>
      <tr><th scope="row">Registro</th><td>Registro Mercantil de Rumanía (ONRC), n.º J2024000274049</td></tr>
      <tr><th scope="row">Domicilio social</th><td>Strada Atelierelor, Moinești, județul Bacău (Rumanía)</td></tr>
      <tr><th scope="row">Correo</th><td><a href="mailto:{{email}}" data-link="email">{{email}}</a></td></tr>
      <tr><th scope="row">WhatsApp</th><td><a href="{{wahref}}" data-link="whatsapp">{{wanumber}}</a></td></tr>
    </tbody>
  </table>
</div>
<p>Más en el <a href="/aviso-legal">aviso legal</a> y en la <a href="/privacidad">política de privacidad</a>.</p>
`,
};
