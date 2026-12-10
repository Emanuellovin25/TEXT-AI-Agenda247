// /resenas-google-clinica-dental · target search: "conseguir reseñas Google clínica dental", "pedir reseñas pacientes dentista"
// What Sofía does today: she asks for a Google review by WhatsApp when the patient leaves the appointment (index.html, #ademas).
// Nothing here says she answers reviews. The rules quoted are Google Maps' own content rules (no incentives, no asking only happy customers).
// Build: node scripts/build-pages.cjs
module.exports = {
  order: 7,
  updated: "2026-12-10",
  title: "Reseñas en Google para clínicas dentales · AgendaDental24/7",
  description: "Cómo conseguir más reseñas en Google para tu clínica dental: cuándo pedirlas, con qué mensaje, qué prohíbe Google y cómo contestar a las negativas sin dar datos de salud.",
  nav: "Reseñas en Google",
  blurb: "Cuándo y cómo pedir la reseña, qué prohíbe Google y cómo contestar a las malas sin dar datos del paciente.",
  h1: "Reseñas en Google para clínicas dentales: pídelas al salir de la cita",
  lead: "Un paciente contento rara vez deja una reseña por su cuenta: hay que pedírsela, y en el momento. Sofía le escribe por WhatsApp al salir de la cita, le da las gracias y le pide su reseña en Google.",
  chat: {
    alt: "Conversación de ejemplo en WhatsApp: a las 12:41, al salir de su cita, Sofía, de Dental Sonrisa, le da las gracias a Ana, le pide una reseña en Google con el enlace y Ana contesta que la deja.",
    caption: "Ejemplo: la cita de Ana acaba a las 12:30. A las 12:41, con la visita aún reciente, Sofía le pide la reseña.",
    messages: [
      { from: "sofia", time: "12:41", text: "Gracias por venir hoy, Ana 😊" },
      { from: "sofia", time: "12:41", text: "¿Nos dejas una reseña en Google? Ayuda mucho a otros pacientes" },
      { from: "sofia", time: "12:41", text: "Aquí puedes dejarla: g.page/r/dental-sonrisa/review" },
      { from: "patient", time: "12:52", text: "¡Claro! La doctora ha sido un encanto" },
      { from: "sofia", time: "12:52", text: "¡Muchas gracias, Ana! Nos vemos en la revisión" },
    ],
  },
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>Las reseñas se consiguen pidiéndolas: a todos los pacientes, justo al salir de la cita, con un mensaje corto y el enlace directo a tu ficha. Sin descuentos a cambio y sin elegir a quién: Google prohíbe las dos cosas.</p>
</div>

<h2 id="por-que">Por qué las reseñas pesan tanto en una clínica dental</h2>
<p>Quien busca dentista suele empezar en Google: «dentista cerca de mí», «clínica dental» y el nombre de su barrio. Lo primero que ve son las fichas de Google Maps, con sus estrellas, su número de reseñas y las últimas opiniones. Antes de escribirte, ya ha leído lo que dicen de ti otros pacientes.</p>
<p>Además, Google explica en su propia ayuda para negocios que las reseñas influyen en cómo se muestra una ficha en las búsquedas locales. Más reseñas y más recientes son, a la vez, más confianza y más visibilidad.</p>

<h2 id="momento">El mejor momento para pedirla</h2>
<p>Justo después de la cita. El paciente acaba de salir, se acuerda del trato de la recepción, de la doctora, de que no le dolió. Al día siguiente ya está en otra cosa; a la semana, ni se acuerda.</p>
<ul class="g-vs" aria-label="La misma petición, en dos momentos">
  <li class="is-lost"><b>Una semana después:</b> «¿Quién era Dental Sonrisa?». La reseña no llega.</li>
  <li class="is-won"><b>Al salir de la cita:</b> la experiencia está reciente y la reseña se escribe en un minuto.</li>
</ul>

<h2 id="como-pedirla">Cómo pedirla</h2>
<ol>
  <li><strong>Con su nombre.</strong> «Gracias por venir hoy, Ana» no suena a mensaje automático.</li>
  <li><strong>Una sola petición, corta.</strong> Sin párrafos sobre lo importante que es para vosotros.</li>
  <li><strong>Con el enlace directo.</strong> Desde tu Perfil de Empresa de Google puedes copiar el enlace que abre directamente el formulario de la reseña. Si el paciente tiene que buscar tu ficha, no la deja.</li>
  <li><strong>Por WhatsApp.</strong> Se lee en el momento y el enlace se abre con un toque.</li>
  <li><strong>A todos.</strong> No solo a los que crees que están contentos (ahora vemos por qué).</li>
</ol>

<h2 id="que-no">Lo que Google no permite</h2>
<p>Las normas de contenido de Google Maps son claras, y saltárselas puede costar que Google elimine reseñas o restrinja tu ficha:</p>
<ul>
  <li><strong>Nada a cambio.</strong> Ni un descuento en la próxima limpieza ni un sorteo por dejar la reseña.</li>
  <li><strong>No pedirla solo a los contentos.</strong> Preguntar primero «¿qué tal?» y mandar el enlace solo a quien contesta bien es justo lo que Google prohíbe: pedir reseñas de forma selectiva.</li>
  <li><strong>No escribirlas vosotros.</strong> Ni el equipo, ni familiares, ni una empresa que las vende.</li>
</ul>

<h2 id="contestar">Cómo contestar a las reseñas, también a las malas</h2>
<p>Contesta a todas: a las buenas con un agradecimiento breve y personal; a las malas, con calma. Quien lee tu ficha mira más cómo contestas a una mala reseña que la reseña en sí.</p>
<ul>
  <li><strong>No discutas en público.</strong> Agradece la opinión, lamenta la experiencia e invita a hablarlo por teléfono o en la clínica.</li>
  <li><strong>No des datos de salud.</strong> En una respuesta pública no confirmes que es paciente ni hables de su tratamiento, aunque él lo haya contado. Son datos de salud y están especialmente protegidos.</li>
  <li><strong>Contesta pronto.</strong> Una mala reseña sin respuesta durante semanas parece una clínica que no escucha.</li>
</ul>

<h2 id="sofia">Lo que hace Sofía</h2>
<p>Sofía pide la reseña por WhatsApp al salir de la cita, desde el WhatsApp de tu clínica, con un mensaje corto. Es uno de los cuatro momentos en los que escribe sin que nadie le haya escrito; los otros son el <a href="/recordatorio-citas-whatsapp-clinica-dental">recordatorio de la cita</a>, la <a href="/reactivar-pacientes-clinica-dental">revisión de los seis meses</a> y el <a href="/seguimiento-pacientes-clinica-dental">seguimiento de quien no llegó a reservar</a>.</p>
<p class="g-wa">{{wa}}<span><small>Al salir de la cita · reseñas en Google</small>Gracias por venir, Ana. ¿Nos dejas una reseña en Google?</span></p>

<div class="g-inline-cta">
  <b>Conoce a Sofía antes de que pida tus reseñas</b>
  <p>Escríbele como un paciente en la demo: así suena cuando habla con los tuyos.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿Cuándo pide Sofía la reseña?",
      a: "Al salir de la cita, por WhatsApp, desde el WhatsApp de tu clínica, cuando la visita aún está reciente.",
    },
    {
      q: "¿Puedo ofrecer un descuento a cambio de una reseña?",
      a: "No. Las normas de contenido de Google Maps prohíben ofrecer dinero, productos o servicios a cambio de reseñas.",
    },
    {
      q: "¿Puedo pedir la reseña solo a los pacientes contentos?",
      a: "No. Google prohíbe pedir reseñas de forma selectiva. Pide la reseña a todos con el mismo mensaje.",
    },
    {
      q: "¿Cómo contesto a una reseña negativa?",
      a: "Con calma y sin dar datos de salud: agradece la opinión, lamenta la experiencia e invita al paciente a hablarlo por teléfono o en la clínica. En público, no confirmes que es paciente ni hables de su tratamiento.",
    },
  ],
};
