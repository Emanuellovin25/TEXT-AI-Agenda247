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
| 12 | `/rgpd-whatsapp-clinica-dental` | RGPD WhatsApp clínica dental · protección de datos WhatsApp dentista · texto protección de datos WhatsApp · AEPD WhatsApp · WhatsApp Business protección de datos | Cererea e confirmată (vezi cercetarea). Partea cea mai utilă: un model de text de informare pentru primul mesaj. Plus ce date se cer pe WhatsApp, clinica = operator, noi = împuternicit (art. 28). Concurență: COEC (Colegiul Odontologilor din Catalonia), Nova. **De verificat cu un jurist înainte de publicare** | De scris |
| 13 | `/recepcionista-o-ia-clinica-dental` | cuánto cuesta una recepcionista clínica dental | Costul unei ore de recepție vs. o cotă lunară; unde câștigă omul, unde Sofía | De scris, după ce există prețul |
| 14+ | `/<program>-whatsapp` (ex. Gesden, Clinic Cloud, Doctoralia) | „<program> WhatsApp” | Câte o pagină pentru fiecare program de gestiune cu care Sofía e conectată | **Doar când integrarea există pe bune** |
| 15 | `/whatsapp-business-api-clinica-dental` | WhatsApp Business API precio · cómo funciona · cómo obtener · diferencia entre WhatsApp Business y la API | WhatsApp Business sau API: ce-i trebuie clinicii și cât costă. Întrebările din „Otras preguntas”: ¿Es gratuita la API de WhatsApp Business? ¿Se paga por usar la API? ¿Cómo conseguir la API? ¿Diferencia entre WhatsApp Business y la API? **Prețurile Meta se iau de pe pagina oficială în ziua în care scrii pagina** (s-au schimbat în 2025), nu din memorie | **Gata** (local, nepublicată). Prețurile pentru Spania din tabelul Meta în vigoare de la 1 oct. 2026 (marketing 0,0585 €, utilitate 0,0166 €, serviciu 0,0166 € după 1.000 gratuite pe lună și număr), verificate pe 10 dec. 2026; pentru Spania, tabelul de la 1 ian. 2027 rămâne la fel. **De reverificat la fiecare 1 ian./apr./iul./oct.** (zilele în care Meta poate schimba prețurile). Pagina nu spune cine plătește mesajele Meta când clinica folosește Sofía |
| 16 | `/recordatorio-citas-whatsapp-clinica-dental` | recordatorio de citas por WhatsApp · pacientes que no acuden · reducir ausencias clínica dental | Întrebări: ¿Cómo hacer un recordatorio por WhatsApp? ¿Cómo enviar recordatorios gratis por WhatsApp? ¿Mejor aplicación gratuita para recordar citas? **Sofía trimite reamintirile pentru clinicile care folosesc AgendaDental24/7** (spus de utilizator pe 10 dec. 2026; până atunci pagina zicea că nu): pagina e informativă (cum se face din WhatsApp Business sau din programul clinicii, modele, link spre `/mensajes-whatsapp-clinica-dental`) și trimite spre produs doar pentru ce face Sofía | **Gata** (local, nepublicată). În hero, un generator de reamintiri (deschide wa.me cu mesajul scris; nimic nu iese din browser și nu se numără ca clic pe WhatsApp-ul nostru). Studiile, citate cu sursa |
| 17 | `/ia-meta-whatsapp-business-clinica-dental` | agente IA WhatsApp Business Meta · IA oficial WhatsApp Business | IA de la Meta în WhatsApp Business vs. un asistent pentru clinici | **Doar după ce verifici ce oferă Meta efectiv în Spania** |
| 18 | `/conseguir-pacientes-clinica-dental` | cómo atraer clientes a mi clínica dental · cómo conseguir más pacientes | Subiect larg, plin de agenții. Doar ca pagină care trimite spre calculator și spre paginile despre răspuns rapid | Prioritate mică |

## Ce caută lumea de fapt (cercetare Google es-ES, 10 decembrie 2026)

Făcută de sesiunea „Strategie SEO enterprise”. Metoda: 81 de interogări pe sugestiile automate Google (hl=es, gl=es) și 9 pagini de rezultate, cu „Otras preguntas de los usuarios” și rezumatul AI. Fără volume: Google nu le dă. Pentru volume: Bing Webmaster → Keyword Research.

Ce a ieșit:

1. **Căutările strict dentare au aproape zero sugestii** (volum mic). Volumul e în căutările generale: „automatizar WhatsApp Business con IA”, „WhatsApp Business API precio / cómo funciona / cómo obtener”, „cuánto cuesta un chatbot de WhatsApp”, „recordatorio de citas por WhatsApp”, „responder mensajes de Instagram automáticamente”, „qué hace una recepcionista virtual”, „texto protección de datos WhatsApp”, „agente IA WhatsApp Business Meta / oficial”.
2. **„recepcionista virtual clínica dental”**: rezultatele sunt aproape numai anunțuri de angajare (InfoJobs, LinkedIn, Indeed). Rezumatul AI citează un singur site, vozclinic.com (concurent: voce + WhatsApp, recall, reactivare). E construit din două blocuri: „Funciones principales” (atención 24/7 multicanal, gestión de agenda, recordatorios y seguimiento, reactivación) și „Ventajas y límites frente a una recepción presencial”.
3. **Concurenți cu ghiduri pe aceleași subiecte**: „Chatbot de WhatsApp para clínica dental: guía 2026”, „Software dental con WhatsApp integrado”, ProntIA, RIALLAB, Doctocliq. Pe RGPD + WhatsApp: COEC, Nova. Pe absențe: „Reducir ausencias de pacientes en la clínica dental”.

### Secțiuni de adăugat în paginile existente (nu pagini noi)

Fiecare cu titlul exact al întrebării, ca H2, ca să poată fi citată în rezumatul AI și în „Otras preguntas”:

- [x] `/recepcionista-virtual-clinica-dental`: H2 „¿Qué hace una recepcionista virtual?” și „Ventajas y límites frente a la recepción de la clínica” (blocurile din rezumatul AI), cu limitele spuse cinstit. Recordatorios: Sofía le trimite pentru clinicile care o folosesc (corectat pe 10 dec. 2026).
- [x] `/whatsapp-clinica-dental`: „¿Cómo poner un mensaje de respuesta automática en WhatsApp Business?”, apoi de ce nu dă programări.
- [x] `/instagram-clinica-dental`: „¿Cómo responder mensajes de Instagram automáticamente?”
- [x] `/chatbot-clinica-dental`: „¿Cómo integrar la IA en WhatsApp?” Iar când există prețul public, „¿Cuánto cuesta un chatbot de WhatsApp?”

### Câte pagini

După cererea reală, intențiile distincte sunt cam 15–20. Peste atât, paginile se suprapun (își fură pozițiile una alteia) sau ies subțiri, ce Google tratează ca „scaled content abuse”. Mai bine 15 pagini excelente decât 40 medii.

## Ordinea recomandată

1. Paginile 1–3 (gata): produsul, canalul principal, reclamele.
2. Paginile 5, 4 și 10 (gata): noaptea și weekendul, Instagram, calculatorul (pagina la care alții pot pune link).
3. Paginile 7, 8 și 9 (gata): ce scrie Sofía din proprie inițiativă.
4. Paginile 11 și 6 (gata): modelele de mesaje și chatbotul.
5. Secțiunile noi din paginile 1, 2, 4 și 6 (gata, local, 10 decembrie 2026).
6. Paginile 15 (WhatsApp Business sau API) și 16 (reamintiri, informativă) (gata, local, 10 decembrie 2026).
7. Rămase: 12 și 13, doar cu verificare juridică, respectiv cu prețul public. 17 doar după ce verifici ce oferă Meta în Spania. 18 la urmă. 14+ doar cu integrări reale. Până atunci, Search Console arată ce lipsește (vezi mai jos).

## De trimis mâine în Search Console (11 decembrie 2026)

Pe 10 decembrie s-a atins limita zilnică la „Solicitar indexación”. Rămân, în ordinea asta (Inspectare URL → Solicitar indexación):

- [ ] 1. `https://agendadental247.com/reactivar-pacientes-clinica-dental`
- [ ] 2. `https://agendadental247.com/seguimiento-pacientes-clinica-dental`
- [ ] 3. `https://agendadental247.com/mensajes-whatsapp-clinica-dental`
- [ ] 4. `https://agendadental247.com/chatbot-clinica-dental`

Dacă `sitemap.xml` nu a fost retrimis după ultimul deploy (cel cu paginile 11 și 6): Sitemaps → retrimite `https://agendadental247.com/sitemap.xml`. Asta e separat de limita de cereri de indexare.
Bing nu are nevoie de nimic: primește paginile schimbate singur, prin IndexNow, după fiecare push.

După ce se publică paginile 15 și 16 (încă nepublicate pe 10 decembrie), după cele 4 de mai sus, când mai e loc în limita zilnică:

- [ ] 5. `https://agendadental247.com/whatsapp-business-api-clinica-dental`
- [ ] 6. `https://agendadental247.com/recordatorio-citas-whatsapp-clinica-dental`

Paginile 1, 2, 4 și 6 au doar secțiuni noi: Google le recitește singur, nu e nevoie de cerere.

## După publicare

- Google Search Console: trimite `sitemap.xml` și cere indexarea fiecărei pagini noi (Inspectare URL → Solicitar indexación).
- După 4–8 săptămâni, în Search Console → Rendimiento: căutările la care apar paginile. Acolo se vede ce pagini merită extinse și ce pagini noi lipsesc.
- La fiecare schimbare de produs (preț, canale, integrări), actualizează paginile și `updated` din fișierul lor din `content/`.
