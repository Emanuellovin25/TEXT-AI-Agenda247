// /calculadora-citas-perdidas · target search: "cuántos pacientes pierde una clínica dental", "calculadora pacientes perdidos dentista"
// The calculator sits in the hero (hero) and runs on its own script (script). The numbers written in the HTML are the
// defaults' result, so a crawler or a visitor without JavaScript reads a whole sum.
// Formula: waiting a month = messages a day × days a week × 52/12 (rounded); lost = waiting × (out of 10) / 10 (rounded);
// money = lost × value. The demo's own sum (api/_tools.js, calcular_perdidas) counts every waiting message as lost, 5 days a week.
// Build: node scripts/build-pages.cjs
const D = { msgs: 3, days: 5, share: 3, value: 300 };
const waiting = Math.round(D.msgs * D.days * 52 / 12);
const lost = Math.round(waiting * D.share / 10);
const eur = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";
const days = [5, 6, 7].map((d) => `<label><input type="radio" name="c-days" value="${d}"${d === D.days ? " checked" : ""}><span>${d}</span></label>`).join("");

module.exports = {
  order: 6,
  updated: "2026-12-10",
  title: "Calculadora de pacientes perdidos · AgendaDental24/7",
  description: "Calcula cuántos pacientes y cuánto dinero pierde tu clínica dental cada mes por los mensajes de WhatsApp, Instagram y formularios que no se contestan a tiempo.",
  nav: "Calculadora de pacientes perdidos",
  blurb: "Cuántos pacientes y cuánto dinero se van cada mes por los mensajes que esperan demasiado, con tus números.",
  h1: "Calculadora: ¿cuántos pacientes pierde tu clínica dental por contestar tarde?",
  lead: "Pon cuántos mensajes al día esperan demasiado, cuántos de esos pacientes acaban en otra clínica y lo que te deja un paciente. La cuenta sale sola, con tus números.",
  hero: `<form class="g-tool" id="calc" aria-labelledby="calc-t" novalidate>
        <p class="g-tool__title" id="calc-t">Haz la cuenta con tus números</p>
        <div class="g-field">
          <div class="g-field__top"><label for="c-msgs">Mensajes al día que esperan más de 5 minutos<small>WhatsApp, Instagram, Messenger y formularios</small></label><output class="g-field__val" id="c-msgs-v" for="c-msgs">${D.msgs}</output></div>
          <input type="range" id="c-msgs" min="1" max="20" step="1" value="${D.msgs}">
        </div>
        <div class="g-field">
          <div class="g-field__top"><span class="g-label" id="c-days-l">Días a la semana que te escriben</span><div class="g-seg" role="radiogroup" aria-labelledby="c-days-l">${days}</div></div>
        </div>
        <div class="g-field">
          <div class="g-field__top"><label for="c-share">De cada 10, cuántos acaban en otra clínica<small>Tu estimación</small></label><output class="g-field__val" id="c-share-v" for="c-share">${D.share}</output></div>
          <input type="range" id="c-share" min="1" max="10" step="1" value="${D.share}">
        </div>
        <div class="g-field">
          <div class="g-field__top"><label for="c-value">Lo que te deja de media un paciente<small>Su primer tratamiento, más o menos</small></label><span class="g-money"><input type="number" id="c-value" inputmode="numeric" min="0" max="100000" step="50" value="${D.value}"><span aria-hidden="true">€</span></span></div>
        </div>
        <div class="g-result">
          <span class="g-result__label">Pacientes que se van a otra clínica, al mes</span>
          <b class="g-result__big" id="c-lost">${lost}</b>
          <p class="g-result__row"><span><b id="c-month">${eur(lost * D.value)}</b> al mes</span><span><b id="c-year">${eur(lost * D.value * 12)}</b> al año</span></p>
          <p class="g-result__how" id="c-how">${D.msgs} mensajes al día × ${D.days} días × 4,3 semanas = ${waiting} al mes que esperan. Si ${D.share} de cada 10 se van, son ${lost} pacientes.</p>
          <p class="visually-hidden" id="c-live" aria-live="polite"></p>
        </div>
      </form>`,
  script: `
(() => {
  const f = document.getElementById('calc');
  if (!f) return;
  const $ = (id) => document.getElementById(id);
  const eur = (n) => String(Math.round(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g, '.') + ' €';
  let t;
  const run = () => {
    const msgs = +$('c-msgs').value, share = +$('c-share').value;
    const days = +(f.querySelector('input[name="c-days"]:checked') || { value: 5 }).value;
    const value = Math.max(0, Math.min(100000, +$('c-value').value || 0));
    const waiting = Math.round(msgs * days * 52 / 12);
    const lost = Math.round(waiting * share / 10);
    $('c-msgs-v').textContent = msgs;
    $('c-share-v').textContent = share;
    $('c-lost').textContent = lost;
    $('c-month').textContent = eur(lost * value);
    $('c-year').textContent = eur(lost * value * 12);
    $('c-how').textContent = msgs + (msgs === 1 ? ' mensaje' : ' mensajes') + ' al día × ' + days + ' días × 4,3 semanas = ' + waiting + ' al mes que esperan. Si ' + share + ' de cada 10 se van, son ' + lost + (lost === 1 ? ' paciente.' : ' pacientes.');
    clearTimeout(t);
    t = setTimeout(() => { $('c-live').textContent = lost + ' pacientes al mes, ' + eur(lost * value) + ' al mes, ' + eur(lost * value * 12) + ' al año.'; }, 600);
  };
  f.addEventListener('input', run);
  f.addEventListener('change', run);
  f.addEventListener('submit', (e) => e.preventDefault());
  run();
})();
`,
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>Esta calculadora estima cuántos pacientes y cuánto dinero se van cada mes a otras clínicas por los mensajes que tu clínica no contesta a tiempo. No es una cifra exacta: es tu cuenta, con tus números, para saber de qué tamaño es el problema.</p>
</div>

<h2 id="como-rellenar">Cómo rellenar cada dato</h2>
<h3>Mensajes al día que esperan más de 5 minutos</h3>
<p>Repasa una semana de mensajes en tu WhatsApp, tu Instagram y tu Messenger, y los formularios de tus anuncios y de tu web. Cuenta los que tardaron más de cinco minutos en recibir respuesta, sin olvidar los que llegaron de noche, en fin de semana o mientras estabas en consulta. Divide el total entre los días de esa semana en los que te escribieron.</p>
<h3>Días a la semana que te escriben</h3>
<p>Los pacientes escriben también el sábado y el domingo. Si en la semana que has repasado te llegaron mensajes todos los días, elige 7.</p>
<h3>De cada 10, cuántos acaban en otra clínica</h3>
<p>No todo el que espera se va: unos vuelven a escribir, otros llaman. Pero otros piden cita en la primera clínica que les contesta y no vuelves a saber de ellos. Si no lo sabes, empieza por una cifra prudente y mira cómo cambia la cuenta.</p>
<h3>Lo que te deja de media un paciente</h3>
<p>Lo que factura de media un paciente nuevo en su primer tratamiento. Una limpieza deja poco; un implante o una ortodoncia, mucho más: haz la media de lo que entra por paciente. Si quieres afinar, usa lo que te deja en un año.</p>

<h2 id="formula">La fórmula</h2>
<p>La calculadora hace tres multiplicaciones, sin nada escondido:</p>
<dl class="g-calc">
  <div><dt>Mensajes al mes que esperan</dt><dd>mensajes al día ×&nbsp;días ×&nbsp;4,3&nbsp;semanas</dd></div>
  <div><dt>Pacientes que se van</dt><dd>mensajes que esperan ×&nbsp;(de cada 10)&nbsp;÷&nbsp;10</dd></div>
  <div><dt>Dinero al mes</dt><dd>pacientes que se van ×&nbsp;lo que deja uno</dd></div>
</dl>
<p>Con los números que trae puestos: 3 mensajes al día, 5 días a la semana, 3 de cada 10 y 300 € por paciente, salen ${waiting} mensajes al mes que esperan, ${lost} pacientes que se van y ${eur(lost * D.value)} al mes.</p>

<h2 id="cinco-minutos">Por qué cinco minutos</h2>
<p>Porque en cinco minutos quien te ha escrito sigue con el móvil en la mano. Al cabo de una hora ya está en otra cosa, o escribiendo a otra clínica. Hay un estudio conocido sobre el tiempo de respuesta, publicado en Harvard Business Review; lo resumimos en <a href="/leads-clinica-dental">leads de Facebook e Instagram Ads</a>.</p>

<h2 id="como-bajarla">Cómo bajar la cifra</h2>
<ul>
  <li><strong>Contesta en minutos, también fuera de horario.</strong> Es la parte de la cuenta que más pesa: <a href="/citas-fuera-de-horario-clinica-dental">citas fuera de horario</a>.</li>
  <li><strong>Ofrece dos huecos concretos en el primer mensaje.</strong> Cuanto antes tenga el paciente una cita delante, menos sigue buscando.</li>
  <li><strong>Vuelve a escribir a quien no reserva.</strong> Un mensaje corto con un hueco concreto recupera a parte de los que dudan.</li>
  <li><strong>No dejes Instagram para el final del día.</strong> El «¿precio?» también es un paciente: <a href="/instagram-clinica-dental">mensajes de Instagram</a>.</li>
</ul>
<p>Sofía hace las cuatro cosas en cada conversación: contesta en menos de un minuto, ofrece dos huecos de tu agenda, vuelve a escribir a quien no llega a reservar y atiende WhatsApp, Instagram y Messenger por igual.</p>

<h2 id="demo">La misma cuenta, en la demo</h2>
<p>Al final de la demo, Sofía te pregunta cuántos pacientes al día te escriben y esperan más de dos minutos y cuánto vale un paciente, y hace la cuenta contigo. Es más directa que esta: cuenta como perdidos todos los que esperan, cinco días a la semana.</p>

<div class="g-inline-cta">
  <b>Haz la cuenta con Sofía</b>
  <p>Escríbele como un paciente y, al final, te pregunta por tus números.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿Cómo sé cuántos mensajes esperan demasiado?",
      a: "Repasa una semana de tu WhatsApp, Instagram y Messenger y de los formularios de tus anuncios, cuenta los que tardaron más de cinco minutos en recibir respuesta y divide entre los días en los que te escribieron.",
    },
    {
      q: "¿Qué pongo como valor de un paciente?",
      a: "Lo que te deja de media un paciente nuevo en su primer tratamiento. Si quieres afinar, lo que factura en un año. Si no lo tienes claro, empieza por una cifra prudente.",
    },
    {
      q: "¿Por qué «de cada 10» y no todos los que esperan?",
      a: "Porque no todo el que espera se va: algunos vuelven a escribir o llaman. Pon cuántos crees que acaban en otra clínica; la cuenta sale con tu estimación.",
    },
    {
      q: "¿Guardáis los números que pongo?",
      a: "No. La cuenta se hace en tu navegador y no se envía a ningún sitio.",
    },
  ],
};
