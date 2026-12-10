// /mensajes-whatsapp-clinica-dental · target search: "plantillas mensajes WhatsApp clínica dental", "mensajes para pacientes dentista"
// Twelve templates the clinic can copy (a "Copiar" button on each, the script below). Sofía doesn't copy templates: she
// writes each answer, by the same rules (api/_prompt.js). The reminder template (12) is for clinics that send reminders
// themselves; with AgendaDental24/7, Sofía sends them. Build: node scripts/build-pages.cjs
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// one template: the moment, the message (its [blanks] marked), an optional note, and the copy button
const tpl = (n, when, msg, note) => `<div class="g-tpl">
  <p class="g-tpl__when"><b>${n}</b>${when}</p>
  <p class="g-tpl__msg">${esc(msg).replace(/\[([^\]]+)\]/g, '<span class="g-ph">[$1]</span>')}</p>${note ? `\n  <p class="g-tpl__note">${note}</p>` : ""}
  <button class="g-tpl__copy" type="button" data-copy="${esc(msg).replace(/"/g, "&quot;")}">Copiar</button>
</div>`;

module.exports = {
  order: 10,
  updated: "2026-12-10",
  title: "Plantillas de WhatsApp para clínicas dentales · AgendaDental24/7",
  description: "Doce plantillas de WhatsApp para clínicas dentales, listas para copiar: primera respuesta, precio, cita, confirmación, urgencia, reseña, revisión y seguimiento.",
  nav: "Plantillas de WhatsApp",
  blurb: "Doce mensajes listos para copiar: del primer «hola» a la confirmación, la urgencia, la reseña y la revisión.",
  h1: "Plantillas de mensajes de WhatsApp para clínicas dentales, listas para copiar",
  lead: "Doce mensajes para los momentos de siempre: la primera respuesta, el precio, la cita, la confirmación, la urgencia, la reseña, la revisión y el seguimiento. Cópialos, rellena los huecos entre corchetes y guárdalos como respuestas rápidas.",
  chat: {
    alt: "Conversación de ejemplo en WhatsApp: un paciente pide cita para una revisión y Sofía, de Dental Sonrisa, le contesta con los mensajes de esta página: el saludo, la pregunta de si ya es paciente, dos huecos y la confirmación con todos los datos.",
    caption: "Ejemplo: tres de las plantillas de esta página (la primera respuesta, ofrecer la cita y la confirmación) en una conversación de dos minutos.",
    messages: [
      { from: "patient", time: "17:20", text: "Hola, quería pedir cita para una revisión" },
      { from: "sofia", time: "17:20", text: "Hola, le atiende Sofía, de Dental Sonrisa 👋" },
      { from: "sofia", time: "17:20", text: "¿Ya es paciente de la clínica o sería su primera visita?" },
      { from: "patient", time: "17:21", text: "Ya soy paciente, Pedro Gil" },
      { from: "sofia", time: "17:21", text: "Tengo el lunes a las 10:00 o el miércoles a las 18:30. ¿Cuál prefiere?" },
      { from: "patient", time: "17:21", text: "Miércoles" },
      { from: "sofia", time: "17:22", text: "Le confirmo: Pedro Gil, revisión" },
      { from: "sofia", time: "17:22", text: "Miércoles a las 18:30. ¿Es correcto?" },
    ],
  },
  body: `
<div class="g-tldr">
  <p class="g-tldr__label">Cómo usarlas</p>
  <p>Lo que va entre corchetes, como <span class="g-ph">[nombre]</span> o <span class="g-ph">[jueves]</span>, se cambia en cada conversación. Van de usted; si en tu clínica tratáis de tú, cambia «le» por «te» y el verbo («¿Le busco hueco?» → «¿Te busco hueco?»). Cada plantilla tiene su botón para copiarla.</p>
</div>

<h2 id="contestar">Para contestar a quien escribe</h2>
${tpl(1, "La primera respuesta", "Hola, le atiende [nombre de quien contesta], de [clínica] 👋 ¿Qué le gustaría tratarse?", "Quien escribe tiene que saber en el primer segundo que le contesta su clínica, y con quién habla.")}
${tpl(2, "El precio, si lo publicas", "La [limpieza] está desde [50 €]. El precio final se lo confirma el doctor en la primera visita. ¿Le busco hueco?")}
${tpl(3, "El precio, si depende del caso", "El precio de [un implante] depende de lo que vea el doctor. Por eso empezamos con una primera visita [gratuita]. ¿Le busco hueco?", "Nunca «pásese por la clínica» a secas: para el paciente suena a que no le quieres dar el precio.")}
${tpl(4, "Ofrecer la cita", "Tengo el [jueves] a las [10:00] o a las [17:30]. ¿Cuál le viene mejor?", "Dos huecos concretos. «¿Cuándo le viene bien?» abre una conversación de diez mensajes.")}
${tpl(5, "Pedir los datos", "Perfecto. Para reservarla, ¿me dice su nombre y apellidos y un teléfono de contacto?")}
${tpl(6, "La confirmación", "Le confirmo: [nombre y apellidos], [motivo], el [jueves] a las [17:30]. ¿Es correcto?", "Todo en un solo mensaje, para que nadie se presente el día que no es.")}

<h2 id="urgencias">Urgencias</h2>
${tpl(7, "Dolor, flemón o un diente roto", "Siento lo de [la muela]. Le busco el primer hueco libre: [hoy a las 12:30]. ¿Le viene bien?", "Por WhatsApp, ni diagnósticos ni medicamentos: lo que necesita es el primer hueco libre.")}

<h2 id="fuera-de-horario">Fuera de horario</h2>
${tpl(8, "Un mensaje de ausencia que no espanta", "Ahora estamos cerrados, pero mañana a primera hora le escribimos con un hueco. Si me dice qué necesita, se lo dejamos preparado.", 'Mejor que «Te contestamos mañana», pero sigue sin dar la cita. Lo contamos en <a href="/citas-fuera-de-horario-clinica-dental">citas fuera de horario</a>.')}

<h2 id="sin-que-escriban">Cuando nadie escribe</h2>
${tpl(9, "La reseña, al salir de la cita", "Gracias por venir hoy, [nombre]. ¿Nos deja una reseña en Google? Aquí puede dejarla: [enlace a su ficha]", 'El mismo mensaje a todos los pacientes, sin nada a cambio: son las normas de Google. Más en <a href="/resenas-google-clinica-dental">reseñas en Google</a>.')}
${tpl(10, "La revisión, a los seis meses", "Hola, [nombre]. Ya hace seis meses de su última [limpieza]. ¿Le busco hueco?", 'Más en <a href="/reactivar-pacientes-clinica-dental">reactivar pacientes</a>.')}
${tpl(11, "El seguimiento, si no llegó a reservar", "[Nombre], ¿sigue buscando cita? Me queda un hueco el [jueves].", 'Uno o dos mensajes, no diez. Más en <a href="/seguimiento-pacientes-clinica-dental">seguimiento de pacientes</a>.')}
${tpl(12, "El recordatorio de la cita", "Hola, [nombre]. Le recordamos su cita en [clínica] [mañana] a las [17:30]. Si no puede venir, contéstenos y le buscamos otro hueco.", "Con una salida fácil para cambiar la cita, es más fácil que quien no puede venir avise en vez de no presentarse. Si usas AgendaDental24/7, los recordatorios los envía Sofía, 24 horas y 2 horas antes de la cita. Más en <a href=\"/recordatorio-citas-whatsapp-clinica-dental\">recordatorio de citas por WhatsApp</a>.")}

<h2 id="reglas">Cinco reglas para que funcionen</h2>
<ol>
  <li><strong>Una idea por mensaje.</strong> Mejor tres mensajes cortos que un párrafo.</li>
  <li><strong>El nombre del paciente</strong> siempre que lo sepas.</li>
  <li><strong>Huecos concretos</strong>, nunca «cuando quiera».</li>
  <li><strong>Sin mayúsculas ni negritas, y algún emoji suelto.</strong> Un 👋 en el saludo queda cercano; cinco por mensaje, no.</li>
  <li><strong>Rápido.</strong> La plantilla perfecta enviada tres horas tarde ya no sirve: el paciente ha escrito a otra clínica.</li>
</ol>

<h2 id="respuestas-rapidas">Guárdalas como respuestas rápidas</h2>
<p>En WhatsApp Business puedes guardar cada plantilla como respuesta rápida, con un atajo como «/precio» o «/cita». Luego, en cualquier chat, escribes «/» y la eliges de la lista. Se encuentran en los ajustes de la app, dentro de las herramientas para la empresa.</p>

<h2 id="sofia">O deja que Sofía las escriba por ti</h2>
<p>Las plantillas ahorran escribir, pero alguien tiene que estar delante del móvil para enviarlas. Sofía no copia plantillas: escribe cada respuesta según lo que pregunta el paciente, con tu información, y siguiendo las mismas reglas: mensajes cortos, dos huecos concretos y la confirmación con todos los datos. Contesta, da la cita, atiende la urgencia, pide la reseña, recuerda la revisión y hace el seguimiento, en menos de un minuto y a cualquier hora.</p>

<div class="g-inline-cta">
  <b>Mira cómo las escribe Sofía</b>
  <p>Pídele cita en la demo como haría un paciente y compara sus mensajes con los de esta página.</p>
  <a class="g-btn g-btn--primary" href="/demo">Prueba la demo{{arrow}}</a>
</div>
`,
  script: `
document.querySelectorAll('.g-tpl__copy').forEach((b) => {
  b.addEventListener('click', async () => {
    const text = b.getAttribute('data-copy');
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(t); t.select(); try { ok = document.execCommand('copy'); } catch (e2) {} t.remove();
    }
    b.textContent = ok ? 'Copiado' : 'Selecciónalo y cópialo';
    b.classList.toggle('is-done', ok);
    clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = 'Copiar'; b.classList.remove('is-done'); }, 1800);
  });
});
`,
  faq: [
    {
      q: "¿Puedo usar estas plantillas en WhatsApp Business?",
      a: "Sí. Guárdalas como respuestas rápidas, cada una con su atajo, y las tendrás a mano escribiendo «/» en cualquier chat.",
    },
    {
      q: "¿De tú o de usted?",
      a: "Como prefiera tu clínica, pero siempre igual. Estas van de usted; para pasarlas a tú, cambia «le» por «te» y el verbo: «¿Le busco hueco?» pasa a ser «¿Te busco hueco?».",
    },
    {
      q: "¿Sofía usa estas plantillas?",
      a: "No las copia: escribe cada respuesta según lo que pregunta el paciente, con tu información. Pero sigue las mismas reglas: mensajes cortos, dos huecos concretos y la confirmación con todos los datos.",
    },
    {
      q: "¿Puedo poner emojis?",
      a: "Alguno, de vez en cuando. Un 👋 en el saludo o un 😊 al despedirse quedan cercanos; varios en cada mensaje restan seriedad.",
    },
  ],
};
