// /citas-fuera-de-horario-clinica-dental · target search: "citas fuera de horario clínica dental", "atender pacientes fuera de horario dentista", "dentista fin de semana WhatsApp"
// Only what Sofía does today (index.html, api/_prompt.js: the demo clinic sees children from 3, the agenda offers the next day with room).
// Build: node scripts/build-pages.cjs
module.exports = {
  order: 4,
  updated: "2026-12-10",
  title: "Citas fuera de horario para clínicas dentales · AgendaDental24/7",
  description: "Qué pasa con los mensajes que llegan a tu clínica dental de noche, en fin de semana y en festivo, y cómo darles cita en un minuto sin que nadie del equipo coja el móvil.",
  nav: "Citas fuera de horario",
  blurb: "Los mensajes de la noche, del sábado y de los festivos: qué opciones tienes y cuál de ellas da la cita.",
  h1: "Citas fuera de horario: lo que te escriben de noche, contestado en un minuto",
  lead: "Muchos pacientes se acuerdan del dentista cuando acaban de trabajar, con tu clínica ya cerrada. Sofía les contesta a las once de la noche, el domingo y en festivo, les da cita en las horas que le reservas y tu recepcionista encuentra el aviso por la mañana.",
  chat: {
    day: "Domingo",
    alt: "Conversación de ejemplo en WhatsApp: un domingo a las 22:04 una madre pregunta si la clínica atiende niños y Sofía, de Dental Sonrisa, le dice que sí, desde los 3 años, y le ofrece el lunes a las 17:00 o el martes a las 18:30.",
    caption: "Ejemplo: un domingo a las 22:04, con la clínica cerrada. A las 22:06 la cita del martes ya está dada.",
    messages: [
      { from: "patient", time: "22:04", text: "Hola, ¿atendéis a niños? Mi hija tiene 6 años y nunca ha ido al dentista" },
      { from: "sofia", time: "22:04", text: "Hola, le atiende Sofía, de Dental Sonrisa 👋" },
      { from: "sofia", time: "22:04", text: "Sí, atendemos a niños desde los 3 años, con odontopediatra" },
      { from: "sofia", time: "22:04", text: "Tengo el lunes a las 17:00 o el martes a las 18:30. ¿Cuál le viene mejor?" },
      { from: "patient", time: "22:05", text: "El martes mejor, sale del cole a las 17" },
      { from: "sofia", time: "22:05", text: "Perfecto, el martes a las 18:30. ¿Me dice el nombre de la niña?" },
      { from: "patient", time: "22:06", text: "Lucía Martín" },
    ],
  },
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>Cuando tu clínica cierra, los pacientes siguen escribiendo. Si nadie les contesta hasta el día siguiente, algunos ya habrán pedido cita en otra parte. Un mensaje de ausencia o un buzón de voz no da la cita; Sofía sí, a cualquier hora, y te avisa al momento.</p>
</div>

<h2 id="cuando-escriben">Cuándo escriben los pacientes</h2>
<p>Un paciente se ocupa de pedir cita cuando tiene un rato libre: en el descanso de la comida, al salir de trabajar, por la noche en el sofá, el sábado por la mañana. Es decir, justo cuando tu clínica está a tope o cerrada.</p>
<p>Haz la prueba con tu propio WhatsApp: repasa los mensajes de la última semana y cuenta cuántos llegaron con la clínica cerrada o mientras estabas en consulta, y cuánto tardaron en recibir respuesta. Esa cifra es la que importa, y con ella puedes hacer la cuenta en la <a href="/calculadora-citas-perdidas">calculadora de pacientes perdidos</a>.</p>

<h2 id="dos-noches">El mismo mensaje, dos noches distintas</h2>
<div class="g-lanes">
  <div class="g-lane is-lost">
    <h3>Sin nadie que conteste</h3>
    <ol>
      <li><time>22:04</time><span>Una madre pregunta si atendéis a niños.</span></li>
      <li><time>22:05</time><span>Le llega el mensaje de ausencia: «Te contestamos mañana».</span></li>
      <li><time>22:20</time><span>Escribe a otra clínica de su barrio.</span></li>
      <li><time>9:40</time><span>Tu recepcionista le contesta. Ya tiene cita en la otra.</span></li>
    </ol>
  </div>
  <div class="g-lane is-won">
    <h3>Con Sofía</h3>
    <ol>
      <li><time>22:04</time><span>Una madre pregunta si atendéis a niños.</span></li>
      <li><time>22:04</time><span>Sofía le contesta que sí y le ofrece dos huecos.</span></li>
      <li><time>22:06</time><span>La cita del martes queda dada y te llega el aviso.</span></li>
      <li><time>9:00</time><span>Tu recepcionista se la encuentra hecha.</span></li>
    </ol>
  </div>
</div>

<h2 id="opciones">Qué opciones tienes fuera de horario</h2>
<p>Casi todas las clínicas hacen una de estas cinco cosas con lo que llega cuando están cerradas. Solo una deja la cita dada:</p>
<div class="g-table">
  <table>
    <caption>Lo que recibe el paciente que escribe o llama de noche</caption>
    <thead><tr><th scope="col">Opción</th><th scope="col">Qué recibe el paciente</th><th scope="col">¿Sale con cita?</th></tr></thead>
    <tbody>
      <tr><th scope="row">Mensaje de ausencia de WhatsApp Business</th><td>«Estamos cerrados, te contestamos mañana»</td><td>No</td></tr>
      <tr><th scope="row">Buzón de voz</th><td>Un pitido para dejar un recado, y solo si ha llamado</td><td>No</td></tr>
      <tr><th scope="row">El WhatsApp de la clínica en el móvil del dentista</th><td>Una respuesta cuando el dentista puede, a costa de su descanso</td><td>A veces</td></tr>
      <tr><th scope="row">Un servicio externo de atención telefónica</th><td>Depende del servicio; a menudo, un recado para la mañana</td><td>A veces</td></tr>
      <tr class="is-us"><th scope="row">Sofía</th><td>Una respuesta por escrito en segundos, con tu información y dos huecos de tu agenda</td><td>Sí</td></tr>
    </tbody>
  </table>
</div>

<h2 id="urgencias">Urgencias fuera de horario</h2>
<p>De noche y en fin de semana también escribe quien tiene dolor. Con dolor fuerte, un flemón o un diente roto, Sofía le da prioridad y le ofrece el primer hueco libre de tu agenda. No da diagnósticos ni recomienda medicamentos.</p>
<p>Si tienes un teléfono de urgencias para el fin de semana o un protocolo propio, inclúyelo en la información que le pasas: Sofía contesta solo con lo que tú le das.</p>

<h2 id="festivos">Festivos, puentes y vacaciones</h2>
<p>Los festivos, los puentes y las semanas en las que cierras son los días en los que más se acumulan los mensajes. Sofía sigue contestando y mira tu agenda: si el día que pide el paciente no tiene hueco, le ofrece el siguiente que lo tenga.</p>

<h2 id="por-la-manana">Lo que se encuentra tu equipo por la mañana</h2>
<ul>
  <li><strong>Las citas ya dadas</strong>, en las horas que le reservas, con un aviso por cada una.</li>
  <li><strong>Un aviso por cada cita</strong>, con el nombre, el teléfono y el motivo del paciente.</li>
  <li><strong>Las conversaciones en tu WhatsApp</strong>, por si quieres ver qué se habló.</li>
</ul>
<p>Tu recepcionista empieza el día con la agenda llena en vez de con treinta mensajes sin contestar. Lo contamos con más detalle en <a href="/recepcionista-virtual-clinica-dental">recepcionista virtual para clínicas dentales</a>.</p>

<div class="g-inline-cta">
  <b>Escríbele ahora, aunque sea tarde</b>
  <p>La demo es el WhatsApp de una clínica de ejemplo. Sofía te contesta en segundos a cualquier hora.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿Sofía contesta a cualquier hora?",
      a: "Sí: de día y de noche, en fin de semana y en festivo, en menos de un minuto. En WhatsApp, Instagram y Messenger, y a quien rellena un formulario de tus anuncios o de tu web le escribe por WhatsApp.",
    },
    {
      q: "¿Qué hace si alguien escribe con una urgencia de noche?",
      a: "Le da prioridad y le ofrece el primer hueco libre de tu agenda. No da diagnósticos ni recomienda medicamentos.",
    },
    {
      q: "¿Las citas de la noche quedan en mi agenda?",
      a: "Sí. Sofía da la cita en las horas que le reservas y te avisa al momento con los datos del paciente.",
    },
    {
      q: "¿Escribe con el nombre de mi clínica también de noche?",
      a: "Sí. Escribe desde el WhatsApp de tu clínica, con su nombre, a cualquier hora, y la conversación queda en tu WhatsApp para que tu equipo la vea por la mañana.",
    },
  ],
};
