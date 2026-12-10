/*
  AgendaDental24/7 · DATOS POR LLENAR (placeholders)
  ------------------------------------------------------------------
  Todo lo que falta decidir vive aquí. Cambia el valor entre comillas y
  recarga la página: los botones y el precio se actualizan solos.
  Mientras un valor esté vacío, la página usa el texto o enlace de respaldo
  que trae el HTML (un dominio .example o un texto sin precio).

  demoUrl   Página de la demo a pantalla completa (el iPhone con WhatsApp).
            En la portada la demo está en el héroe (#demo); esto solo lo usan
            los enlaces marcados con data-link="demo".

  demoClinic  Nombre de la clínica en el WhatsApp de la demo.

  whatsapp  Número de WhatsApp con prefijo de país, solo dígitos.
            Ej. España: "34612345678"
            Lo usan: "Escríbenos por WhatsApp" (preguntas y pie de página)
            y el botón WhatsApp de la barra fija del móvil.

  whatsappText  Mensaje con el que se abre el chat.

  email     Correo de contacto. Lo usa "Escríbenos un correo" del pie.

  price     Precio que verá el dentista en la pregunta "¿Cuánto cuesta?".
            Ej.: "149 € al mes por clínica, IVA incluido."
            Vacío = se muestra "Una cuota mensual fija por clínica. Escríbenos
            por WhatsApp y te pasamos el precio."
            Al ponerlo, cambia también la respuesta "¿Cuánto cuesta?" del
            bloque FAQPage (id="faq-schema") en el <head> de index.html.
*/
window.AGENDA_CONFIG = {
  demoUrl: "/demo",
  demoClinic: "Dental Sonrisa",
  whatsapp: "34663291101",
  whatsappText: "Hola, quiero información de AgendaDental24/7 para mi clínica.",
  email: "hola@agendadental247.com",
  price: ""
};

(function () {
  var c = window.AGENDA_CONFIG || {};
  function apply() {
    if (c.demoUrl) document.querySelectorAll('[data-link="demo"]').forEach(function (a) { a.href = c.demoUrl; });
    if (c.whatsapp) {
      var num = String(c.whatsapp).replace(/\D/g, '');
      // data-wa-text = mesaj propriu pentru un buton anume (ex. „Quiero demo para mi clínica”)
      document.querySelectorAll('[data-link="whatsapp"]').forEach(function (a) {
        var text = encodeURIComponent(a.getAttribute('data-wa-text') || c.whatsappText || '');
        a.href = 'https://wa.me/' + num + (text ? '?text=' + text : '');
      });
    }
    if (c.email) document.querySelectorAll('[data-link="email"]').forEach(function (a) { a.href = 'mailto:' + c.email; });
    if (c.price) {
      document.querySelectorAll('[data-fill="price"]').forEach(function (el) { el.textContent = c.price; });
      faqSchema();
    }
  }
  // FAQPage: index.html ya lo trae escrito (id="faq-schema"), para los buscadores y asistentes de IA que no ejecutan JavaScript.
  // Con un precio puesto, se rehace desde las preguntas de la página para que diga el precio. Los que no ejecutan
  // JavaScript siguen leyendo el bloque escrito: al poner el precio, cámbialo también en esa respuesta de index.html.
  function faqSchema() {
    var items = [].slice.call(document.querySelectorAll('.qa__item, .faq__item')).map(function (el) {
      var q = el.querySelector('.qa__q, h3'), a = el.querySelector('.qa__a, p');
      return q && a ? { '@type': 'Question', name: q.textContent.trim(), acceptedAnswer: { '@type': 'Answer', text: a.textContent.trim() } } : null;
    }).filter(Boolean);
    if (!items.length) return;
    var s = document.getElementById('faq-schema');
    if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'faq-schema'; document.head.appendChild(s); }
    s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', '@id': location.origin + '/#faq', mainEntity: items });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
