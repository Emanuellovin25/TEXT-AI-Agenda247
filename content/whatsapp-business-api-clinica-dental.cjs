// /whatsapp-business-api-clinica-dental · target search: "WhatsApp Business API precio", "cómo funciona la API de WhatsApp",
// "cómo obtener la API de WhatsApp Business", "diferencia entre WhatsApp Business y la API"
// Meta's prices are copied from Meta's own pages on the day written (sources and date in the text): check them again
// before changing "updated". Nothing here says who pays Meta's messages when a clinic uses Sofía (the site doesn't say).
// Build: node scripts/build-pages.cjs
// Meta, "Pricing on the WhatsApp Business Platform" (updated 2 Dec 2026) and its EUR rate card effective 1 Oct 2026, row Spain.
// The rate card effective 1 Jan 2027 keeps the same figures for Spain.
const P = { marketing: "0,0585 €", utility: "0,0166 €", auth: "0,0166 €", service: "0,0166 €", since: "1 de octubre de 2026" };
const SRC = '<a href="https://developers.facebook.com/docs/whatsapp/pricing" rel="noopener">precios de la WhatsApp Business Platform</a>';

module.exports = {
  order: 12,
  updated: "2026-12-10",
  title: "WhatsApp Business API: precio y diferencias · AgendaDental24/7",
  description: "WhatsApp Business o la API para una clínica dental: en qué se diferencian, cuánto cobra Meta por mensaje en España, qué es gratis y cómo se consigue la API.",
  nav: "WhatsApp Business o API",
  blurb: "La app gratis o la API de pago: en qué se diferencian, cuánto cobra Meta en España y qué necesita de verdad una clínica.",
  h1: "WhatsApp Business o la API: qué necesita una clínica dental y cuánto cuesta",
  lead: "La app de WhatsApp Business es gratis y sirve cuando contesta una persona. La API es lo que hace falta para conectar un programa o una inteligencia artificial al WhatsApp de la clínica, y Meta la cobra por mensaje. Aquí tienes las diferencias, los precios de Meta para España y lo que necesita de verdad una clínica.",
  related: ["whatsapp-clinica-dental", "chatbot-clinica-dental", "recordatorio-citas-whatsapp-clinica-dental"],
  chat: {
    alt: "Conversación de ejemplo en WhatsApp a las 20:47: un paciente pregunta cuánto cuesta un empaste y Sofía, de Dental Sonrisa, le dice que está desde 60 €, le pregunta si es su primera visita y, al saber que sí, le cuenta que es gratuita y le pregunta qué día le viene bien.",
    caption: `Ejemplo: el paciente escribe primero. Lo que se le contesta en las 24 horas siguientes son mensajes de servicio: Meta no cobra los 1.000 primeros de cada mes por número y, a partir de ahí, cobra ${P.service} cada uno en España.`,
    messages: [
      { from: "patient", time: "20:47", text: "Hola, ¿cuánto cuesta un empaste?" },
      { from: "sofia", time: "20:47", text: "Hola, buenas tardes 🙂" },
      { from: "sofia", time: "20:47", text: "El empaste está desde 60 €" },
      { from: "sofia", time: "20:47", text: "¿Ya es paciente de la clínica o sería su primera visita?" },
      { from: "patient", time: "20:48", text: "Primera vez" },
      { from: "sofia", time: "20:48", text: "La primera visita es gratuita e incluye radiografía digital" },
      { from: "sofia", time: "20:48", text: "¿Qué día le viene bien?" },
    ],
  },
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>La app de WhatsApp Business es gratis y basta si quien contesta es una persona. La API es lo que hace falta para conectar un programa o una inteligencia artificial al WhatsApp de la clínica. Meta no cobra el alta: cobra por mensaje entregado. En España, ${P.utility} un mensaje de utilidad, como un recordatorio, y ${P.marketing} uno de marketing. Las respuestas a quien te escribe son gratis hasta 1.000 al mes por número.</p>
</div>

<h2 id="diferencia">¿Qué diferencia hay entre WhatsApp Business y la API?</h2>
<p>Las dos son de Meta y las dos usan el número de tu clínica. La diferencia está en quién escribe: en la app, una persona con el móvil o el ordenador; con la API, un programa conectado al número.</p>
<div class="g-table">
  <table>
    <caption>La app de WhatsApp Business y la API, para una clínica dental</caption>
    <thead><tr><th scope="col"><span class="visually-hidden">Diferencia</span></th><th scope="col">App de WhatsApp Business</th><th scope="col">API (WhatsApp Business Platform)</th></tr></thead>
    <tbody>
      <tr><th scope="row">Qué es</th><td>Una app para el móvil y el ordenador</td><td>Una conexión para programas: se usa a través de uno, no tiene app propia para chatear</td></tr>
      <tr><th scope="row">Quién contesta</th><td>Una persona</td><td>Un programa, una inteligencia artificial o una persona desde ese programa</td></tr>
      <tr><th scope="row">Precio</th><td>Gratis</td><td>Meta cobra por mensaje entregado (más abajo, los precios de España)</td></tr>
      <tr><th scope="row">Respuestas automáticas</th><td>Bienvenida, ausencia y respuestas rápidas, con texto fijo</td><td>Las que haga el programa conectado: recordatorios que salen solos, un asistente que da citas…</td></tr>
      <tr><th scope="row">Escribir primero al paciente</th><td>Un mensaje normal, desde su chat</td><td>Solo con una plantilla aprobada por Meta</td></tr>
      <tr><th scope="row">Conectar la agenda o una IA</th><td>No</td><td>Sí</td></tr>
      <tr><th scope="row">Para empezar</th><td>Descargar la app</td><td>Una cuenta de empresa en Meta, un número y un método de pago, directamente o con un proveedor</td></tr>
    </tbody>
  </table>
</div>
<p>En las dos, las normas de WhatsApp piden lo mismo antes de escribir a alguien: que te haya dado su número y haya aceptado recibir tus mensajes por WhatsApp (<a href="https://business.whatsapp.com/policy" rel="noopener">política de mensajería de WhatsApp Business</a>).</p>

<h2 id="gratis">¿Es gratuita la API de WhatsApp Business?</h2>
<p>Darse de alta no cuesta nada: Meta no cobra por acceder a la plataforma directamente ni tiene cuota mensual. Lo que cobra es cada mensaje que la empresa envía y llega al paciente. Los mensajes que te mandan los pacientes no se pagan nunca.</p>
<p>Lo que no se cobra, a día de hoy:</p>
<ul>
  <li><strong>Los 1.000 primeros mensajes de servicio de cada mes, por número.</strong> Son las respuestas normales, sin plantilla, dentro de las 24 horas desde el último mensaje del paciente, las escriba una persona o un programa. Desde el mensaje 1.001 del mes, se pagan.</li>
  <li><strong>Todo, durante un máximo de 7 días, si el paciente llega desde un anuncio</strong> de los que abren un chat de WhatsApp y la clínica le contesta. Meta lo llama «free entry point».</li>
</ul>
<p>Todo lo demás se paga: los recordatorios y demás mensajes de utilidad, aunque se envíen dentro de las 24 horas; las campañas de marketing; los códigos de verificación, y las respuestas de servicio por encima de las 1.000 del mes. Hasta el 30 de septiembre de 2026, las respuestas de servicio eran gratis sin límite: si lees otra cosa, puede estar desactualizada.</p>
<p>Y si contratas la API a través de un proveedor, este cobra lo suyo aparte de lo que cobra Meta.</p>

<h2 id="precio">¿Cuánto cuesta la API de WhatsApp en España?</h2>
<p>Meta tiene un precio por mensaje para cada categoría y cada país, y España tiene el suyo. Estos son los precios en euros vigentes desde el ${P.since}, según la tabla de tarifas de Meta (${SRC}, consultada el 10 de diciembre de 2026). Para el 1 de enero de 2027 Meta ya ha publicado sus nuevas tarifas, y las de España no cambian.</p>
<div class="g-table">
  <table>
    <caption>Precio por mensaje entregado en España</caption>
    <thead><tr><th scope="col">Categoría</th><th scope="col">Para qué es, en una clínica</th><th scope="col">Precio</th></tr></thead>
    <tbody>
      <tr><th scope="row">Servicio</th><td>Contestar a quien te ha escrito, dentro de las 24 horas, sin plantilla</td><td>Gratis los 1.000 primeros del mes por número; después, ${P.service}</td></tr>
      <tr><th scope="row">Utilidad</th><td>Recordatorio o confirmación de una cita ya dada, con plantilla</td><td>${P.utility}</td></tr>
      <tr><th scope="row">Marketing</th><td>Promociones, campañas, invitar a volver a la clínica</td><td>${P.marketing}</td></tr>
      <tr><th scope="row">Autenticación</th><td>Códigos de verificación, por ejemplo para entrar en un área de pacientes</td><td>${P.auth}</td></tr>
    </tbody>
  </table>
</div>
<p>Qué es utilidad y qué es marketing no lo decide la clínica: Meta clasifica cada plantilla cuando la aprueba. Un recordatorio de una cita concreta es utilidad; un «hace tiempo que no te vemos» suele ser marketing.</p>
<h3>Un mes de ejemplo</h3>
<p>Una clínica que contesta 600 mensajes de pacientes al mes, envía 300 recordatorios y una campaña a 400 pacientes pagaría a Meta, con los precios de hoy:</p>
<dl class="g-calc">
  <div><dt>600 respuestas a pacientes</dt><dd>gratis (por debajo de 1.000)</dd></div>
  <div><dt>300 recordatorios</dt><dd>300 ×&nbsp;0,0166&nbsp;€ =&nbsp;4,98&nbsp;€</dd></div>
  <div><dt>Una campaña a 400 pacientes</dt><dd>400 ×&nbsp;0,0585&nbsp;€ =&nbsp;23,40&nbsp;€</dd></div>
  <div><dt>Total al mes, solo Meta</dt><dd>28,38&nbsp;€</dd></div>
</dl>
<p>Las cifras de mensajes son un ejemplo; cambia las tuyas. A eso se suma, si lo hay, lo que cobre el programa o el proveedor que envía los mensajes.</p>

<h2 id="como-conseguirla">¿Cómo conseguir la API de WhatsApp Business?</h2>
<p>Hay dos caminos, y los dos acaban en la misma API de Meta:</p>
<ul>
  <li><strong>Directamente con Meta.</strong> Sin coste de acceso, pero hace falta alguien técnico: se crea una app en el panel de desarrolladores de Meta, se conecta a una cuenta de empresa y se programa lo que hará con los mensajes.</li>
  <li><strong>Con un proveedor de soluciones de Meta</strong> (los llamados BSP o socios de soluciones). Te dan de alta, a menudo con su propio programa para leer y contestar, y cobran su cuota además de lo que cobra Meta.</li>
</ul>
<p>Por cualquiera de los dos caminos te van a pedir lo mismo:</p>
<ol class="g-steps">
  <li><span><b>Una cuenta de empresa en Meta.</b> Meta la llama portfolio empresarial; dentro va la cuenta de WhatsApp Business de la clínica.</span></li>
  <li><span><b>Un número de teléfono de la clínica.</b> Tiene que poder recibir una llamada o un SMS para verificarlo.</span></li>
  <li><span><b>El nombre que verán los pacientes.</b> Meta lo revisa según sus normas.</span></li>
  <li><span><b>Un método de pago.</b> Para los mensajes que se cobran. Si vas con un proveedor, a veces paga él y te lo factura.</span></li>
  <li><span><b>Plantillas aprobadas por Meta.</b> Una para cada mensaje que la clínica quiera enviar sin que el paciente le haya escrito antes: recordatorios, campañas…</span></li>
</ol>
<p>La verificación de la empresa no es obligatoria para empezar, pero sube los límites. Una cuenta nueva puede escribir primero a 250 personas distintas cada 24 horas; verificada, a 2.000, y el límite sigue subiendo solo si los mensajes se usan bien (<a href="https://developers.facebook.com/docs/whatsapp/messaging-limits" rel="noopener">límites de mensajes de Meta</a>). Para una clínica, 250 suele bastar al principio.</p>
<h3>¿Y el número que ya uso en la app?</h3>
<p>Antes, pasar un número a la API obligaba a dejar de usarlo en la app. Ahora Meta permite usar el mismo número en la app y en la API a la vez, también en España. Meta lo llama «coexistencia», y se activa a través de un proveedor. Tiene condiciones:</p>
<ul>
  <li>Se pueden traer los chats individuales de los últimos 6 meses, una sola vez, en las 24 horas siguientes a la conexión.</li>
  <li>En la app dejan de funcionar las listas de difusión, los mensajes temporales, los de ver una vez y la ubicación en tiempo real.</li>
  <li>El móvil con la app tiene que usarse: si pasa unos 14 días sin actividad, el número se desconecta.</li>
</ul>
<p>Los mensajes que envías desde la app siguen siendo gratis; los que salen por la API, se pagan según la tabla de arriba (<a href="https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users" rel="noopener">guía de Meta sobre la coexistencia</a>).</p>

<h2 id="que-necesita">¿Qué necesita de verdad una clínica dental?</h2>
<p>Depende de quién contesta y de qué quieres que pase solo:</p>
<ul>
  <li><strong>Si tú o tu recepcionista contestáis a tiempo</strong>, la app basta. Usa el mensaje de bienvenida, el de ausencia y las respuestas rápidas; tienes cómo configurarlos en <a href="/whatsapp-clinica-dental#respuesta-automatica">WhatsApp para clínicas dentales</a> y mensajes listos para copiar en las <a href="/mensajes-whatsapp-clinica-dental">plantillas de WhatsApp</a>.</li>
  <li><strong>Si quieres que el recordatorio de la cita salga solo</strong>, mira primero tu programa de gestión: muchos ya lo envían. Si no, hace falta la API y un programa que la use. Lo contamos en <a href="/recordatorio-citas-whatsapp-clinica-dental">recordatorio de citas por WhatsApp</a>.</li>
  <li><strong>Si quieres que alguien conteste y dé la cita cuando no llegáis</strong>, de noche, en festivo o mientras estáis en consulta, hace falta la API y algo conectado a ella que entienda lo que escribe el paciente y tenga acceso a tu agenda.</li>
</ul>

<h2 id="sofia">Y si usas Sofía</h2>
<p>Sofía es eso último: una recepcionista virtual que contesta el WhatsApp, el Instagram y el Messenger de tu clínica en menos de un minuto y da la cita en tu agenda. No tienes que pelearte con la API: conectamos nosotros tus canales y el calendario donde ya das las citas.</p>
<p>Sofía escribe desde el WhatsApp de tu clínica: los pacientes ven el nombre de tu clínica, como en la demo, y la conversación queda en tu WhatsApp. Y también envía por ti los <a href="/recordatorio-citas-whatsapp-clinica-dental">recordatorios de cita</a>, 24 horas y 2 horas antes.</p>

<div class="g-inline-cta">
  <b>Escríbele al WhatsApp de la clínica de ejemplo</b>
  <p>Pregunta un precio o pide cita como lo haría un paciente y mira cuánto tarda Sofía en contestarte.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿Es gratuita la API de WhatsApp Business?",
      a: "El acceso, sí: Meta no cobra el alta ni una cuota. Cobra por mensaje entregado. Las respuestas a quien te ha escrito son gratis hasta 1.000 al mes por número; los recordatorios, las campañas y las respuestas por encima de esas 1.000 se pagan. Los mensajes que te envían los pacientes no se pagan nunca.",
    },
    {
      q: "¿Cuánto cuesta un mensaje de WhatsApp de la API en España?",
      a: "Con las tarifas de Meta vigentes desde el 1 de octubre de 2026: 0,0585 € un mensaje de marketing, 0,0166 € uno de utilidad o de autenticación, y 0,0166 € cada respuesta de servicio a partir de las 1.000 gratis del mes.",
    },
    {
      q: "¿Puedo usar el mismo número en la app y en la API?",
      a: "Sí. Meta lo permite también en España, a través de un proveedor (la llamada coexistencia). En la app dejan de funcionar las listas de difusión, los mensajes temporales, los de ver una vez y la ubicación en tiempo real.",
    },
    {
      q: "¿Necesito un proveedor para tener la API?",
      a: "No es obligatorio: se puede conectar directamente con Meta, sin coste de acceso, si tienes a alguien técnico. Un proveedor te da de alta y suele darte un programa para leer y contestar, y cobra su cuota aparte de lo que cobra Meta.",
    },
    {
      q: "¿Con Sofía tengo que configurar la API?",
      a: "No. Conectamos nosotros tus canales y el calendario donde ya das las citas. Sofía escribe desde el WhatsApp de tu clínica: los pacientes ven su nombre y la conversación queda en tu WhatsApp.",
    },
  ],
};
