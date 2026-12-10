# Plan SEO · paginile de conținut

Scopul: pagini care răspund fiecare la o căutare reală a unui proprietar de clinică dentară din Spania și îl trimit spre demo. Nu pagini cu orașul schimbat (Google le tratează ca spam: „scaled content abuse”).

Regula pentru fiecare pagină: o singură căutare-țintă, ceva ce doar noi avem (un chat de exemplu cu Sofía pentru acel caz, pașii ei reali), întrebări proprii la final, linkuri spre celelalte pagini și spre demo. Nimic inventat despre produs: doar ce face Sofía azi (ce scrie pe pagina principală și în promptul din `api/_prompt.js`). Cifrele de exemplu se spun ca exemplu; studiile se citează cu sursa.

Cum se adaugă o pagină: un fișier în `content/` (vezi cele existente), apoi `node scripts/build-pages.cjs`. Scriptul face `<slug>.html` în rădăcină, o adaugă în `sitemap.xml`, în subsolul paginii principale și în „Sigue leyendo” al celorlalte.

## Paginile

| # | Adresa | Căutarea-țintă (es-ES) | Ce conține | Stare |
|---|---|---|---|---|
| 1 | `/recepcionista-virtual-clinica-dental` | recepcionista virtual clínica dental · asistente virtual dentista · recepcionista IA | Ce face și ce nu face, comparat cu recepționista din clinică și cu un chatbot cu butoane, cei trei pași | **Gata** |
| 2 | `/whatsapp-clinica-dental` | WhatsApp para clínicas dentales · WhatsApp Business clínica dental | De ce mesajele automate din WhatsApp Business nu dau programări, ce face Sofía în WhatsApp-ul clinicii, bune practici | **Gata** |
| 3 | `/leads-clinica-dental` | leads Facebook Ads clínica dental · captar pacientes Instagram | Studiul HBR despre timpul de răspuns, ce face Sofía cu fiecare formular, cât costă un lead fără răspuns, ce să măsori | **Gata** |
| 4 | `/instagram-clinica-dental` | responder mensajes Instagram clínica dental · DM Instagram dentista | De ce se pierd mesajele directe, cum se răspunde la «¿precio?», reclamele care duc la un mesaj, comentariile publice. Chat de exemplu în stilul Instagram | **Gata** |
| 5 | `/citas-fuera-de-horario-clinica-dental` | citas fuera de horario dentista · clínica dental fin de semana | Același mesaj în două nopți (fără nimeni / cu Sofía), cele cinci variante în afara programului, urgențe, sărbători, ce găsește echipa dimineața | **Gata** |
| 6 | `/chatbot-clinica-dental` | chatbot clínica dental · chatbot WhatsApp dentista | Chatbot de reguli (butoane, cuvinte-cheie) vs. asistent cu IA (tabel), aceeași întrebare la amândoi, ce trebuie să facă bine, ce să întrebi furnizorul (tabel cu răspunsurile noastre), când ajunge un mesaj de absență | **Gata** |
| 7 | `/resenas-google-clinica-dental` | conseguir reseñas Google clínica dental | Momentul (la ieșirea din cabinet), cum se cere, ce interzice Google (recompense, cerut doar celor mulțumiți), cum se răspunde la cele rele fără date de sănătate | **Gata** |
| 8 | `/reactivar-pacientes-clinica-dental` | reactivar pacientes clínica dental · pacientes inactivos dentista | De ce nu revin, ce face Sofía la șase luni, cine intră în listă (tabel), cum se scrie mesajul | **Gata** |
| 9 | `/seguimiento-pacientes-clinica-dental` | seguimiento de pacientes clínica dental · seguimiento leads | „Lo pienso” nu e un nu, cine are nevoie de follow-up, cum se face fără presiune, ce face Sofía. Nu spune la cât timp sau de câte ori scrie (nu e stabilit) | **Gata** |
| 10 | `/calculadora-citas-perdidas` | cuántos pacientes pierde una clínica dental | Calculatorul în hero: mesaje pe zi care așteaptă × zile × 4,3 × câți din 10 pleacă × valoarea unui pacient. Formula e scrisă pe pagină; demo-ul o face mai direct (toți cei care așteaptă, 5 zile) | **Gata** |
| 11 | `/mensajes-whatsapp-clinica-dental` | plantillas mensajes WhatsApp clínica dental · mensajes para pacientes dentista | 12 modele cu buton „Copiar” (prima respuesta, preț, oferirea programării, date, confirmare, urgență, în afara programului, recenzie, revizie, follow-up, reamintire), cinci reguli, cum se salvează ca respuestas rápidas. Reamintirea e pentru clinică: nu spunem că o trimite Sofía | **Gata** |
| 12 | `/rgpd-whatsapp-clinica-dental` | RGPD WhatsApp clínica dental · protección de datos WhatsApp dentista | Ce date se cer pe WhatsApp, clinica = operator, noi = împuternicit (art. 28). **De verificat cu un jurist înainte de publicare** | De scris |
| 13 | `/recepcionista-o-ia-clinica-dental` | cuánto cuesta una recepcionista clínica dental | Costul unei ore de recepție vs. o cotă lunară; unde câștigă omul, unde Sofía | De scris, după ce există prețul |
| 14+ | `/<program>-whatsapp` (ex. Gesden, Clinic Cloud, Doctoralia) | „<program> WhatsApp” | Câte o pagină pentru fiecare program de gestiune cu care Sofía e conectată | **Doar când integrarea există pe bune** |

## Ordinea recomandată

1. Paginile 1–3 (gata): produsul, canalul principal, reclamele.
2. Paginile 5, 4 și 10 (gata): noaptea și weekendul, Instagram, calculatorul (pagina la care alții pot pune link).
3. Paginile 7, 8 și 9 (gata): ce scrie Sofía din proprie inițiativă.
4. Paginile 11 și 6 (gata): modelele de mesaje și chatbotul.
5. Rămase: 12 și 13, doar cu verificare juridică, respectiv cu prețul public. 14+ doar cu integrări reale. Până atunci, Search Console arată ce lipsește (vezi mai jos).

## După publicare

- Google Search Console: trimite `sitemap.xml` și cere indexarea fiecărei pagini noi (Inspectare URL → Solicitar indexación).
- După 4–8 săptămâni, în Search Console → Rendimiento: căutările la care apar paginile. Acolo se vede ce pagini merită extinse și ce pagini noi lipsesc.
- La fiecare schimbare de produs (preț, canale, integrări), actualizează paginile și `updated` din fișierul lor din `content/`.
