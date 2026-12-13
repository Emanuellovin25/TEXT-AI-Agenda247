// /leads-clinica-dental · target search: "leads Facebook Ads clínica dental", "captar pacientes Instagram clínica dental"
// Only what Sofía does today (index.html, api/_prompt.js). The worked example is labelled as one; the study is cited with its source.
// Build: node scripts/build-pages.cjs
module.exports = {
  order: 3,
  updated: "2026-12-10",
  title: "Leads de Facebook Ads para clínicas dentales · AgendaDental24/7",
  description: "Por qué se pierden los leads de los anuncios de una clínica dental y cómo contestarlos por WhatsApp en menos de un minuto, también de noche, hasta darles cita.",
  nav: "Leads de Facebook e Instagram Ads",
  blurb: "Cada formulario de tus anuncios, contestado por WhatsApp en segundos. Qué dice el estudio de Harvard Business Review y qué cifras medir.",
  h1: "Leads de Facebook e Instagram Ads: escríbeles en un minuto, no mañana",
  lead: "Pagas por cada formulario de tus anuncios. Si al paciente nadie le escribe hasta el día siguiente, ese dinero acaba en otra clínica. Sofía le escribe por WhatsApp en segundos, le pregunta qué necesita y le da cita en tu agenda.",
  chat: {
    alt: "Conversación de ejemplo en WhatsApp: Marta rellena el formulario de un anuncio a las 22:47, Sofía, de Dental Sonrisa, le escribe en el mismo minuto, le da el precio del implante y a las 22:52 le ha dado cita el jueves a las 19:30.",
    caption: "Ejemplo: Marta rellena el formulario de tu anuncio a las 22:47. Sofía le escribe por WhatsApp en el mismo minuto y a las 22:52 ya tiene cita.",
    messages: [
      { from: "note", text: "Formulario del anuncio enviado a las 22:47" },
      { from: "sofia", time: "22:47", text: "Hola, Marta. Le escribe Sofía, de Dental Sonrisa 👋" },
      { from: "sofia", time: "22:47", text: "Ha pedido información en nuestro anuncio. ¿Qué le gustaría tratarse?" },
      { from: "patient", time: "22:49", text: "Me falta una muela, quería saber lo de los implantes" },
      { from: "sofia", time: "22:49", text: "El implante con corona está desde 1.200 €" },
      { from: "sofia", time: "22:49", text: "El precio final se lo da el doctor en la primera visita, que es gratis" },
      { from: "sofia", time: "22:49", text: "Tengo el miércoles a las 18:00 o el jueves a las 19:30. ¿Cuál prefiere?" },
      { from: "patient", time: "22:52", text: "El jueves" },
    ],
  },
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">En pocas palabras</p>
  <p>Un lead de un anuncio se enfría en minutos. El estudio más citado sobre el tema, publicado en Harvard Business Review, encontró que las empresas que intentaban contactar en la primera hora tenían casi siete veces más probabilidades de llegar a hablar en serio con el cliente que las que tardaban más. Sofía no espera ni un minuto: escribe por WhatsApp en segundos, a cualquier hora.</p>
</div>

<h2 id="por-que-se-pierden">Por qué se pierden los leads de una clínica dental</h2>
<p>Un lead de Facebook o Instagram no es un paciente decidido. Es alguien que vio tu anuncio mientras miraba el móvil, rellenó el formulario en diez segundos y siguió con lo que estaba haciendo. Y puede que rellenara también el de otra clínica. Se pierde por cuatro razones:</p>
<ul>
  <li><strong>Se le llama tarde.</strong> El formulario llega a las 22:47 y se le llama al día siguiente a las 11:00, cuando ya no se acuerda del anuncio.</li>
  <li><strong>Se le llama cuando no puede contestar.</strong> Está trabajando, conduciendo o en una reunión, y la llamada de un número que no conoce se queda sin coger.</li>
  <li><strong>Se le llama una sola vez.</strong> Si no lo coge, el lead se queda en una hoja de cálculo.</li>
  <li><strong>Nadie mide lo que importa.</strong> Se sabe cuánto cuesta cada lead, pero no cuántos acabaron en una cita.</li>
</ul>

<h2 id="estudio">Lo que dice el estudio sobre el tiempo de respuesta</h2>
<p>En 2011, tres investigadores estudiaron cuánto tardaban las empresas en contestar a los contactos que les llegaban por internet y qué pasaba con esos contactos según el tiempo de respuesta.</p>
<blockquote class="g-quote">
  <p>Las empresas que intentaban contactar con el cliente en la primera hora tenían casi siete veces más probabilidades de cualificar el lead (llegar a tener una conversación de verdad con quien decide) que las que tardaban más.</p>
  <footer>James B. Oldroyd, Kristina McElheran y David Elkington, <a href="https://hbr.org/2011/03/the-short-life-of-online-sales-leads" rel="noopener">«The Short Life of Online Sales Leads»</a>, Harvard Business Review, marzo de 2011.</footer>
</blockquote>
<p>El estudio no es del sector dental, pero la lógica es la misma: el interés del paciente está en su punto más alto cuando rellena el formulario, y cada hora que pasa sin noticias tuyas, baja.</p>

<h2 id="llamar-o-escribir">¿Llamar o escribir por WhatsApp?</h2>
<p>La llamada sigue siendo útil, pero tiene un problema: exige que el paciente esté libre justo cuando llamas. Un WhatsApp, en cambio, lo lee cuando puede y lo contesta en diez segundos desde donde esté. Por eso Sofía escribe por WhatsApp, con el nombre de tu clínica, en cuanto llega el formulario.</p>

<h2 id="que-hace">Qué hace Sofía con cada formulario</h2>
<ol class="g-steps">
  <li><span><b>Le escribe por WhatsApp en segundos.</b> Da igual que sean las 15:00 o las 23:00, o que sea domingo.</span></li>
  <li><span><b>Le pregunta qué necesita.</b> Y le contesta con tu información: precios, financiación, primera visita.</span></li>
  <li><span><b>Le ofrece dos huecos concretos de tu agenda.</b> Un «¿el miércoles a las 18:00 o el jueves a las 19:30?» se contesta con una palabra.</span></li>
  <li><span><b>Le confirma la cita.</b> Con nombre, motivo, día y hora, en una de las horas que le reservas.</span></li>
  <li><span><b>Te avisa.</b> Al momento, con los datos del paciente, para que la apuntes en tu programa.</span></li>
  <li><span><b>Si no llega a reservar, le vuelve a escribir.</b> Con un mensaje corto y un hueco concreto.</span></li>
</ol>
<p class="g-wa">{{wa}}<span><small>Si no llega a reservar · seguimiento</small>Marta, ¿sigues buscando cita? Me queda un hueco el jueves.</span></p>
<p>Lo mismo con los formularios de tu web: a quien deja sus datos, Sofía le escribe por WhatsApp en segundos.</p>

<h2 id="coste">Cuánto te cuesta un lead que nadie contesta</h2>
<p>La cifra que importa no es el coste por lead, sino el coste por cita. Un ejemplo con números redondos (pon los tuyos):</p>
<dl class="g-calc">
  <div><dt>Gasto en anuncios al mes</dt><dd>1.500 €</dd></div>
  <div><dt>Leads, a 15 € cada uno</dt><dd>100</dd></div>
  <div><dt>Si 20 acaban en cita, cada cita cuesta</dt><dd>75 €</dd></div>
  <div><dt>Si 30 acaban en cita, cada cita cuesta</dt><dd>50 €</dd></div>
</dl>
<p>Con el mismo gasto, cada lead que acaba en cita abarata todas las demás. Y cada lead que se queda sin respuesta es dinero que ya has pagado y que no vuelve.</p>

<h2 id="que-medir">Qué medir en tus campañas</h2>
<ul>
  <li><strong>Tiempo hasta la primera respuesta.</strong> Desde que llega el formulario hasta el primer mensaje. Con Sofía, segundos.</li>
  <li><strong>Leads contactados.</strong> Cuántos recibieron al menos un mensaje. Debería ser el cien por cien.</li>
  <li><strong>Citas reservadas.</strong> Cuántos leads acabaron con una cita en tu agenda.</li>
  <li><strong>Coste por cita.</strong> El gasto en anuncios dividido entre las citas. Es la cifra con la que comparar campañas.</li>
  <li><strong>Pacientes que vienen.</strong> Las citas a las que el paciente se presenta, que es lo que de verdad paga la campaña.</li>
</ul>
<p>Si una agencia te lleva los anuncios, pídele estas cifras, no solo el coste por lead.</p>

<div class="g-inline-cta">
  <b>Mira lo que recibiría tu próximo lead</b>
  <p>Escríbele a Sofía como si acabaras de rellenar el formulario de uno de tus anuncios.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  faq: [
    {
      q: "¿Funciona con los formularios instantáneos de Facebook e Instagram?",
      a: "Sí. A quien rellena un formulario de tus anuncios de Facebook o Instagram, Sofía le escribe por WhatsApp en segundos, con el nombre de tu clínica.",
    },
    {
      q: "¿Y si mis anuncios llevan a un formulario de mi web?",
      a: "También. A quien deja sus datos en un formulario de tu web le escribe igual: por WhatsApp y en segundos.",
    },
    {
      q: "¿Qué pasa si el lead no contesta?",
      a: "Si no llega a reservar, Sofía le vuelve a escribir con un mensaje corto y un hueco concreto. Así el lead no se queda olvidado en una hoja de cálculo.",
    },
    {
      q: "¿Me avisa de cada cita?",
      a: "Sí. En cuanto Sofía da la cita, te llega un aviso con los datos del paciente.",
    },
  ],
};
