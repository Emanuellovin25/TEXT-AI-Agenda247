// /sobre-nosotros · who we are: the mission, what we want to do, what we believe and what Sofía will never do.
// Opened from "Nosotros" in the menu at the top of every page and from the footer.
// Written for dentists, clinic owners and receptionists, in plain words. Nothing new about the product: only what index.html
// and api/_prompt.js say, plus what the user has told us (Sofía sends the reminders for clinics that use us, 24 h and 2 h
// before the appointment, 2026-12-10).
// If Sofía starts or stops doing something, change "Lo que queremos hacer" and "Lo que Sofía no hace" here too.
// The company's details are the ones in aviso-legal.html. The founder's name, photo and story go in #quien when we have them.
// Build: node scripts/build-pages.cjs
module.exports = {
  listed: false,
  order: 93,
  updated: "2026-12-14",
  schemaType: "AboutPage",
  ogType: "website",
  meta: false,
  related: ["recepcionista-virtual-clinica-dental", "citas-fuera-de-horario-clinica-dental", "calculadora-citas-perdidas"],
  title: "Sobre nosotros: misión y lo que creemos · AgendaDental24/7",
  description: "Por qué hicimos Sofía: que ningún paciente que escribe a una clínica dental se quede sin respuesta. Nuestra misión, en qué creemos y lo que Sofía no hará nunca.",
  nav: "Sobre nosotros",
  h1: "Sobre nosotros: que ningún paciente se quede sin respuesta",
  lead: "En AgendaDental24/7 hacemos a Sofía, una recepcionista virtual para clínicas dentales. Aquí te contamos, sin tecnicismos, por qué la hicimos, qué queremos conseguir, en qué creemos y lo que no hará nunca.",
  closeTitle: "¿Quieres ver si Sofía encaja en tu clínica?",
  closeText: "Escríbele como lo haría uno de tus pacientes. Al final, si te interesa, te propone una llamada de 15 minutos con el creador del sistema, sin compromiso.",
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>Queremos que cada paciente que escribe a una clínica dental tenga respuesta en menos de un minuto, a cualquier hora, y salga de la conversación con su cita. Y que el equipo de la clínica pueda atender a quien tiene delante sin estar pendiente del móvil.</p>
</div>

<h2 id="por-que">Por qué existe AgendaDental24/7</h2>
<p>En una clínica dental los mensajes llegan cuando nadie puede contestarlos. La recepcionista está atendiendo a un paciente o al teléfono, el doctor está en consulta, y muchos pacientes escriben cuando ellos tienen tiempo: a las diez de la noche, un sábado, un festivo.</p>
<p>Ese mensaje espera horas. Y mientras espera, el paciente no siempre espera con él: unos vuelven a escribir, otros llaman, y otros piden cita en la primera clínica que les contesta. La clínica nunca se entera de que lo ha perdido.</p>
<p>Hicimos a Sofía para que ese mensaje tenga respuesta en el momento, con una cita concreta, y para que nadie de la clínica tenga que coger el móvil para darla. Si quieres poner números a tu caso, la <a href="/calculadora-citas-perdidas">calculadora de citas perdidas</a> te ayuda a hacer la cuenta.</p>

<h2 id="mision">Nuestra misión</h2>
<blockquote class="g-quote">
  <p>Que ningún paciente que escribe a una clínica dental se quede sin respuesta, y que cada clínica dé las citas que hoy se le escapan sin cargar más a su equipo.</p>
</blockquote>

<h2 id="que-queremos">Lo que queremos hacer</h2>
<ol class="g-steps">
  <li><span><b>Contestar a cada paciente en menos de un minuto.</b> En WhatsApp, Instagram y Messenger, y a quien rellena un formulario de tus anuncios o de tu web, de día, de noche y en festivo.</span></li>
  <li><span><b>Que el paciente salga con su cita, no con un «le llamamos mañana».</b> Sofía le ofrece dos huecos concretos de tu agenda, le confirma todo en un mensaje y te avisa cuando la cita queda dada.</span></li>
  <li><span><b>Quitarle a la recepción las preguntas que se repiten cada día.</b> Precios, horarios, dirección, si atendéis a niños, si hay financiación: Sofía las contesta con tu información y tu equipo atiende a quien tiene delante.</span></li>
  <li><span><b>Escribir también cuando nadie escribe.</b> Recuerda la cita al paciente 24 horas y 2 horas antes, pide una reseña en Google a quien sale de ella, recuerda la revisión a quien lleva seis meses sin venir y vuelve a escribir a quien preguntó y no llegó a reservar.</span></li>
  <li><span><b>Que la clínica no tenga que cambiar nada.</b> Sofía escribe desde el WhatsApp de tu clínica y da las citas en las horas que le reservas en tu programa de siempre.</span></li>
</ol>

<h2 id="creemos">En qué creemos</h2>
<p>Una recepcionista virtual habla con tus pacientes en nombre de tu clínica. Por eso hay cosas que para nosotros no se negocian:</p>
<ol class="g-steps">
  <li><span><b>La inteligencia artificial ayuda a la recepción, no la sustituye.</b> Sofía contesta cuando tu recepcionista no llega. Lo que pide trato humano sigue siendo de tu equipo, y por la mañana tu recepcionista se encuentra las citas ya dadas.</span></li>
  <li><span><b>Al paciente no se le engaña.</b> Sofía escribe como una recepcionista, pero si alguien le pregunta, dice que es la asistente virtual de la clínica. Nunca lo niega.</span></li>
  <li><span><b>Mejor decir «no lo sé» que inventar.</b> Sofía contesta solo con la información que le da la clínica. Si no sabe algo, dice que se lo confirman en la primera visita y le ofrece cita. Los precios, solo los que tú le pases.</span></li>
  <li><span><b>La salud la decide el dentista.</b> Sofía no da diagnósticos ni recomienda medicamentos. Ante un dolor fuerte, un flemón o un diente roto, le da prioridad y busca el primer hueco libre.</span></li>
  <li><span><b>Los datos de los pacientes son de la clínica.</b> Sofía pide solo lo necesario para la cita: el motivo, si es su primera visita, el nombre y el teléfono. La clínica es la responsable de esos datos y nosotros los tratamos por su cuenta, con un contrato de encargo (artículo 28 del RGPD).</span></li>
  <li><span><b>Hay que ser claros con lo que no hace.</b> Preferimos que sepas desde el principio lo que Sofía no hace a que lo descubras con un paciente delante.</span></li>
</ol>

<h2 id="no-hace">Lo que Sofía no hace</h2>
<ul>
  <li><strong>No contesta llamadas.</strong> Contesta los mensajes escritos. Las llamadas siguen llegando a tu clínica como siempre.</li>
  <li><strong>No da diagnósticos ni consejos médicos.</strong> Para eso está la primera visita.</li>
  <li><strong>No inventa precios ni promociones.</strong> Si un tratamiento depende de lo que vea el doctor, lo explica y ofrece la primera visita.</li>
  <li><strong>No sustituye a tu recepcionista.</strong> Cubre los momentos en los que ella no llega.</li>
</ul>

<h2 id="para-quien">Para quién lo hacemos</h2>
<ul>
  <li><strong>Para el dueño o el doctor de la clínica</strong>, que muchas veces paga anuncios para que le escriban y no sabe cuántos de esos pacientes se pierden porque nadie les contestó a tiempo.</li>
  <li><strong>Para la recepcionista y el equipo</strong>, que no pueden atender a la vez al paciente que tienen delante, el teléfono y el WhatsApp.</li>
  <li><strong>Para el paciente</strong>, que escribe cuando puede, muchas veces fuera de horario, y quiere saber ya si le pueden atender y cuándo.</li>
</ul>
<p>Si quieres entender mejor qué es y qué no es una recepcionista virtual, empieza por <a href="/recepcionista-virtual-clinica-dental">esta guía</a>.</p>

<h2 id="como-trabajamos">Cómo trabajamos con cada clínica</h2>
<ol class="g-steps">
  <li><span><b>Nos pasas tu información.</b> Tratamientos, precios, financiación, horarios y dirección. Sofía contesta solo con eso.</span></li>
  <li><span><b>Conectamos tus canales y reservas las horas de Sofía.</b> Tu WhatsApp, Instagram y Messenger y los formularios de tus anuncios y de tu web; las horas las bloqueas cada mes en tu programa.</span></li>
  <li><span><b>Sofía empieza a contestar y a dar citas.</b> Y a ti te llega un aviso con los datos del paciente cada vez que da una cita.</span></li>
</ol>
<p>Cobramos una cuota mensual fija por clínica, según el plan: 350 €, 750 € o 2.050 € al mes, con inversión del sujeto pasivo y el alta incluida. <a href="/#precios">Ver lo que incluye cada uno</a>.</p>

<h2 id="quien">Quién está detrás</h2>
<p>AgendaDental24/7 es el nombre comercial con el que REFLUXE LOIAL SRL, una sociedad rumana, presta su servicio de recepcionista virtual para clínicas dentales en España. Sus datos están en el <a href="/aviso-legal">aviso legal</a> y en la página de <a href="/contacto">contacto</a>.</p>
<p>Si quieres hablar con quien ha creado el sistema, puedes: en la <a href="/demo">demo</a>, después de probar a Sofía como paciente, te propone una llamada de 15 minutos con el creador, sin compromiso.</p>
`,
  faq: [
    { q: "¿Quién está detrás de AgendaDental24/7?", a: "REFLUXE LOIAL SRL, una sociedad rumana, que presta con el nombre comercial AgendaDental24/7 su servicio de recepcionista virtual para clínicas dentales en España. Sus datos están en el <a href=\"/aviso-legal\">aviso legal</a>." },
    { q: "¿Sofía sustituye a la recepcionista?", a: "No. Contesta cuando ella no llega, porque atiende a quien tiene delante, está al teléfono o la clínica está cerrada. Por la mañana tu recepcionista se encuentra las citas ya dadas." },
    { q: "¿Puedo hablar con quien ha creado el sistema?", a: "Sí. En la <a href=\"/demo\">demo</a>, después de escribirle a Sofía como un paciente, te propone una llamada de 15 minutos con el creador del sistema, sin compromiso. También puedes <a href=\"{{wahref}}\" data-link=\"whatsapp\">escribirnos por WhatsApp</a>." },
    { q: "¿Qué pasa con los datos de mis pacientes?", a: "Tu clínica es la responsable de los datos de sus pacientes, y nosotros los tratamos por su cuenta, como encargado del tratamiento (artículo 28 del RGPD), con el contrato de encargo que firmamos con cada clínica. Lo explicamos en nuestra <a href=\"/privacidad\">política de privacidad</a>." },
  ],
};
