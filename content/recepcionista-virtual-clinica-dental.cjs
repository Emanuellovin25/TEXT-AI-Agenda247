// /recepcionista-virtual-clinica-dental · target search: "recepcionista virtual clínica dental", "asistente virtual dentista", "recepcionista IA"
// Only what Sofía does today (index.html, api/_prompt.js). Build: node scripts/build-pages.cjs
module.exports = {
  order: 1,
  updated: "2026-12-10",
  title: "Recepcionista virtual para clínicas dentales · AgendaDental24/7",
  description: "Qué hace una recepcionista virtual con IA en una clínica dental: contesta WhatsApp, Instagram, Messenger y formularios en menos de un minuto y da la cita en tu agenda.",
  nav: "Recepcionista virtual para clínicas dentales",
  blurb: "Qué hace y qué no hace, comparada con la recepcionista de tu clínica y con un chatbot de botones.",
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

<h2 id="que-hace">Qué hace Sofía en tu clínica</h2>
<ol class="g-steps">
  <li><span><b>Contesta en menos de un minuto.</b> En WhatsApp, Instagram y Messenger. A quien rellena un formulario de tus anuncios o de tu web le escribe por WhatsApp en segundos.</span></li>
  <li><span><b>Pregunta lo que necesita el paciente.</b> El motivo (dolor, limpieza, ortodoncia, implantes…) y si es su primera visita o ya es paciente.</span></li>
  <li><span><b>Le ofrece dos huecos concretos de tu agenda.</b> No un «¿cuándo le viene bien?», sino «el jueves a las 10:00 o a las 17:30».</span></li>
  <li><span><b>Le pide sus datos y le confirma la cita.</b> Nombre y teléfono. Antes de reservar le repite todo en un mensaje: nombre, motivo, día y hora.</span></li>
  <li><span><b>Te avisa.</b> Cuando la cita queda en tu agenda, te llega un aviso con los datos del paciente.</span></li>
</ol>
<p>Y cuando nadie escribe, escribe ella: pide una reseña en Google a quien sale de la cita, recuerda la revisión a quien lleva seis meses sin venir y vuelve a escribir a quien preguntó y no llegó a reservar.</p>

<h2 id="recepcionista-o-sofia">Recepcionista virtual o recepcionista en la clínica</h2>
<p>No es una cosa o la otra. Tu recepcionista hace cosas que Sofía no puede hacer, y Sofía cubre justo los momentos en los que tu recepcionista no llega.</p>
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

<h2 id="que-no-hace">Lo que Sofía no hace</h2>
<ul>
  <li><strong>No se inventa nada.</strong> Si le preguntan algo que no está en tu información, dice que se lo confirman en la primera visita y ofrece la cita.</li>
  <li><strong>No da diagnósticos ni recomienda medicamentos.</strong> Con dolor fuerte, un flemón o un diente roto, le da prioridad al paciente y busca el primer hueco libre.</li>
  <li><strong>No se hace pasar por una persona.</strong> No lo dice por su cuenta, pero si alguien le pregunta si es una persona o una inteligencia artificial, contesta que es la asistente virtual de la clínica. Nunca lo niega.</li>
  <li><strong>No te cambia el WhatsApp ni la agenda.</strong> Escribe desde el WhatsApp de tu clínica, con su nombre, y deja las citas en el calendario donde ya las das.</li>
</ul>

<h2 id="como-empezar">Cómo se pone en marcha</h2>
<ol class="g-steps">
  <li><span><b>Nos pasas tu información.</b> Tratamientos, precios, financiación, horarios y dirección. Sofía contesta solo con eso.</span></li>
  <li><span><b>Conectamos tus canales y tu agenda.</b> Los que ya usas, con el calendario donde das las citas.</span></li>
  <li><span><b>Sofía contesta y da la cita.</b> En segundos, también de noche y en festivo. Cuando la cita queda en tu agenda, te avisa con los datos del paciente.</span></li>
</ol>

<h2 id="precio">Cuánto cuesta</h2>
<p>AgendaDental24/7 es una cuota mensual fija por clínica. <a href="https://wa.me/34663291101" data-link="whatsapp">Escríbenos por WhatsApp</a> y te pasamos el precio.</p>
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
      q: "¿Sofía contesta también las llamadas?",
      a: "No. Sofía contesta los mensajes escritos: WhatsApp, Instagram, Messenger y los formularios de tus anuncios y de tu web. Las llamadas siguen llegando a tu clínica como siempre.",
    },
    {
      q: "¿Funciona con el programa de gestión de mi clínica?",
      a: "Conectamos a Sofía con el calendario donde ya das las citas. Escríbenos qué programa usas y te decimos cómo lo conectamos.",
    },
    {
      q: "¿Quién es responsable de los datos de mis pacientes?",
      a: "Tu clínica es la responsable de los datos de sus pacientes, y nosotros los tratamos por su cuenta, como encargado del tratamiento (artículo 28 del RGPD), con el contrato de encargo que firmamos con cada clínica. Lo explicamos en nuestra <a href=\"/privacidad\">política de privacidad</a>.",
    },
  ],
};
