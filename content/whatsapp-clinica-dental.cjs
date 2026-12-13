// /whatsapp-clinica-dental · target search: "WhatsApp para clínicas dentales", "WhatsApp Business clínica dental"
// Only what Sofía does today (index.html, api/_prompt.js). Build: node scripts/build-pages.cjs
module.exports = {
  order: 2,
  updated: "2026-12-10",
  title: "WhatsApp para clínicas dentales · AgendaDental24/7",
  description: "Cómo contestar el WhatsApp de tu clínica dental en menos de un minuto, también de noche, y dar la cita sin coger el móvil. Qué hace WhatsApp Business y qué no.",
  nav: "WhatsApp para clínicas dentales",
  blurb: "Por qué los mensajes automáticos de WhatsApp Business no dan citas, qué hace Sofía en tu WhatsApp y seis reglas para contestar bien.",
  h1: "WhatsApp para clínicas dentales: cada paciente, contestado en menos de un minuto",
  lead: "Tus pacientes ya te escriben por WhatsApp. El problema es quién les contesta mientras estás en consulta, a las diez de la noche o un sábado. Sofía les contesta desde el WhatsApp de tu clínica, les da cita en tu agenda y te avisa.",
  chat: {
    day: "Sábado",
    alt: "Conversación de ejemplo en WhatsApp: un sábado a las 10:12 un paciente escribe que le duele mucho una muela y Sofía, de Dental Sonrisa, le da prioridad y le ofrece hoy a las 12:30 o el lunes a las 9:00.",
    caption: "Ejemplo: un sábado por la mañana, un paciente con dolor. Sofía le da prioridad y le ofrece el primer hueco libre.",
    messages: [
      { from: "patient", time: "10:12", text: "Hola, me duele mucho una muela desde ayer" },
      { from: "sofia", time: "10:12", text: "Hola, le atiende Sofía, de Dental Sonrisa. Siento lo de la muela" },
      { from: "sofia", time: "10:12", text: "¿Es un dolor fuerte o se le ha hinchado la cara?" },
      { from: "patient", time: "10:13", text: "Fuerte, no me deja dormir" },
      { from: "sofia", time: "10:13", text: "Entiendo. Le busco el primer hueco libre" },
      { from: "sofia", time: "10:13", text: "Hoy a las 12:30 o el lunes a las 9:00. ¿Cuál prefiere?" },
      { from: "patient", time: "10:14", text: "Hoy a las 12:30" },
      { from: "sofia", time: "10:14", text: "Perfecto. ¿Me dice su nombre y apellidos para la cita?" },
    ],
  },
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>Para que WhatsApp te traiga citas hace falta que alguien conteste en minutos, pregunte lo justo y ofrezca un hueco concreto. Los mensajes automáticos de WhatsApp Business avisan de que contestarás luego. Sofía contesta ya y da la cita.</p>
</div>

<h2 id="quien-contesta">El problema no es WhatsApp, es quién contesta</h2>
<p>WhatsApp es la forma más cómoda de pedir cita: el paciente escribe cuando puede, desde el sofá o en el descanso del trabajo, sin esperar a que alguien coja el teléfono. Pero los mensajes llegan cuando llegan: mientras estás con un paciente en el sillón, mientras tu recepcionista cobra a otro o atiende el teléfono, por la noche y el fin de semana.</p>
<p>Cada mensaje que espera horas es un paciente que, mientras tanto, puede escribir a otra clínica. Y cuando por fin le contestas, a lo mejor ya tiene cita.</p>
<ul class="g-vs" aria-label="El mismo paciente, sin Sofía y con Sofía">
  <li class="is-lost"><b>Sin Sofía:</b> le llamas al acabar la consulta y ya tiene cita en otra clínica.</li>
  <li class="is-won"><b>Con Sofía:</b> le contesta al momento y la cita es contigo.</li>
</ul>

<h2 id="respuesta-automatica">¿Cómo poner un mensaje de respuesta automática en WhatsApp Business?</h2>
<p>En la app de WhatsApp Business, la respuesta automática se llama <strong>mensaje de ausencia</strong> y se configura en un minuto desde la pestaña Herramientas, igual en Android que en iPhone:</p>
<ol class="g-steps">
  <li><span><b>En Herramientas, toca «Mensaje de ausencia».</b></span></li>
  <li><span><b>Activa «Enviar mensaje de ausencia» y escribe el texto.</b> Tienes uno que no espanta en las <a href="/mensajes-whatsapp-clinica-dental#fuera-de-horario">plantillas de WhatsApp</a>.</span></li>
  <li><span><b>En «Programar», elige cuándo sale:</b> «Enviar siempre», «Horario personalizado» o «Fuera del horario comercial». Esta última, la más útil para una clínica, solo aparece si has puesto tu horario en el perfil de empresa.</span></li>
  <li><span><b>En «Destinatarios», elige a quién:</b> «Todos», «Los que no están en la libreta de contactos», «Todos, excepto a…» o «Enviar solo a…». Y guarda.</span></li>
</ol>
<p>En el mismo sitio están el <strong>mensaje de bienvenida</strong>, que sale cuando alguien te escribe por primera vez o después de 14 días sin escribirte, y las <strong>respuestas rápidas</strong>: hasta 50 mensajes guardados que sacas escribiendo «/» en cualquier chat. Para que salga el mensaje de ausencia, el móvil tiene que estar conectado a internet. Son los pasos del <a href="https://faq.whatsapp.com/2565868990219715/" rel="noopener">servicio de ayuda de WhatsApp</a>, consultado en diciembre de 2026.</p>

<h2 id="whatsapp-business">Por qué una respuesta automática no da citas</h2>
<p>Las tres herramientas están bien, pero ninguna da la cita:</p>
<ul>
  <li><strong>El mensaje de bienvenida</strong> saluda, pero no contesta lo que el paciente ha preguntado.</li>
  <li><strong>El mensaje de ausencia</strong> le dice que le contestarás más tarde. Es decir, le invita a seguir buscando.</li>
  <li><strong>Las respuestas rápidas</strong> ahorran escribir, pero alguien tiene que estar delante del móvil para enviarlas.</li>
</ul>
<p>Sofía hace lo que haría tu mejor recepcionista si estuviera siempre libre: lee lo que ha escrito el paciente, le contesta, le pregunta lo justo, mira tu agenda y le da la cita.</p>

<h2 id="que-hace">Qué hace Sofía en el WhatsApp de tu clínica</h2>
<ol class="g-steps">
  <li><span><b>Contesta en segundos.</b> También de noche, en fin de semana y en festivo.</span></li>
  <li><span><b>Pregunta el motivo y si es su primera visita.</b> Dolor, limpieza, ortodoncia, implantes, una muela rota…</span></li>
  <li><span><b>Resuelve las dudas con tu información.</b> Precios, financiación, horarios, dirección. Si un dato no lo tiene, no lo inventa: dice que se lo confirman en la visita y ofrece la cita.</span></li>
  <li><span><b>Ofrece dos huecos concretos de tu agenda.</b> Y con dolor fuerte, un flemón o un diente roto, el primero libre.</span></li>
  <li><span><b>Pide nombre y teléfono, confirma y reserva.</b> Repite todo en un mensaje antes de reservar, da la cita en una de las horas que le reservas y te avisa con los datos del paciente.</span></li>
</ol>

<h2 id="tu-numero">Tu número, tu nombre, tus conversaciones</h2>
<p>Sofía escribe desde el WhatsApp de tu clínica: el paciente ve el nombre de tu clínica, como en la demo, y la conversación queda en tu WhatsApp. Tus pacientes no tienen que instalar nada: siguen escribiendo donde ya te escribían.</p>
<p>Lo mismo en Instagram y Messenger, y con los formularios: a quien rellena uno en tus anuncios o en tu web, Sofía le escribe por WhatsApp en segundos.</p>

<h2 id="por-su-cuenta">Lo que Sofía escribe sin que nadie le escriba</h2>
<p>WhatsApp no solo sirve para contestar. Sofía escribe por su cuenta en cuatro momentos, y el primero, el recordatorio de la cita, lo envía dos veces: 24 horas y 2 horas antes.</p>
<p class="g-wa">{{wa}}<span><small>24 horas antes · recordatorio</small>Carlos, te recordamos tu cita de mañana a las 17:30. ¡Te esperamos!</span></p>
<p class="g-wa">{{wa}}<span><small>Al salir de la cita · reseñas en Google</small>Gracias por venir, Ana. ¿Nos dejas una reseña en Google?</span></p>
<p class="g-wa">{{wa}}<span><small>A los seis meses · reactivación</small>Luis, ya te toca la revisión. ¿Te busco hueco esta semana?</span></p>
<p class="g-wa">{{wa}}<span><small>Si no llega a reservar · seguimiento</small>Marta, ¿sigues buscando cita? Me queda un hueco el jueves.</span></p>

<h2 id="reglas">Seis reglas para el WhatsApp de una clínica dental</h2>
<p>Sirven contestes tú, tu recepcionista o Sofía:</p>
<ol>
  <li><strong>Contesta en minutos, no en horas.</strong> Quien pide cita por WhatsApp puede estar escribiendo a otras clínicas a la vez.</li>
  <li><strong>Ofrece dos huecos concretos.</strong> «¿Cuándo te viene bien?» abre una conversación de diez mensajes; «¿el jueves a las 10:00 o a las 17:30?» se contesta con uno.</li>
  <li><strong>Pregunta lo justo.</strong> Motivo, si es su primera visita, nombre y teléfono. El resto, en la clínica.</li>
  <li><strong>Confirma todo en un solo mensaje.</strong> Nombre, motivo, día y hora. Así nadie se presenta el día que no es.</li>
  <li><strong>No diagnostiques por WhatsApp.</strong> Con dolor fuerte, un flemón o un diente roto, lo que el paciente necesita es el primer hueco libre, no un consejo por escrito.</li>
  <li><strong>Pide solo los datos necesarios.</strong> Para dar una cita no hace falta el historial: nombre, teléfono y motivo bastan. Es lo que pide el principio de minimización de datos del RGPD.</li>
</ol>
<p>Sofía sigue estas seis reglas en cada conversación.</p>

<div class="g-inline-cta">
  <b>Escríbele al WhatsApp de la clínica de ejemplo</b>
  <p>Pide cita como lo haría un paciente y mira cuánto tarda Sofía en contestarte y en darte un hueco.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿Sofía escribe desde el número de WhatsApp de mi clínica?",
      a: "Sí. Tus pacientes ven el nombre de tu clínica, como en la demo, y la conversación queda en tu WhatsApp.",
    },
    {
      q: "¿Cómo pongo un mensaje automático en WhatsApp Business?",
      a: "En la pestaña Herramientas, toca «Mensaje de ausencia», actívalo, escribe el texto y elige en «Programar» cuándo sale (por ejemplo, «Fuera del horario comercial») y en «Destinatarios» a quién. Avisa de que contestarás luego, pero no da la cita.",
    },
    {
      q: "¿Contesta de noche y en festivo?",
      a: "Sí. Contesta en segundos a cualquier hora, también de noche, en fin de semana y en festivo, y te pasa cada cita al momento, para que la veas por la mañana.",
    },
    {
      q: "¿Da precios por WhatsApp?",
      a: "Solo los que tú le pases. Si un tratamiento tiene precio, lo dice; si depende de lo que vea el doctor, lo explica y ofrece la primera visita. No se inventa precios ni promociones.",
    },
    {
      q: "¿Qué datos le pide al paciente?",
      a: "Los necesarios para la cita: el motivo, si es su primera visita, su nombre y su teléfono. Antes de reservar le confirma todo en un solo mensaje.",
    },
  ],
};
