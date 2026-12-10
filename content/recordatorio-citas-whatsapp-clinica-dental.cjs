// /recordatorio-citas-whatsapp-clinica-dental · target search: "recordatorio de citas por WhatsApp", "pacientes que no acuden",
// "reducir ausencias clínica dental", "cómo enviar recordatorios gratis por WhatsApp"
// Sofía sends the reminders for the clinics that use AgendaDental24/7 (the user, 2026-12-10); the others send them themselves,
// and the page tells them how. Sofía sends two: 24 hours and 2 hours before the appointment (the user, 2026-12-10).
// (api/_prompt.js still tells the demo not to promise reminders: the demo clinic doesn't exist and sends none.)
// The hero is a reminder writer: it builds the message of template 12 (/mensajes-whatsapp-clinica-dental) and opens
// wa.me with it. Nothing typed leaves the browser; the button is a <button>, not a wa.me link, so it is not counted as a
// click on our own WhatsApp (site-config.js counts a[href^="https://wa.me"]). Build: node scripts/build-pages.cjs
const D = { name: "Ana", day: "mañana", time: "17:30", clinic: "Dental Sonrisa" };
const msgUsted = (d) => `Hola, ${d.name}. Le recordamos su cita en ${d.clinic} ${d.day} a las ${d.time}. Si no puede venir, contéstenos y le buscamos otro hueco.`;

module.exports = {
  order: 13,
  updated: "2026-12-10",
  title: "Recordatorio de citas por WhatsApp · AgendaDental24/7",
  description: "Cómo enviar el recordatorio de cita por WhatsApp en una clínica dental: gratis desde WhatsApp Business o automático, qué escribir y qué dicen los estudios sobre ausencias.",
  nav: "Recordatorio de citas por WhatsApp",
  blurb: "Cómo enviar el recordatorio de la cita gratis desde WhatsApp Business o de forma automática, con un generador del mensaje.",
  h1: "Recordatorio de citas por WhatsApp: cómo enviarlo para que menos pacientes falten",
  lead: "Un recordatorio corto, con una salida fácil para cambiar la cita, hace que más pacientes vengan o avisen a tiempo. Aquí tienes qué escribir, cómo enviarlo gratis desde WhatsApp Business y cuándo compensa automatizarlo.",
  related: ["mensajes-whatsapp-clinica-dental", "whatsapp-clinica-dental", "citas-fuera-de-horario-clinica-dental"],
  hero: `<form class="g-tool" id="rec" aria-labelledby="rec-t" novalidate>
        <p class="g-tool__title" id="rec-t">Escribe el recordatorio en diez segundos</p>
        <div class="g-field g-pair">
          <div><label class="g-label" for="r-name">Paciente</label><input class="g-input" type="text" id="r-name" value="${D.name}" autocomplete="off" maxlength="60"></div>
          <div><label class="g-label" for="r-clinic">Tu clínica</label><input class="g-input" type="text" id="r-clinic" value="${D.clinic}" autocomplete="organization" maxlength="60"></div>
        </div>
        <div class="g-field g-pair">
          <div><label class="g-label" for="r-day">Día</label><input class="g-input" type="text" id="r-day" value="${D.day}" autocomplete="off" maxlength="40"></div>
          <div><label class="g-label" for="r-time">Hora</label><input class="g-input" type="text" id="r-time" value="${D.time}" autocomplete="off" maxlength="10" inputmode="numeric"></div>
        </div>
        <div class="g-field">
          <label class="g-label" for="r-tel">Móvil del paciente<small>Opcional: así se abre su chat con el mensaje ya escrito</small></label>
          <input class="g-input" type="tel" id="r-tel" placeholder="612 345 678" autocomplete="off" maxlength="20" inputmode="tel">
        </div>
        <div class="g-field">
          <div class="g-field__top"><span class="g-label" id="r-trato-l">Trato</span><div class="g-seg" role="radiogroup" aria-labelledby="r-trato-l"><label><input type="radio" name="r-trato" value="usted" checked><span>De usted</span></label><label><input type="radio" name="r-trato" value="tu"><span>De tú</span></label></div></div>
        </div>
        <p class="g-tool__msg" id="r-msg">${msgUsted(D)}</p>
        <div class="g-tool__actions">
          <button class="g-btn g-btn--primary" type="button" id="r-open"><img src="/assets/icons/whatsapp.svg" alt="" width="20" height="20">Abrir en WhatsApp</button>
          <button class="g-tpl__copy" type="button" id="r-copy">Copiar</button>
        </div>
        <p class="g-tool__note">Lo que escribes aquí no se guarda ni se envía a ningún sitio: el botón abre WhatsApp con el mensaje listo y lo envías tú.</p>
      </form>`,
  script: `
(() => {
  const f = document.getElementById('rec');
  if (!f) return;
  const $ = (id) => document.getElementById(id);
  const val = (id, def) => ($(id).value.trim() || def);
  const message = () => {
    const name = val('r-name', '[nombre]'), day = val('r-day', '[mañana]'), time = val('r-time', '[17:30]'), clinic = val('r-clinic', '[clínica]');
    const tu = (f.querySelector('input[name="r-trato"]:checked') || {}).value === 'tu';
    return tu
      ? 'Hola, ' + name + '. Te recordamos tu cita en ' + clinic + ' ' + day + ' a las ' + time + '. Si no puedes venir, contéstanos y te buscamos otro hueco.'
      : 'Hola, ' + name + '. Le recordamos su cita en ' + clinic + ' ' + day + ' a las ' + time + '. Si no puede venir, contéstenos y le buscamos otro hueco.';
  };
  // a Spanish mobile written with or without +34 / 0034, spaces or dashes: 34 + its 9 digits; anything else with 10+ digits as written
  const phone = () => {
    let d = $('r-tel').value.replace(/\\D/g, '');
    if (d.startsWith('0034')) d = d.slice(2);
    if (d.length === 9) d = '34' + d;
    return d.length >= 11 ? d : '';
  };
  const run = () => { $('r-msg').textContent = message(); };
  f.addEventListener('input', run);
  f.addEventListener('change', run);
  f.addEventListener('submit', (e) => e.preventDefault());
  $('r-open').addEventListener('click', () => {
    window.open('https://wa.me/' + phone() + '?text=' + encodeURIComponent(message()), '_blank', 'noopener');
  });
  const copy = $('r-copy');
  copy.addEventListener('click', async () => {
    const text = message();
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(t); t.select(); try { ok = document.execCommand('copy'); } catch (e2) {} t.remove();
    }
    copy.textContent = ok ? 'Copiado' : 'Selecciónalo y cópialo';
    copy.classList.toggle('is-done', ok);
    clearTimeout(copy._t); copy._t = setTimeout(() => { copy.textContent = 'Copiar'; copy.classList.remove('is-done'); }, 1800);
  });
  run();
})();
`,
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>El recordatorio que funciona es corto y deja contestar para cambiar la cita, y dos funcionan mejor que uno: unos días antes y la tarde anterior. Desde la app de WhatsApp Business se envía gratis, uno a uno. Para que salga solo hace falta el programa de gestión de la clínica o la API de WhatsApp, que Meta cobra por mensaje. Si tu clínica usa AgendaDental24/7, los envía Sofía por ti: uno 24 horas antes de la cita y otro 2 horas antes.</p>
</div>

<h2 id="estudios">¿Sirven de algo los recordatorios?</h2>
<p>Sí, y es de lo poco en lo que los estudios coinciden. La revisión Cochrane sobre recordatorios por mensaje al móvil reunió 8 ensayos con 6.615 pacientes de consultas médicas:</p>
<blockquote class="g-quote">
  <p>Con un SMS de recordatorio acudió a la cita el 78,6 % de los pacientes, frente al 67,8 % de los que no recibieron ninguno. Recordar por SMS funcionó igual que llamar por teléfono y, en los dos estudios que lo midieron, costó menos por cada paciente que acudió.</p>
  <footer>Gurol-Urganci I. y otros, <a href="https://doi.org/10.1002/14651858.CD007458.pub3" rel="noopener">«Mobile phone messaging reminders for attendance at healthcare appointments»</a>, Cochrane Database of Systematic Reviews, 2013. Calidad de la evidencia: moderada.</footer>
</blockquote>
<p>En odontología, la revisión más completa es de pacientes de ortodoncia: 14 ensayos con 2.078 pacientes. Con recordatorio, por SMS, carta, llamada automática o app, faltaron a la cita menos de la mitad de veces que sin él (<a href="https://doi.org/10.1093/ejo/cjy045" rel="noopener">Mohammed H. y otros, European Journal of Orthodontics, 2019</a>).</p>
<p>Y lo que los estudios no dicen:</p>
<ul>
  <li><strong>No siempre funciona igual.</strong> En algunos ensayos, en clínicas concretas, el SMS no redujo las ausencias. Un recordatorio ayuda; no hace milagros.</li>
  <li><strong>De WhatsApp, en concreto, aún no hay ensayos publicados en clínicas dentales.</strong> Los estudios son de SMS, cartas y llamadas. WhatsApp es el mismo mensaje, en el sitio donde tus pacientes ya te escriben.</li>
  <li><strong>No hay una cifra fiable de cuántos pacientes faltan en las clínicas de España.</strong> Por eso no te damos ninguna: cuenta las tuyas un mes y lo sabrás.</li>
</ul>
<h3>¿Cuándo enviarlo?</h3>
<p>Los estudios no encuentran diferencias claras entre enviarlo uno, dos o tres días antes (<a href="https://doi.org/10.1111/j.1475-6773.2011.01342.x" rel="noopener">Guy R. y otros, Health Services Research, 2012</a>). Lo que sí ayuda es enviar dos. En un ensayo con 54.066 pacientes de atención primaria en Estados Unidos, faltó el 5,8 % con un recordatorio tres días antes, el 5,3 % con uno el día antes y el 4,4 % con los dos (<a href="https://www.ajmc.com/view/optimizing-number-and-timing-of-appointment-reminders-a-randomized-trial" rel="noopener">Steiner J. F. y otros, American Journal of Managed Care, 2018</a>).</p>
<p>Para una clínica dental, una pauta sencilla: uno unos días antes y otro la tarde anterior.</p>

<h2 id="como-hacerlo">¿Cómo hacer un recordatorio por WhatsApp?</h2>
<p>Un buen recordatorio de cita cabe en dos frases y lleva cinco cosas:</p>
<ol>
  <li><strong>El nombre del paciente</strong>, para que sepa que es para él y no un mensaje masivo.</li>
  <li><strong>El nombre de la clínica</strong>, aunque te tenga guardado: puede que lo lea en la pantalla bloqueada.</li>
  <li><strong>El día y la hora</strong>, escritos como se dicen: «mañana a las 17:30», «el jueves 12 a las 10:00».</li>
  <li><strong>Una salida fácil para cambiarla.</strong> «Si no puede venir, contéstenos y le buscamos otro hueco.» Quien puede cambiarla con una respuesta avisa; quien tiene que llamar en horario, a menudo no.</li>
  <li><strong>Nada sobre su salud.</strong> Mejor «su cita» que «su endodoncia»: el mensaje puede verse en la pantalla del móvil y lo puede leer cualquiera que esté al lado.</li>
</ol>
<p>Así queda, de usted:</p>
<p class="g-wa">{{wa}}<span><small>El día antes · recordatorio</small>Hola, Ana. Le recordamos su cita en Dental Sonrisa mañana a las 17:30. Si no puede venir, contéstenos y le buscamos otro hueco.</span></p>
<p>Puedes escribirlo con tus datos en el generador de arriba, o copiarlo con el resto de mensajes en las <a href="/mensajes-whatsapp-clinica-dental">plantillas de WhatsApp para clínicas dentales</a>.</p>

<h2 id="gratis">¿Cómo enviar recordatorios gratis por WhatsApp?</h2>
<p>Con la app de WhatsApp Business, que es gratuita, y un poco de método. Enviar un mensaje desde la app no cuesta nada; lo que cuesta es el rato de alguien del equipo.</p>
<ol class="g-steps">
  <li><span><b>Guarda el recordatorio como respuesta rápida.</b> Con un atajo como «/recordatorio». Luego, en cualquier chat, escribes «/» y lo eliges de la lista.</span></li>
  <li><span><b>Cada tarde, abre la agenda del día siguiente.</b> Siempre a la misma hora, para que no dependa de que alguien se acuerde.</span></li>
  <li><span><b>Abre el chat de cada paciente y pega el recordatorio.</b> Cambia el nombre y la hora. Si no tienes su número guardado, el generador de arriba te abre su chat con el mensaje ya escrito.</span></li>
  <li><span><b>Mira las respuestas antes de cerrar.</b> Quien contesta «no puedo» te deja un hueco libre para mañana: ofrécele otro día y aprovecha el hueco para otro paciente.</span></li>
</ol>
<p>Una lista de difusión no sirve para esto: cada recordatorio lleva un nombre y una hora distintos. Y con veinte citas al día son veinte chats cada tarde: es gratis, pero no es poco.</p>
<p>Como con cualquier mensaje de la clínica, las normas de WhatsApp piden que el paciente te haya dado su número y haya aceptado recibir tus mensajes por WhatsApp (<a href="https://business.whatsapp.com/policy" rel="noopener">política de mensajería de WhatsApp Business</a>). Lo normal es preguntárselo al dar la cita.</p>

<h2 id="automatico">Recordatorios automáticos: el programa de la clínica o la API de WhatsApp</h2>
<p>Para que el recordatorio salga solo, sin que nadie abra un chat, hay tres caminos:</p>
<ul>
  <li><strong>El programa de gestión de la clínica.</strong> Muchos programas de gestión dental envían recordatorios por SMS o por WhatsApp a partir de la agenda. Si el tuyo lo trae, es lo más sencillo: el recordatorio sale de la misma agenda donde está la cita.</li>
  <li><strong>La API de WhatsApp</strong> (WhatsApp Business Platform), con un programa que la use. El recordatorio sale desde el número de la clínica como una plantilla aprobada por Meta, de la categoría «utilidad», y Meta cobra cada uno que llega: en España, 0,0166 € por mensaje, también si el paciente te ha escrito en las últimas 24 horas (tarifas de Meta vigentes desde el 1 de octubre de 2026, <a href="https://developers.facebook.com/docs/whatsapp/pricing" rel="noopener">según su página de precios</a>).</li>
  <li><strong>Sofía, si tu clínica usa AgendaDental24/7.</strong> Envía ella dos recordatorios a cada paciente por WhatsApp, desde el WhatsApp de tu clínica: 24 horas antes de la cita y 2 horas antes. Te lo contamos <a href="#sofia">más abajo</a>.</li>
</ul>
<p>Ejemplo: 300 recordatorios al mes por la API son 300 × 0,0166 € = 4,98 € al mes en mensajes de Meta, más lo que cobre el programa o el proveedor que los envía. Qué es gratis y qué no en la API, y cómo se consigue, lo contamos en <a href="/whatsapp-business-api-clinica-dental">WhatsApp Business o API</a>.</p>
<p>La app de WhatsApp Business también deja programar envíos de pago, los mensajes de marketing, y Meta menciona entre sus usos los recordatorios de citas. Pero son envíos a un grupo de clientes a una hora, no un recordatorio que sale solo para cada cita, y Meta dice que solo están disponibles en algunos países (<a href="https://faq.whatsapp.com/652901706468344/" rel="noopener">ayuda de WhatsApp</a>).</p>

<h2 id="aplicacion-gratuita">¿Cuál es la mejor aplicación gratuita para recordar citas?</h2>
<p>Para una clínica dental, la mejor suele ser la que ya tienes:</p>
<ul>
  <li><strong>WhatsApp Business</strong>, si envías los recordatorios a mano. Es gratis, y el paciente lo recibe donde ya te escribe.</li>
  <li><strong>Tu programa de gestión</strong>, si ya trae recordatorios. Actívalos ahí: salen de la misma agenda donde está la cita, y nadie tiene que copiar nombres ni horas. Pregunta a tu proveedor si los envía por SMS o por WhatsApp y si tienen coste.</li>
</ul>
<p>Las apps de recordatorios del móvil, como la alarma o el calendario, sirven para que te acuerdes tú, no para avisar al paciente. Y cuidado con las apps que te piden subir la lista de pacientes: son datos de tus pacientes, y quien los trate por cuenta de tu clínica tiene que firmar con ella un contrato de encargo del tratamiento (artículo 28 del RGPD).</p>

<h2 id="sofia">Si usas Sofía, los recordatorios los envía ella</h2>
<p>Si tu clínica usa AgendaDental24/7, no tienes que enviar los recordatorios: Sofía envía dos a cada paciente por WhatsApp, desde el WhatsApp de tu clínica, y nadie del equipo tiene que abrir veinte chats cada tarde.</p>
<ul>
  <li><strong>24 horas antes de la cita</strong>, para que quien no puede venir tenga tiempo de avisar y el hueco se pueda dar a otro paciente.</li>
  <li><strong>2 horas antes</strong>, para que no se le olvide en el último momento.</li>
</ul>
<p>Si no usas AgendaDental24/7, el recordatorio lo envía tu clínica, por cualquiera de los caminos de esta página.</p>
<p>Y antes del recordatorio, Sofía hace que la cita nazca bien. Contesta en menos de un minuto al paciente que escribe, le ofrece dos huecos concretos de tu agenda y, antes de reservar, le confirma todos los datos en un solo mensaje:</p>
<p class="g-wa">{{wa}}<span><small>Al dar la cita · confirmación de Sofía</small>Le confirmo: María López, limpieza, primera visita. Teléfono: 612 345 678. Jueves 12 a las 17:00. ¿Es correcto?</span></p>
<p>Si algo no cuadra, el paciente lo corrige ahí mismo. Después, la cita queda en tu agenda con el nombre, el teléfono y el motivo, y te llega un aviso con los datos del paciente.</p>

<div class="g-inline-cta">
  <b>Pide una cita a Sofía</b>
  <p>En la demo le escribes como un paciente: mira cómo te ofrece los huecos y cómo te confirma la cita.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿Cuándo hay que enviar el recordatorio de la cita?",
      a: "Los estudios no encuentran diferencias claras entre uno, dos o tres días antes, pero sí que dos recordatorios funcionan mejor que uno. Una pauta sencilla: uno unos días antes y otro la tarde anterior.",
    },
    {
      q: "¿Cuánto cuesta enviar recordatorios por WhatsApp?",
      a: "Desde la app de WhatsApp Business, nada: los envías a mano. Por la API de WhatsApp, Meta cobra cada recordatorio entregado como mensaje de utilidad: 0,0166 € en España, con las tarifas vigentes desde el 1 de octubre de 2026, más lo que cobre el programa que los envía.",
    },
    {
      q: "¿Hace falta el permiso del paciente para enviarle recordatorios por WhatsApp?",
      a: "Las normas de WhatsApp piden que el paciente te haya dado su número y haya aceptado recibir tus mensajes por WhatsApp. Lo más sencillo es preguntárselo al dar la cita.",
    },
    {
      q: "¿Qué hago si el paciente contesta que no puede venir?",
      a: "Contéstale cuanto antes con dos huecos concretos, por ejemplo «¿el martes a las 10:00 o el jueves a las 17:30?», y aprovecha el hueco que deja para otro paciente.",
    },
    {
      q: "¿Sofía envía recordatorios de cita?",
      a: "Sí, si tu clínica usa AgendaDental24/7: Sofía envía dos recordatorios a cada paciente por WhatsApp, desde el WhatsApp de tu clínica, 24 horas antes de la cita y 2 horas antes. Además les contesta en WhatsApp, Instagram y Messenger, les da la cita en tu agenda y se la confirma en un solo mensaje. Si no usas AgendaDental24/7, el recordatorio lo envía la clínica: a mano desde WhatsApp Business, desde su programa de gestión o por la API.",
    },
  ],
};
