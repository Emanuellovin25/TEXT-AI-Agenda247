// /reactivar-pacientes-clinica-dental · target search: "reactivar pacientes clínica dental", "pacientes inactivos dentista", "recordar revisión dental WhatsApp"
// What Sofía does today: at six months she writes to patients who haven't come back and offers a slot (index.html, #ademas).
// How the list is chosen is advice for the clinic, not a claim about the product. Build: node scripts/build-pages.cjs
module.exports = {
  order: 8,
  updated: "2026-12-10",
  title: "Reactivar pacientes en una clínica dental · AgendaDental24/7",
  description: "Cómo recuperar a los pacientes de tu clínica dental que llevan meses sin venir: a quién escribir, cuándo y con qué mensaje de WhatsApp para que reserven la revisión.",
  nav: "Reactivar pacientes",
  blurb: "Los pacientes que llevan seis meses sin venir: a quién escribir, cuándo y con qué mensaje para que reserven.",
  h1: "Reactivar pacientes: la revisión de los seis meses, recordada por WhatsApp",
  lead: "Tu clínica ya tiene pacientes que llevan meses sin venir: les toca la revisión o la limpieza y nadie se lo ha recordado. Sofía les escribe por WhatsApp a los seis meses, les ofrece un hueco y les da la cita.",
  chat: {
    day: "Martes",
    alt: "Conversación de ejemplo en WhatsApp: un martes a las 10:02 Sofía, de Dental Sonrisa, le recuerda a Luis que hace seis meses de su última limpieza; Luis contesta a las 13:15 y Sofía le da cita el jueves a las 18:00.",
    caption: "Ejemplo: Sofía escribe a Luis por la mañana. Él contesta en su descanso de mediodía y sale con cita para el jueves.",
    messages: [
      { from: "sofia", time: "10:02", text: "Hola, Luis. Te escribe Sofía, de Dental Sonrisa 👋" },
      { from: "sofia", time: "10:02", text: "Ya hace seis meses de tu última limpieza. ¿Te busco hueco?" },
      { from: "patient", time: "13:15", text: "Uy, se me había pasado. Sí, mejor por la tarde" },
      { from: "sofia", time: "13:15", text: "Tengo el jueves a las 18:00 o el viernes a las 17:30" },
      { from: "patient", time: "13:16", text: "Jueves" },
      { from: "sofia", time: "13:16", text: "Hecho, Luis: revisión el jueves a las 18:00. ¡Hasta el jueves!" },
    ],
  },
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>Muchos pacientes que no vuelven no se han ido a otra clínica: simplemente nadie les ha recordado que les toca. Un WhatsApp con su nombre, el motivo y un hueco concreto es la forma más sencilla de que reserven. Sofía lo envía a los seis meses.</p>
</div>

<h2 id="los-que-ya-tienes">Los pacientes que ya tienes</h2>
<p>Un paciente que ya ha venido te conoce, sabe dónde estás y confía en tu equipo. No hay que convencerle de nada ni pagar un anuncio para que te encuentre: solo hay que recordarle que le toca.</p>
<p>Por eso la reactivación es una de las formas más baratas de llenar huecos de la agenda, sobre todo en las semanas flojas.</p>

<h2 id="por-que-no-vuelven">Por qué no vuelven</h2>
<ul>
  <li><strong>Se les pasa.</strong> La revisión no duele, así que nunca es urgente, y seis meses pasan sin darse cuenta.</li>
  <li><strong>Cuando se acuerdan, no es buen momento.</strong> Están en el trabajo o la clínica está cerrada, y lo dejan para otro día.</li>
  <li><strong>Nadie les llama.</strong> «Llamar a los de revisión» es la tarea que siempre se queda para mañana: llamar uno a uno lleva horas y la mitad no lo coge.</li>
</ul>

<h2 id="que-hace">Qué hace Sofía</h2>
<ol class="g-steps">
  <li><span><b>Escribe a los seis meses.</b> Por WhatsApp, desde el WhatsApp de tu clínica, con el nombre del paciente.</span></li>
  <li><span><b>Le recuerda por qué.</b> Que le toca la revisión o la limpieza, con una pregunta sencilla.</span></li>
  <li><span><b>Le ofrece dos huecos de tu agenda</b> en cuanto contesta, también si contesta de noche o en fin de semana.</span></li>
  <li><span><b>Le da la cita y te avisa.</b> La cita queda en tu agenda, con los datos del paciente.</span></li>
</ol>
<p class="g-wa">{{wa}}<span><small>A los seis meses · reactivación</small>Luis, ya te toca la revisión. ¿Te busco hueco esta semana?</span></p>

<h2 id="a-quien">A quién escribir</h2>
<p>Antes de empezar conviene decidir quién entra en la lista y quién no:</p>
<div class="g-table">
  <table>
    <caption>Quién entra en la lista de reactivación</caption>
    <thead><tr><th scope="col">Paciente</th><th scope="col">¿Le escribes?</th></tr></thead>
    <tbody>
      <tr><th scope="row">Seis meses o más desde su última revisión o limpieza</th><td>Sí</td></tr>
      <tr><th scope="row">Ya tiene una cita puesta</th><td>No: ya va a venir</td></tr>
      <tr><th scope="row">Está a mitad de un tratamiento con citas programadas</th><td>No: de eso se encarga la agenda del tratamiento</td></tr>
      <tr><th scope="row">Ha pedido que no le escribáis</th><td>Nunca</td></tr>
    </tbody>
  </table>
</div>

<h2 id="mensaje">Cómo escribir el mensaje</h2>
<ol>
  <li><strong>Con su nombre y el nombre de la clínica.</strong> Que sepa quién le escribe desde el primer segundo.</li>
  <li><strong>Con el motivo concreto.</strong> «Ya hace seis meses de tu última limpieza» funciona mejor que «Te echamos de menos».</li>
  <li><strong>Con una pregunta que se conteste con un sí.</strong> «¿Te busco hueco?» Y, cuando contesta, dos huecos concretos.</li>
  <li><strong>Sin promociones metidas con calzador.</strong> Es un recordatorio de salud, no un folleto.</li>
  <li><strong>A una hora normal.</strong> Entre semana y de día; nunca de madrugada ni el domingo por la noche.</li>
</ol>

<h2 id="respeto">Escribe solo a tus pacientes, y con respeto</h2>
<p>La reactivación funciona porque es un mensaje que el paciente espera de su clínica: un recordatorio de algo que le toca. Escribe solo a pacientes de tu clínica, para algo relacionado con su salud dental, y deja de escribir a quien te lo pida.</p>

<div class="g-inline-cta">
  <b>Mira cómo escribe Sofía a tus pacientes</b>
  <p>En la demo le escribes tú como si fueras un paciente; así de cercana es cuando escribe ella primero.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿Cuándo escribe Sofía a un paciente que no ha vuelto?",
      a: "A los seis meses, por WhatsApp, desde el WhatsApp de tu clínica, para recordarle que le toca la revisión y ofrecerle un hueco.",
    },
    {
      q: "¿Qué pasa cuando el paciente contesta?",
      a: "Sofía le ofrece dos huecos de tu agenda, le da la cita y te avisa con sus datos. Da igual que conteste a mediodía, de noche o en fin de semana.",
    },
    {
      q: "¿Cada cuánto debería volver un paciente?",
      a: "Depende de cada paciente y de lo que indique su dentista: para muchos, la revisión y la limpieza son cada seis meses o cada año. Sofía escribe a los seis meses.",
    },
    {
      q: "¿Desde qué número escribe Sofía?",
      a: "Desde el WhatsApp de tu clínica, con su nombre, como en el resto de conversaciones. La conversación queda en tu WhatsApp.",
    },
  ],
};
