// /chatbot-clinica-dental · target search: "chatbot clínica dental", "chatbot WhatsApp dentista", "chatbot para dentistas"
// A button or keyword bot against an assistant that understands (Sofía), what a clinic needs from either, and the questions
// to ask before buying one, answered only with what index.html and privacidad.html say. Nothing about other products by name.
// The hero chat follows api/_prompt.js: usted, short bubbles, the demo clinic's prices (blanqueamiento desde 250 €, Bizum,
// first visit free, children from 3 with an odontopediatra). Build: node scripts/build-pages.cjs
module.exports = {
  order: 11,
  updated: "2026-12-14",
  title: "Chatbot para clínicas dentales: botones o IA · AgendaDental24/7",
  description: "Chatbot para tu clínica dental: en qué se diferencia uno de botones de un asistente con IA, qué tiene que hacer bien y qué preguntar antes de contratarlo.",
  nav: "Chatbot para clínicas",
  blurb: "Un chatbot de botones o un asistente con IA: en qué se diferencian y qué preguntar antes de contratar uno.",
  h1: "Chatbot para clínicas dentales: de botones o con IA, y qué preguntar antes de ponerlo",
  lead: "Un chatbot de botones hace que el paciente se adapte a su menú. Un asistente con IA, como Sofía, entiende lo que el paciente escribe con sus palabras, le contesta con tu información y le da la cita.",
  related: ["recepcionista-virtual-clinica-dental", "whatsapp-clinica-dental", "mensajes-whatsapp-clinica-dental"],
  chat: {
    alt: "Conversación de ejemplo en WhatsApp a las 22:14: una paciente pregunta en un solo mensaje el precio del blanqueamiento y si aceptan Bizum; Sofía, de Dental Sonrisa, contesta a las dos cosas, y cuando la paciente pregunta si atienden a su hija de 4 años, le dice que sí y le ofrece cita para las dos.",
    caption: "Ejemplo: dos preguntas en un mensaje y un cambio de tema a mitad, a las diez de la noche. Un menú de botones se habría atascado en la primera.",
    messages: [
      { from: "patient", time: "22:14", text: "Hola! cuánto cuesta un blanqueamiento? y aceptáis bizum?" },
      { from: "sofia", time: "22:14", text: "Hola 🙂 El blanqueamiento está desde 250 €" },
      { from: "sofia", time: "22:14", text: "Y sí, puede pagar con Bizum" },
      { from: "sofia", time: "22:14", text: "Se empieza con una primera visita, que es gratuita. ¿Le busco hueco?" },
      { from: "patient", time: "22:15", text: "Vale. Y mi hija tiene 4 años, la veis también?" },
      { from: "sofia", time: "22:15", text: "Sí, atendemos a niños desde los 3 años, con odontopediatra" },
      { from: "sofia", time: "22:15", text: "¿Le busco hueco para las dos el mismo día?" },
    ],
  },
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>Un chatbot de botones o de palabras clave sirve para dar el horario y la dirección. Para que el paciente salga de la conversación con cita, hace falta algo que entienda lo que escribe, conteste solo con tu información y tenga acceso a tu agenda.</p>
</div>

<h2 id="dos-tipos">Dos tipos de chatbot</h2>
<p>«Chatbot» se usa para dos cosas muy distintas:</p>
<ul>
  <li><strong>El de reglas</strong>: un menú de botones («Pulse 1 para pedir cita, 2 para precios») o unas respuestas que saltan cuando el paciente escribe una palabra clave, como «precio» o «horario». Hace solo lo que alguien ha previsto.</li>
  <li><strong>El asistente con IA</strong>: entiende lo que el paciente escribe con sus palabras, aunque haga dos preguntas a la vez o cambie de tema, y le contesta como lo haría una recepcionista. Sofía es de estos.</li>
</ul>
<div class="g-table">
  <table>
    <caption>Un chatbot de reglas y un asistente con IA, en una clínica dental</caption>
    <thead><tr><th scope="col"><span class="visually-hidden">Situación</span></th><th scope="col">Chatbot de botones o palabras clave</th><th scope="col" class="is-us">Asistente con IA, como Sofía</th></tr></thead>
    <tbody>
      <tr><th scope="row">Cómo escribe el paciente</th><td>Pulsa una opción o escribe la palabra que el bot espera</td><td class="is-us">Con sus palabras, como a una persona</td></tr>
      <tr><th scope="row">Dos preguntas en un mensaje</th><td>Contesta a una, o a ninguna</td><td class="is-us">Contesta a las dos</td></tr>
      <tr><th scope="row">Una pregunta que nadie previó</th><td>«No he entendido su respuesta» y vuelta al menú</td><td class="is-us">Contesta con tu información; si no tiene el dato, no se lo inventa y ofrece la cita</td></tr>
      <tr><th scope="row">Dar la cita</th><td>Depende de la herramienta; muchos solo toman los datos</td><td class="is-us">Ofrece dos huecos de tu agenda, da la cita y te avisa</td></tr>
      <tr><th scope="row">Lo que hay que preparar</th><td>Cada opción del menú y cada respuesta, y rehacerlas cuando algo cambia</td><td class="is-us">Tu información: tratamientos, precios, financiación, horarios y dirección</td></tr>
    </tbody>
  </table>
</div>

<h2 id="misma-pregunta">La misma pregunta, dos chatbots</h2>
<p>A las diez de la noche, una paciente escribe: «cuánto cuesta un blanqueamiento? y aceptáis bizum?».</p>
<ul class="g-vs" aria-label="La misma pregunta, contestada por dos chatbots">
  <li class="is-lost"><b>Chatbot de botones:</b> «No he entendido su respuesta. Pulse 1 para pedir cita, 2 para horarios». Cierra el chat y escribe a otra clínica.</li>
  <li class="is-won"><b>Sofía:</b> le dice el precio, que acepta Bizum y que la primera visita es gratuita, y le ofrece hueco.</li>
</ul>

<h2 id="integrar-ia">¿Cómo integrar la IA en WhatsApp?</h2>
<p>Un asistente con IA no se instala en la app de WhatsApp Business: Meta deja los chatbots para la API, la WhatsApp Business Platform. Se conecta en tres pasos:</p>
<ol class="g-steps">
  <li><span><b>El número de la clínica se conecta a la API.</b> Directamente con Meta o con un proveedor. Meta permite seguir usando el mismo número en la app a la vez (lo llama «coexistencia»), aunque en la app dejan de funcionar algunas cosas, como las listas de difusión y los mensajes temporales.</span></li>
  <li><span><b>Se conecta el asistente.</b> Recibe cada mensaje del paciente, lo entiende y contesta. Para dar citas, además, tiene que poder mirar tu agenda y reservar en ella.</span></li>
  <li><span><b>Se le da tu información.</b> Tratamientos, precios, horarios y dirección: con eso, y solo con eso, contesta.</span></li>
</ol>
<p>Las normas de Meta solo prohíben la IA en la API cuando es el producto en sí, como un asistente que conteste de cualquier tema; la permiten cuando acompaña al servicio de la empresa (<a href="https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform" rel="noopener">condiciones de la WhatsApp Business Platform</a>, apartado 4.7). Meta también está probando su propio agente de IA dentro de la app de WhatsApp Business, por ahora solo en algunos países y para empresas seleccionadas (<a href="https://faq.whatsapp.com/1153795669452207/" rel="noopener">ayuda de WhatsApp</a>).</p>
<p>Con Sofía, de esos tres pasos haces uno: pasarnos tu información. Conectamos nosotros tus canales, tú le reservas unas horas en tu agenda, y Sofía escribe desde el WhatsApp de tu clínica. Lo que cobra Meta por los mensajes de la API está en <a href="/whatsapp-business-api-clinica-dental">WhatsApp Business o API</a>.</p>

<h2 id="que-debe-hacer">Lo que tiene que hacer bien en una clínica dental</h2>
<ol>
  <li><strong>Contestar donde escribe el paciente.</strong> En WhatsApp, Instagram y Messenger, y en los formularios de tus anuncios y de tu web, no solo en un chat escondido en la web.</li>
  <li><strong>Escribir con el nombre de tu clínica.</strong> Desde tu WhatsApp, no desde un número que el paciente no conoce.</li>
  <li><strong>No inventar nada.</strong> Precios, tratamientos y horarios, solo los tuyos. Un precio inventado es un problema en la primera visita.</li>
  <li><strong>Saber qué hacer con una urgencia.</strong> Con dolor fuerte, un flemón o un diente roto: prioridad y el primer hueco libre. Ni diagnósticos ni medicamentos.</li>
  <li><strong>Dar la cita, no solo tomar los datos.</strong> Si alguien de la clínica tiene que llamar al día siguiente para cerrarla, el paciente ya puede tener cita en otra.</li>
  <li><strong>Decir que es un asistente virtual si se lo preguntan.</strong> Escribir con naturalidad está bien; negar que es una IA, no.</li>
</ol>

<h2 id="preguntas">Qué preguntar antes de contratar uno</h2>
<p>Estas son las preguntas que conviene hacer a cualquier proveedor, con lo que contestamos nosotros:</p>
<div class="g-table">
  <table>
    <caption>Preguntas para el proveedor de un chatbot, y las respuestas de AgendaDental24/7</caption>
    <thead><tr><th scope="col">Pregunta</th><th scope="col" class="is-us">Sofía</th></tr></thead>
    <tbody>
      <tr><th scope="row">¿Escribe desde el WhatsApp de mi clínica?</th><td class="is-us">Sí. Tus pacientes ven el nombre de tu clínica y la conversación queda en tu WhatsApp.</td></tr>
      <tr><th scope="row">¿Da la cita o solo toma los datos?</th><td class="is-us">Da la cita en las horas que le reservas y te avisa al momento con los datos del paciente.</td></tr>
      <tr><th scope="row">¿Tengo que cambiar de WhatsApp o de agenda?</th><td class="is-us">No. Conectamos los canales que ya usas, y Sofía da citas en las horas que le reservas en tu programa.</td></tr>
      <tr><th scope="row">¿Qué hace si no sabe algo?</th><td class="is-us">No se lo inventa: le dice que se lo confirman en la primera visita y le ofrece cita.</td></tr>
      <tr><th scope="row">¿Qué hace con una urgencia?</th><td class="is-us">Le da prioridad y busca el primer hueco libre. No da diagnósticos ni recomienda medicamentos.</td></tr>
      <tr><th scope="row">¿Dice que es una IA si se lo preguntan?</th><td class="is-us">Sí: dice que es la asistente virtual de la clínica. Nunca lo niega.</td></tr>
      <tr><th scope="row">¿Quién es el responsable de los datos de mis pacientes?</th><td class="is-us">Tu clínica. Nosotros los tratamos por su cuenta, como encargado del tratamiento (artículo 28 del RGPD), con un contrato firmado con cada clínica.</td></tr>
      <tr><th scope="row">¿Cuánto cuesta?</th><td class="is-us">Desde 350 € al mes por clínica, con inversión del sujeto pasivo y el alta incluida, en tres planes. <a href="/#precios">Ver lo que incluye cada uno</a>.</td></tr>
      <tr><th scope="row">¿Puedo probarlo antes?</th><td class="is-us">Sí: en la <a href="/demo">demo</a> le escribes a Sofía como si fueras un paciente.</td></tr>
    </tbody>
  </table>
</div>

<h2 id="cuando-basta">Cuándo basta con algo más sencillo</h2>
<p>Si lo único que quieres es que quien escribe de noche sepa tu horario y tu dirección, no necesitas un chatbot: el mensaje de ausencia de WhatsApp Business es gratis y hace justo eso. Tienes uno que no espanta en las <a href="/mensajes-whatsapp-clinica-dental">plantillas de WhatsApp</a>.</p>
<p>Pero un mensaje de ausencia no da citas. Si quieres que el paciente que escribe a las diez de la noche salga de la conversación con cita, hace falta algo que le entienda, le conteste con tu información y mire tu agenda. Lo contamos en <a href="/citas-fuera-de-horario-clinica-dental">citas fuera de horario</a>.</p>

<div class="g-inline-cta">
  <b>Ponle a prueba</b>
  <p>Escríbele a Sofía en la demo lo que te escriben tus pacientes: dos preguntas a la vez, un cambio de tema, un «lo pienso».</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿Sofía es un chatbot?",
      a: "Es un asistente con IA. No sigue un menú de botones: entiende lo que el paciente escribe con sus palabras, le contesta con la información de tu clínica y le da la cita en tu agenda.",
    },
    {
      q: "¿En qué canales contesta?",
      a: "En WhatsApp, Instagram y Messenger. Y a quien rellena un formulario de tus anuncios o de tu web le escribe en segundos.",
    },
    {
      q: "¿Qué hace si el paciente pregunta algo que no está en mi información?",
      a: "No se lo inventa: le dice que se lo confirman en la primera visita y le ofrece cita.",
    },
    {
      q: "¿Se puede conectar una IA a WhatsApp Business?",
      a: "A la app no: un asistente con IA se conecta a través de la API de WhatsApp (WhatsApp Business Platform), directamente con Meta o con un proveedor. Meta permite seguir usando el mismo número en la app a la vez. Con Sofía, la conexión la hacemos nosotros.",
    },
    {
      q: "¿Tengo que cambiar de WhatsApp o de agenda?",
      a: "No. Sofía escribe desde el WhatsApp de tu clínica y da las citas en las horas que le reservas en tu programa de siempre.",
    },
  ],
};
