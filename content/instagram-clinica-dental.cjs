// /instagram-clinica-dental · target search: "responder mensajes Instagram clínica dental", "mensajes directos Instagram dentista", "Instagram para clínicas dentales"
// Only what Sofía does today: she answers the clinic's Instagram direct messages; the ad forms get a WhatsApp (index.html).
// Nothing here says she answers comments or story replies. Build: node scripts/build-pages.cjs
module.exports = {
  order: 5,
  updated: "2026-12-10",
  title: "Mensajes de Instagram para clínicas dentales · AgendaDental24/7",
  description: "Cómo contestar en menos de un minuto los mensajes directos de Instagram de tu clínica dental, qué responder al «¿precio?» y cómo convertir cada mensaje en una cita.",
  nav: "Mensajes de Instagram",
  blurb: "El «¿precio?» de Instagram, contestado en un minuto: por qué se pierden los mensajes directos y cómo convertirlos en citas.",
  h1: "Mensajes de Instagram para clínicas dentales: del «¿precio?» a la cita en un minuto",
  lead: "Tus pacientes te descubren en Instagram y te escriben por mensaje directo, muchas veces con una sola palabra: «precio». Sofía les contesta en menos de un minuto con tu información, les ofrece dos huecos de tu agenda y les da la cita.",
  chat: {
    app: "instagram",
    day: "Hoy 21:36",
    seen: "Visto",
    alt: "Conversación de ejemplo en los mensajes directos de Instagram: un paciente escribe «precio carillas?» a las 21:36 y la cuenta de Dental Sonrisa le contesta con el precio desde 350 € por diente y le ofrece la primera visita gratuita el jueves a las 16:00 o el viernes a las 11:30.",
    caption: "Ejemplo: un mensaje directo de una sola línea, a las 21:36. Sofía contesta con el precio que le has dado y ofrece la primera visita.",
    messages: [
      { from: "patient", text: "precio carillas?" },
      { from: "sofia", text: "Hola, le atiende Sofía, de Dental Sonrisa 👋" },
      { from: "sofia", text: "La carilla de porcelana está desde 350 € por diente" },
      { from: "sofia", text: "Cuántas hacen falta lo ve el doctor en la primera visita, que es gratis" },
      { from: "sofia", text: "¿Le busco hueco? Tengo el jueves a las 16:00 o el viernes a las 11:30" },
      { from: "patient", text: "el viernes 👍" },
    ],
  },
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>Instagram es el escaparate de tu clínica, y el mensaje directo, la puerta. Quien te escribe «¿precio?» está interesado ahora, no mañana. Sofía le contesta en segundos con tu información y le ofrece una cita, también de noche y en fin de semana.</p>
</div>

<h2 id="escaparate">Instagram es el escaparate; el mensaje directo, la puerta</h2>
<p>Un paciente ve un antes y después de unas carillas, un vídeo de tu equipo o un anuncio, y entra en tu perfil. Si le gusta lo que ve, no llama: te escribe por mensaje directo, desde la misma app, en diez segundos. A menudo, una sola palabra: «precio», «info», «cuánto cuesta».</p>
<p>Ese mensaje es el momento de más interés que vas a tener de ese paciente. Lo que pase en los minutos siguientes decide si acaba en tu agenda o en la de otra clínica que vio justo antes.</p>

<h2 id="por-que-se-pierden">Por qué se pierden los mensajes de Instagram</h2>
<ul>
  <li><strong>Los mira quien lleva las redes.</strong> A veces una persona del equipo, a veces una agencia, y casi nunca en el momento. A menudo, una vez al día.</li>
  <li><strong>Se quedan en Solicitudes.</strong> Los mensajes de quien no te sigue pueden ir a la carpeta de solicitudes de mensajes, que casi nadie revisa.</li>
  <li><strong>Se contesta «te mandamos info por privado».</strong> Pero ya estabais por privado, y la información llega horas después.</li>
  <li><strong>Al «¿precio?» se contesta «pásate por la clínica».</strong> Para el paciente es un no: quería una cifra y se va a buscarla a otra parte.</li>
</ul>

<h2 id="automatico">¿Cómo responder mensajes de Instagram automáticamente?</h2>
<p>Una cuenta profesional de Instagram tiene tres formas de contestar sin que nadie escriba:</p>
<ul>
  <li><strong>Preguntas frecuentes.</strong> Hasta cuatro preguntas que el paciente ve al abrir el chat, cada una con su respuesta automática. En la app: Mensajes, Herramientas, Preguntas frecuentes.</li>
  <li><strong>Las automatizaciones de Meta Business Suite.</strong> En Bandeja de entrada, Automatizaciones: una respuesta instantánea al primer mensaje, un mensaje de ausencia fuera de horario, respuestas a palabras clave como «precio» y un mensaje directo a quien comenta una publicación. Las de palabras clave y comentarios se crean desde el ordenador.</li>
  <li><strong>Respuestas guardadas.</strong> No contestan solas, pero ahorran escribir: guardas un mensaje con un atajo y lo usas en cualquier chat.</li>
</ul>
<p>Dos avisos. Meta advierte de que algunas funciones de mensajería no están disponibles para empresas de Europa, sin decir cuáles: si no ves alguna, puede ser por eso. Y ninguna da la cita: todas contestan con un texto fijo, y el paciente sigue sin hueco. Lo cuentan la <a href="https://help.instagram.com/561062241952036/" rel="noopener">ayuda de Instagram</a> y la de <a href="https://www.facebook.com/business/help/318238182723007" rel="noopener">Meta Business Suite</a>, consultadas en diciembre de 2026.</p>
<p>Para que conteste algo que entienda la pregunta y mire tu agenda hay que conectar una herramienta a los mensajes de la cuenta, a través de la API de Instagram. El dueño de la cuenta permite el acceso a los mensajes en los ajustes de Instagram, y la herramienta puede contestar durante las 24 horas siguientes al último mensaje del paciente (<a href="https://developers.facebook.com/docs/instagram-platform/overview" rel="noopener">plataforma de Instagram para desarrolladores</a>). Es lo que necesita un asistente como Sofía, que contesta en menos de un minuto.</p>

<h2 id="que-hace">Qué hace Sofía con los mensajes directos</h2>
<ol class="g-steps">
  <li><span><b>Contesta en menos de un minuto.</b> A cualquier hora, con el nombre de tu clínica.</span></li>
  <li><span><b>Responde a lo que le han preguntado.</b> Si el tratamiento tiene precio en tu información, lo da; si depende de lo que vea el doctor, lo explica y ofrece la primera visita.</span></li>
  <li><span><b>Pregunta lo justo.</b> El motivo y si es su primera visita.</span></li>
  <li><span><b>Ofrece dos huecos concretos de tu agenda.</b> Un «¿el jueves a las 16:00 o el viernes a las 11:30?» se contesta con una palabra.</span></li>
  <li><span><b>Pide nombre y teléfono y confirma la cita.</b> En una de las horas que le reservas, y te avisa al momento con los datos del paciente.</span></li>
</ol>
<p>Lo mismo hace en el WhatsApp y en el Messenger de tu clínica. Lo contamos en <a href="/whatsapp-clinica-dental">WhatsApp para clínicas dentales</a>.</p>

<h2 id="precio">Cómo contestar al «¿precio?»</h2>
<p>Es la pregunta más frecuente en Instagram y la que peor se suele contestar. Una buena respuesta tiene tres partes, y cabe en tres mensajes cortos:</p>
<ol>
  <li><strong>La cifra que publicas.</strong> «La carilla de porcelana está desde 350 € por diente.» Un «desde» honesto vale más que un «depende».</li>
  <li><strong>De qué depende el precio final.</strong> «Cuántas hacen falta lo ve el doctor en la primera visita.» Así el paciente entiende por qué tiene que venir.</li>
  <li><strong>Una cita concreta.</strong> «¿Le busco hueco? Tengo el jueves a las 16:00 o el viernes a las 11:30.»</li>
</ol>
<p>Si no publicas precios, la respuesta cambia en la primera parte: se explica que el presupuesto depende de cada caso y que en la primera visita se lo dan sin compromiso. La tercera parte, la cita, no cambia nunca. Sofía contesta así, con los precios y las condiciones que tú le das; no se inventa precios ni promociones.</p>

<h2 id="anuncios">Los anuncios de Instagram</h2>
<p>Con los anuncios pasa lo mismo, pero cada contacto te ha costado dinero:</p>
<ul>
  <li><strong>Si tu anuncio lleva a un mensaje directo</strong>, Sofía contesta ese mensaje como cualquier otro, en segundos.</li>
  <li><strong>Si lleva a un formulario</strong>, a quien lo rellena Sofía le escribe por WhatsApp en segundos, le pregunta qué necesita y le da cita.</li>
</ul>
<p>Qué cifras mirar en esas campañas y por qué el tiempo de respuesta pesa tanto: <a href="/leads-clinica-dental">leads de Facebook e Instagram Ads</a>.</p>

<h2 id="comentarios">¿Y los comentarios públicos?</h2>
<p>Un comentario como «¿precio?» debajo de una publicación es una buena señal, pero no es el sitio para dar una cita. Contesta en público con una frase amable que invite a escribir por mensaje directo, por ejemplo: «¡Gracias! Te contamos todo por mensaje directo». Ahí la conversación es privada, y Sofía le contesta en segundos.</p>

<div class="g-inline-cta">
  <b>Mira cómo contesta Sofía</b>
  <p>La demo es el WhatsApp de una clínica de ejemplo; en Instagram contesta igual. Pregúntale un precio con una sola palabra.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿Instagram tiene respuestas automáticas?",
      a: "Sí, para cuentas profesionales: hasta cuatro preguntas frecuentes con respuesta automática, y en Meta Business Suite, respuesta instantánea, mensaje de ausencia y respuestas a palabras clave y a comentarios. Contestan con un texto fijo: no dan la cita.",
    },
    {
      q: "¿Sofía contesta los mensajes directos de Instagram de mi clínica?",
      a: "Sí. Contesta en menos de un minuto los mensajes directos de la cuenta de tu clínica, con tu información, y da la cita en tu agenda.",
    },
    {
      q: "¿Y a quien rellena un formulario de mis anuncios de Instagram?",
      a: "Le escribe por WhatsApp en segundos, con el nombre de tu clínica, le pregunta qué necesita y le ofrece dos huecos de tu agenda.",
    },
    {
      q: "¿Da precios por Instagram?",
      a: "Solo los que tú le pases. Si un tratamiento tiene precio, lo dice; si depende de lo que vea el doctor, lo explica y ofrece la primera visita.",
    },
    {
      q: "¿Puedo seguir publicando y llevando mis redes como siempre?",
      a: "Sí. Sofía se encarga de los mensajes y de dar las citas; lo que publicas y cómo llevas tu perfil no cambia.",
    },
  ],
};
