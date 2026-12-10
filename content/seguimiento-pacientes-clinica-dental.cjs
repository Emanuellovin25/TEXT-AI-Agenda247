// /seguimiento-pacientes-clinica-dental · target search: "seguimiento de pacientes clínica dental", "seguimiento leads clínica dental", "paciente no reserva cita"
// What Sofía does today: she writes again to whoever doesn't get as far as booking (index.html, #ademas; the leads' FAQ).
// How often and when she writes again is not stated anywhere, so not here either. Quoted budgets are advice for the clinic, not a feature.
// Build: node scripts/build-pages.cjs
module.exports = {
  order: 9,
  updated: "2026-12-10",
  title: "Seguimiento de pacientes en clínicas dentales · AgendaDental24/7",
  description: "Qué hacer con el paciente que pregunta un precio, dice «lo pienso» y no reserva: cómo hacer el seguimiento por WhatsApp sin agobiar y recuperar la cita.",
  nav: "Seguimiento de pacientes",
  blurb: "El paciente que pregunta, dice «lo pienso» y desaparece: cómo volver a escribirle sin agobiar y recuperar la cita.",
  h1: "Seguimiento de pacientes: a quien preguntó y no reservó, vuelve a escribirle",
  lead: "Muchos pacientes preguntan un precio, dicen «lo pienso» y desaparecen. No es un no: es un «ahora no». Sofía vuelve a escribirles por WhatsApp con un mensaje corto y un hueco concreto, y les da la cita cuando están listos.",
  chat: {
    day: "Hoy",
    alt: "Conversación de ejemplo en WhatsApp: Marta preguntó por una limpieza y no reservó; Sofía, de Dental Sonrisa, le vuelve a escribir «Marta, ¿sigues buscando cita? Me queda un hueco el jueves», Marta contesta que sí y sale con cita el jueves a las 17:30.",
    caption: "Ejemplo: Marta preguntó por una limpieza y no llegó a reservar. Sofía le vuelve a escribir con un hueco concreto.",
    messages: [
      { from: "note", text: "Marta preguntó el precio de una limpieza y dijo que se lo pensaba" },
      { from: "sofia", time: "18:20", text: "Marta, ¿sigues buscando cita? Me queda un hueco el jueves" },
      { from: "patient", time: "18:34", text: "¡Sí! Se me había olvidado. ¿A qué hora?" },
      { from: "sofia", time: "18:34", text: "A las 17:30. ¿Te lo reservo?" },
      { from: "patient", time: "18:35", text: "Perfecto" },
      { from: "sofia", time: "18:35", text: "Hecho, Marta: limpieza el jueves a las 17:30. ¡Te esperamos!" },
    ],
  },
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>Quien pregunta y no reserva casi nunca ha dicho que no: se ha distraído, quería mirar su agenda o comparar. Un segundo mensaje corto, con su nombre y un hueco concreto, es la forma más sencilla de recuperarlos. Sofía lo envía a quien no llega a reservar.</p>
</div>

<h2 id="lo-pienso">«Lo pienso» no es un no</h2>
<p>Detrás de un paciente que pregunta y desaparece suele haber algo de esto:</p>
<ul>
  <li><strong>Se distrajo.</strong> Estaba escribiendo en el autobús, llegó a su parada y se olvidó.</li>
  <li><strong>Tenía que mirar su agenda</strong>, o la de sus hijos, antes de comprometerse a una hora.</li>
  <li><strong>Estaba comparando.</strong> Preguntó en dos o tres clínicas y todavía no ha decidido.</li>
  <li><strong>Le da respeto.</strong> El dentista impone, y si nadie le empuja un poco, lo va dejando.</li>
</ul>
<p>En los cuatro casos, un segundo mensaje en el momento justo convierte el «lo pienso» en una cita. Sin él, esos pacientes se quedan en el aire o acaban en la clínica que sí volvió a escribirles.</p>

<h2 id="quien">Quién necesita seguimiento</h2>
<ul>
  <li><strong>Quien preguntó por WhatsApp, Instagram o Messenger</strong> y no llegó a reservar.</li>
  <li><strong>Quien rellenó un formulario de tus anuncios o de tu web</strong> y no contestó o no cerró la cita. Lo contamos en <a href="/leads-clinica-dental">leads de Facebook e Instagram Ads</a>.</li>
  <li><strong>Quien pidió cita y no confirmó la hora.</strong> Le ofreciste dos huecos y no eligió ninguno.</li>
</ul>
<p>Los presupuestos que se dan en la consulta y no se aceptan merecen su propio seguimiento, normalmente por parte de quien los explicó, que conoce el caso.</p>

<h2 id="como">Cómo hacer un buen seguimiento</h2>
<ol>
  <li><strong>Corto.</strong> Una línea. «Marta, ¿sigues buscando cita?» se lee en un segundo.</li>
  <li><strong>Con su nombre</strong>, para que sepa que no es un mensaje masivo.</li>
  <li><strong>Con un hueco concreto.</strong> «Me queda un hueco el jueves» es más fácil de aceptar que «avísanos cuando quieras».</li>
  <li><strong>Sin presión.</strong> Nada de «últimas plazas» ni de «oferta que acaba hoy» si no es verdad.</li>
  <li><strong>Pocas veces.</strong> Uno o dos mensajes bien puestos funcionan; diez son acoso. Y un «no, gracias» se respeta.</li>
</ol>

<h2 id="sofia">Lo que hace Sofía</h2>
<ol class="g-steps">
  <li><span><b>Vuelve a escribir a quien no llega a reservar.</b> Por WhatsApp, desde el WhatsApp de tu clínica, con su nombre y un hueco concreto.</span></li>
  <li><span><b>Si contesta, sigue la conversación donde la dejó.</b> Le ofrece huecos de tu agenda y resuelve sus dudas con tu información.</span></li>
  <li><span><b>Le da la cita y te avisa.</b> La cita queda en tu agenda, con los datos del paciente.</span></li>
</ol>
<p class="g-wa">{{wa}}<span><small>Si no llega a reservar · seguimiento</small>Marta, ¿sigues buscando cita? Me queda un hueco el jueves.</span></p>
<ul class="g-vs" aria-label="El mismo paciente, sin seguimiento y con seguimiento">
  <li class="is-lost"><b>Sin seguimiento:</b> «Lo pienso». No vuelves a saber de ella.</li>
  <li class="is-won"><b>Con Sofía:</b> un segundo mensaje con un hueco concreto y la cita del jueves en tu agenda.</li>
</ul>
<p>Es uno de los cuatro momentos en los que Sofía escribe sin que nadie le haya escrito. Los otros son el <a href="/recordatorio-citas-whatsapp-clinica-dental">recordatorio de la cita</a>, las <a href="/resenas-google-clinica-dental">reseñas en Google</a> al salir de la cita y la <a href="/reactivar-pacientes-clinica-dental">revisión de los seis meses</a>.</p>

<div class="g-inline-cta">
  <b>Escríbele y déjala a medias</b>
  <p>En la demo puedes preguntar un precio como haría un paciente indeciso y ver cómo contesta Sofía.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿A quién hace seguimiento Sofía?",
      a: "A quien habló con ella o rellenó un formulario de tus anuncios o de tu web y no llegó a reservar.",
    },
    {
      q: "¿Qué mensaje envía?",
      a: "Uno corto, por WhatsApp, con el nombre del paciente y un hueco concreto. Por ejemplo: «Marta, ¿sigues buscando cita? Me queda un hueco el jueves.»",
    },
    {
      q: "¿Me avisa si el paciente acaba reservando?",
      a: "Sí. Cuando la cita queda en tu agenda, te llega un aviso con los datos del paciente.",
    },
    {
      q: "¿Cuántas veces conviene volver a escribir?",
      a: "Pocas: uno o dos mensajes bien puestos funcionan mejor que muchos. Y si el paciente dice que no, se respeta.",
    },
  ],
};
