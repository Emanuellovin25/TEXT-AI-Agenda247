// /recepcionista-virtual-clinica-dental · target search: "recepcionista virtual clínica dental", "asistente virtual dentista", "recepcionista IA"
// Only what Sofía does today (index.html, api/_prompt.js). Build: node scripts/build-pages.cjs
module.exports = {
  order: 1,
  updated: "2026-12-14",
  title: "Recepcionista virtual para clínicas dentales · AgendaDental24/7",
  description: "Qué hace una recepcionista virtual con IA en una clínica dental, sus ventajas y límites frente a la recepción, y cómo contesta y da la cita en menos de un minuto.",
  nav: "Recepcionista virtual para clínicas dentales",
  blurb: "Qué hace una recepcionista virtual, sus ventajas y sus límites frente a la recepción de tu clínica.",
  h1: "Recepcionista virtual para clínicas dentales, que contesta en menos de un minuto",
  lead: "Sofía es una recepcionista virtual con inteligencia artificial: contesta el WhatsApp, el Instagram y el Messenger de tu clínica y los formularios de tus anuncios, pide los datos al paciente, le da cita en tu agenda y te avisa. También a las once de la noche y en festivo.",
  chat: {
    alt: "Conversación de ejemplo en WhatsApp: a las 22:41 un paciente pide cita para una limpieza y Sofía, de Dental Sonrisa, le contesta al momento, le dice el precio y le ofrece el jueves a las 10:00 o a las 17:30.",
    caption: "Ejemplo: un paciente escribe a las 22:41, con la clínica cerrada. Sofía le contesta en segundos y le ofrece dos huecos de tu agenda.",
    messages: [
      { from: "patient", time: "22:41", text: "Hola, buenas noches. ¿Tenéis cita para una limpieza esta semana?" },
      { from: "sofia", time: "22:41", text: "Hola, buenas noches. Le atiende Sofía, de Dental Sonrisa 👋" },
      { from: "sofia", time: "22:41", text: "¿Ya es paciente de la clínica o sería su primera visita?" },
      { from: "patient", time: "22:42", text: "Primera vez" },
      { from: "sofia", time: "22:42", text: "La limpieza está desde 50 €, y si es nuevo, este mes sale por 35 €" },
      { from: "sofia", time: "22:42", text: "Tengo el jueves a las 10:00 o a las 17:30. ¿Cuál le viene mejor?" },
      { from: "patient", time: "22:43", text: "A las 17:30" },
      { from: "sofia", time: "22:43", text: "Perfecto. ¿Me dice su nombre y apellidos para la cita?" },
    ],
  },
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>Una recepcionista virtual para clínicas dentales contesta por escrito a los pacientes que te escriben, a cualquier hora, y les da cita sin que nadie del equipo tenga que coger el móvil. No sustituye a tu recepcionista: contesta cuando ella no llega.</p>
</div>

<h2 id="que-es">Qué es una recepcionista virtual (y qué no es)</h2>
<p>Cuando un dentista oye «recepcionista virtual» suele pensar en una de estas tres cosas:</p>
<ul>
  <li><strong>Un servicio externo de atención telefónica</strong>, con personas que cogen el teléfono en nombre de varias empresas. Atienden la llamada, pero no conocen tu agenda ni tus tratamientos, y a menudo lo que hacen es tomar un recado.</li>
  <li><strong>Un chatbot de botones</strong>: «Pulse 1 para pedir cita». El paciente tiene que adaptarse al menú, y en cuanto pregunta algo que no está en él, se atasca.</li>
  <li><strong>Una asistente con inteligencia artificial</strong>, que entiende lo que el paciente escribe con sus palabras, le contesta como lo haría una persona, mira tu agenda y le da la cita.</li>
</ul>
<p>Sofía es lo tercero. Escribe en español de España, con mensajes cortos, y solo con la información que le das tú: tus tratamientos, tus precios, tu financiación, tus horarios y tu dirección.</p>

<h2 id="que-hace">¿Qué hace una recepcionista virtual?</h2>
<p>Una recepcionista virtual contesta por escrito a los pacientes que escriben a la clínica, a cualquier hora, les resuelve las dudas con la información de la clínica y les da cita en la agenda, sin que nadie del equipo tenga que coger el móvil. En una clínica dental, sus funciones principales son estas:</p>
<ul>
  <li><strong>Atención 24/7 en varios canales.</strong> Contesta en el WhatsApp, el Instagram y el Messenger de la clínica, y escribe en segundos a quien rellena un formulario de un anuncio o de la web.</li>
  <li><strong>Gestión de la agenda.</strong> Mira los huecos libres, ofrece dos concretos, da la cita y avisa al equipo con los datos del paciente.</li>
  <li><strong>Prioridad para las urgencias.</strong> Con dolor fuerte, un flemón o un diente roto, busca el primer hueco libre. No diagnostica ni recomienda medicamentos.</li>
  <li><strong>Recordatorios de cita.</strong> Envía al paciente dos recordatorios por WhatsApp, 24 horas antes de la cita y 2 horas antes, para que venga o avise a tiempo si no puede.</li>
  <li><strong>Seguimiento y reactivación.</strong> Vuelve a escribir a quien preguntó y no llegó a reservar, recuerda la revisión a quien lleva seis meses sin venir y pide una reseña en Google a quien sale de la cita.</li>
</ul>
<p>Si tu clínica usa AgendaDental24/7, los recordatorios los envía Sofía. Si no, te contamos cómo enviarlos tú en <a href="/recordatorio-citas-whatsapp-clinica-dental">recordatorio de citas por WhatsApp</a>.</p>
<p>Así lo hace Sofía con cada paciente que escribe:</p>
<ol class="g-steps">
  <li><span><b>Contesta en menos de un minuto.</b> En WhatsApp, Instagram y Messenger. A quien rellena un formulario de tus anuncios o de tu web le escribe por WhatsApp en segundos.</span></li>
  <li><span><b>Pregunta lo que necesita el paciente.</b> El motivo (dolor, limpieza, ortodoncia, implantes…) y si es su primera visita o ya es paciente.</span></li>
  <li><span><b>Le ofrece dos huecos concretos de tu agenda.</b> No un «¿cuándo le viene bien?», sino «el jueves a las 10:00 o a las 17:30».</span></li>
  <li><span><b>Le pide sus datos y le confirma la cita.</b> Nombre y teléfono. Antes de reservar le repite todo en un mensaje: nombre, motivo, día y hora.</span></li>
  <li><span><b>Te avisa.</b> Al momento te llega un aviso con los datos del paciente, para que la apuntes en tu programa.</span></li>
</ol>

<h2 id="ventajas-limites">Ventajas y límites frente a la recepción de la clínica</h2>
<p>No es una cosa o la otra. La recepción de la clínica hace cosas que una recepcionista virtual no puede hacer, y la recepcionista virtual cubre justo los momentos en los que la recepción no llega: mientras atiende a otro paciente, al teléfono, de noche y en festivo.</p>
<h3>Ventajas</h3>
<ul>
  <li><strong>Contesta en segundos, a cualquier hora.</strong> También a las once de la noche, en fin de semana y en festivo, cuando la clínica está cerrada.</li>
  <li><strong>Atiende a varios pacientes a la vez.</strong> Nadie espera porque otro paciente está en el mostrador o al teléfono.</li>
  <li><strong>No se olvida del seguimiento.</strong> Escribe a quien no reservó, a quien le toca la revisión y a quien acaba de salir de la cita, cada uno en su momento.</li>
  <li><strong>Contesta siempre con tu información.</strong> Los mismos precios, la misma financiación y los mismos horarios, la conteste a las diez de la mañana o a las diez de la noche.</li>
</ul>
<h3>Límites</h3>
<ul>
  <li><strong>Solo contesta mensajes escritos.</strong> Sofía no coge el teléfono: las llamadas siguen llegando a la clínica.</li>
  <li><strong>No sustituye el trato en persona.</strong> Recibir al paciente, cobrar o explicar un presupuesto sigue siendo cosa de tu equipo.</li>
  <li><strong>Solo sabe lo que le das.</strong> Si le preguntan algo que no está en tu información, no se lo inventa: dice que se lo confirman en la primera visita y ofrece la cita.</li>
  <li><strong>No hace de dentista.</strong> No diagnostica ni recomienda medicamentos: con una urgencia, da prioridad y busca el primer hueco libre.</li>
</ul>
<div class="g-table">
  <table>
    <caption>Quién se encarga de qué</caption>
    <thead><tr><th scope="col"><span class="visually-hidden">Tarea</span></th><th scope="col">Recepcionista en la clínica</th><th scope="col" class="is-us">Sofía</th></tr></thead>
    <tbody>
      <tr><th scope="row">Atender en persona, cobrar, explicar un presupuesto</th><td>Sí, y nadie lo hace mejor</td><td class="is-us">No</td></tr>
      <tr><th scope="row">Coger el teléfono</th><td>Sí</td><td class="is-us">No: contesta mensajes escritos</td></tr>
      <tr><th scope="row">Contestar mientras atiende a otro paciente</th><td>Tiene que elegir a quién</td><td class="is-us">Sí, a todos a la vez</td></tr>
      <tr><th scope="row">Contestar a las 23:00, en fin de semana o en festivo</th><td>No</td><td class="is-us">Sí, en segundos</td></tr>
      <tr><th scope="row">Escribir a quien rellena un formulario de un anuncio</th><td>Cuando tiene un rato, a menudo al día siguiente</td><td class="is-us">En segundos, por WhatsApp</td></tr>
      <tr><th scope="row">Pedir reseñas y recordar revisiones</th><td>Cuando se acuerda</td><td class="is-us">Siempre, en su momento</td></tr>
    </tbody>
  </table>
</div>
<p>Lo normal es que tu recepcionista llegue por la mañana y se encuentre las citas de la noche ya dadas, con el nombre, el teléfono y el motivo de cada paciente.</p>

<h2 id="rapidez">Por qué contestar rápido importa tanto</h2>
<p>Quien escribe a una clínica para pedir cita casi nunca ha decidido todavía que será la tuya: está preguntando, y puede que esté preguntando a otras a la vez. Si tarda en recibir respuesta, escribe a la siguiente. La primera que le contesta y le ofrece un hueco concreto tiene muchas papeletas para quedarse con el paciente.</p>
<ul class="g-vs" aria-label="El mismo paciente, sin Sofía y con Sofía">
  <li class="is-lost"><b>Sin Sofía:</b> le llamas al acabar la consulta y ya tiene cita en otra clínica.</li>
  <li class="is-won"><b>Con Sofía:</b> le contesta al momento y la cita es contigo.</li>
</ul>
<p>Con los anuncios pasa todavía más, porque cada contacto te ha costado dinero. Lo contamos en <a href="/leads-clinica-dental">leads de Facebook e Instagram Ads para clínicas dentales</a>.</p>

<h2 id="que-no-hace">Lo que Sofía no hace nunca</h2>
<ul>
  <li><strong>No se hace pasar por una persona.</strong> No lo dice por su cuenta, pero si alguien le pregunta si es una persona o una inteligencia artificial, contesta que es la asistente virtual de la clínica. Nunca lo niega.</li>
  <li><strong>No te cambia el WhatsApp ni la agenda.</strong> Escribe desde el WhatsApp de tu clínica, con su nombre, y da las citas en las horas que le reservas en tu programa de siempre.</li>
</ul>

<h2 id="como-empezar">Cómo se pone en marcha</h2>
<ol class="g-steps">
  <li><span><b>Nos pasas tu información.</b> Tratamientos, precios, financiación, horarios y dirección. Sofía contesta solo con eso.</span></li>
  <li><span><b>Conectamos tus canales y reservas las horas de Sofía.</b> Los canales que ya usas; las horas las bloqueas cada mes en tu programa de gestión.</span></li>
  <li><span><b>Sofía contesta y da la cita en esas horas.</b> En segundos, también de noche y en festivo, y te pasa cada cita con los datos del paciente.</span></li>
</ol>

<h2 id="precio">Cuánto cuesta</h2>
<p>AgendaDental24/7 cuesta desde 350 € al mes por clínica, con inversión del sujeto pasivo y el alta incluida. El plan Coordinación, 750 € al mes, incluye todo lo que hace Sofía, con una garantía de 30 citas nuevas en 90 días. <a href="/#precios">Ver los tres planes</a>.</p>
<p>Para saber si te compensa, la cuenta es sencilla: cuántos pacientes te escriben fuera de horario o mientras estás en consulta y no reciben respuesta a tiempo, y cuánto te deja de media un paciente. Sofía hace esa misma cuenta contigo, con tus números, al final de la demo.</p>

<div class="g-inline-cta">
  <b>Escríbele como si fueras un paciente</b>
  <p>La demo es el WhatsApp de una clínica de ejemplo. Pide cita, pregunta un precio o cuéntale que te duele una muela.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿Qué diferencia hay entre una recepcionista virtual y un chatbot?",
      a: "Un chatbot de botones sigue un menú fijo. Sofía entiende lo que el paciente escribe con sus palabras, le contesta con la información de tu clínica y le da la cita en tu agenda. Si el paciente cambia de tema o hace dos preguntas a la vez, sigue la conversación como lo haría una persona.",
    },
    {
      q: "¿Sofía envía recordatorios de cita?",
      a: "Sí, si tu clínica usa AgendaDental24/7: Sofía envía dos recordatorios a cada paciente por WhatsApp, 24 horas antes de la cita y 2 horas antes. Antes, al dar la cita, les confirma en un solo mensaje el nombre, el motivo, el día y la hora. Si no usas AgendaDental24/7, el recordatorio lo envía la clínica; te contamos cómo en <a href=\"/recordatorio-citas-whatsapp-clinica-dental\">recordatorio de citas por WhatsApp</a>.",
    },
    {
      q: "¿Sofía contesta también las llamadas?",
      a: "No. Sofía contesta los mensajes escritos: WhatsApp, Instagram, Messenger y los formularios de tus anuncios y de tu web. Las llamadas siguen llegando a tu clínica como siempre.",
    },
    {
      q: "¿Funciona con el programa de gestión de mi clínica?",
      a: "Sí, con cualquiera: Gesden, Clinic Cloud, Doctoralia o el que uses. Cada mes bloqueas en tu programa las horas de Sofía y nos dices cuáles son. Sofía da citas solo en esas horas y te pasa cada una al momento, con el nombre, el teléfono y el motivo, para que la apuntes.",
    },
    {
      q: "¿Quién es responsable de los datos de mis pacientes?",
      a: "Tu clínica es la responsable de los datos de sus pacientes, y nosotros los tratamos por su cuenta, como encargado del tratamiento (artículo 28 del RGPD), con el contrato de encargo que firmamos con cada clínica. Lo explicamos en nuestra <a href=\"/privacidad\">política de privacidad</a>.",
    },
  ],
};
