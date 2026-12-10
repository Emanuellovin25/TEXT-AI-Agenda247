# AgendaDental24/7 ES Text · site pentru recepționista de WhatsApp

Varianta „text” a site-ului din Spania: în loc de agentul vocal („Habla con Sofía”), pagina e construită în jurul unui iPhone cu WhatsApp deschis pe conversația **Dental Sonrisa**. Vizitatorul scrie ca un pacient, iar Sofía îi răspunde. Mesajul site-ului: dacă dentistul plătește reclame și oamenii completează formulare, dar nimeni nu le răspunde în mai puțin de un minut, pacientul scrie altei clinici. Cine răspunde primul câștigă. Ideea de bază, spusă la fel peste tot pe pagină (subheader, secțiuni, FAQ, meta, footer): Sofía răspunde pe WhatsApp, Instagram, Messenger și la formularele din reclame, întreabă ce îi trebuie pacientului, îi cere datele, se uită în calendar, îi dă programare și te anunță.

Pagină statică (HTML/CSS/JS, fără build) plus o funcție serverless Vercel, `api/chat.js`, care vorbește cu **Claude Haiku** (`claude-haiku-5-5`). Fără CloseBot și fără bază de date.

## Rulare locală

```bash
npm install
npm run dev
```

Deschide http://localhost:4174. Serverul local (`scripts/dev-server.cjs`) servește site-ul și `/api/chat` și citește cheile din `.env.local` (vezi `.env.example`). Fără `ANTHROPIC_API_KEY`, demo-ul răspunde cu flow-ul încorporat.

## Ce e pe site

- `index.html`: textul vorbește doar despre durerea clinicii: pacienții plătiți prin reclame și pierduți pentru că nu le răspunde nimeni la timp (direct, în stilul răspunsului direct, dar calm, în spaniola din Spania). Ordinea: hero-ul cu telefonul, „Tú pasas consulta. Sofía contesta los mensajes.” (de ce), „Ningún paciente se queda sin contestar” (ce vede clinica), cei trei pași, „Cuando nadie escribe, escribe Sofía” (reseñas, reactivación, seguimiento), întrebările și închiderea pe fond închis.
  - Hero-ul: „Deja de perder los pacientes que ya has pagado”, în stilul Revio (referința aleasă), pe fond negru. De la 1024 px e împărțit și încape într-un ecran: textul și rândul „Funciona con” (iconițele reale WhatsApp, Instagram, Messenger, în ordinea din subheader) în stânga, telefonul întreg în dreapta, ca chatul să se vadă lucrând înainte de orice scroll; de la 1440 px stau lângă telefon două carduri (formularul care a intrat, programarea din calendar). Între 640 și 1023 px textul e centrat, cu telefonul dedesubt pe linia unde negrul trece în alb. Clasa e `rv-split`, nu `hero--split`: kitul are deja o clasă cu acel nume, care i-ar întinde telefonul. Pe telefon (sub 640 px) demo-ul e hero-ul: doar titlul (mai mic), un lead scurt (`lead-short` în loc de `lead-long`) și chatul imediat dedesubt, fără telefon desenat în jur (vizitatorul ține deja unul în mână). Chatul umple restul primului ecran până la 12 px de marginea de jos, ca tot chatul și câmpul de scris să se vadă fără scroll: un mic script de sub hero măsoară unde începe chatul (`--rv-top`), iar CSS-ul îi dă înălțimea `100svh` minus asta (între 250 și 620 px). Fără buton în hero: chatul e butonul, o atingere pe el îl deschide pe tot ecranul; bara de jos („Prueba la demo”, WhatsApp) apare după ce trece hero-ul (`system.js` ia hero-ul ca reper când butonul lui e ascuns).
  - „Por qué” (`#minuto`): pe desktop fotografia dentistului care lucrează în stânga (șapte coloane), peste fereastra ei un card cu ce a rezolvat Sofía în cele 45 de minute ale consultației (patru pacienți, pe WhatsApp, Instagram și Messenger, fiecare cu rezultatul lui: cita, prețul trimis, urgența cu aviz pentru clinică), textul în dreapta și jos două rânduri: „13:30 · Sin Sofía…” și „10:04 · Con Sofía…”. Sub 1280 textul trece deasupra și fotografia pe toată lățimea; pe tabletă și telefon cardul stă sub fotografie, iar cele două rânduri închid secțiunea. Fotografia ține locul uneia a clinicii.
  - „Ce vede clinica” (`#clinica`): o fereastră de aplicație cu pacienții zilei lângă conversația deschisă a Sofíei. Pacienții sunt de demo; prețul (35 € limpieza pentru pacienți noi) și orele sunt ale clinicii din demo (`api/_prompt.js`). Dacă clinicile nu primesc un panou ca acesta, ci doar WhatsApp-ul și calendarul lor, secțiunea trebuie arătată ca atare.
  - „Cómo funciona” (`#como`): diagrama arată de unde vin pacienții (WhatsApp, Instagram, Messenger, web, cu iconițele lor reale din `assets/icons`) și ce lasă Sofía (răspunsul, cita în agendă, rezumatul). Animația merge non-stop cât timp e pe ecran, și pe telefon (`data-dg-phone="loop"`); se oprește doar cu butonul de pauză sau când sistemul cere mișcare redusă.
  - „Además” (`#ademas`), pe fond gri: trei carduri pentru ce scrie Sofía din proprie inițiativă (reseñas en Google, reactivación de pacientes, seguimiento automático). Fiecare are o etichetă cu momentul („Al salir de la cita”, „A los seis meses”, „Si no llega a reservar”), titlul, fotografia și mesajul de WhatsApp pus peste partea de jos a fotografiei (între 1024 și 1279 stă sub ea). Pe desktop cardurile împart rândurile (subgrid), deci se aliniază; pe un ecran scund (1280×800) titlul rămâne doar cu prima propoziție. Fotografiile (`assets/img/extra-*.jpg`) sunt decupate din macheta clientului la 540×306: originalele mari intră în locul lor.
  - Întrebările (`#faq`): o listă care se deschide (acordeon), în dreapta titlului; se deschide o singură întrebare odată (`name="faq"`). Folosește clasele proprii `.qa`, nu `.faq` din kit, care ține intenționat toate răspunsurile deschise.
  - Întrebările au și „¿Y si ya tengo recepcionista?” (obiecția oricărei clinici cu recepționeră).
  - Închiderea: întrebarea „¿Cuántos pacientes has pagado este mes para otra clínica?”, centrată, cu „Prueba la demo” și „La quiero en mi clínica” (WhatsApp); dedesubt „AgendaDental24/7” mare, ca un filigran discret, apoi coloanele și linkurile legale. Pe ecran lat subsolul crește peste un ecran, ca numele să nu intre în linkuri.
- `aviso-legal.html`, `privacidad.html`, `cookies.html` (`/aviso-legal`, `/privacidad`, `/cookies`): complete, indexabile. Titular REFLUXE LOIAL SRL (CUI 49608591, J2024000274049, EUID ROONRC.J2024000274049), sediu Strada Atelierelor, Moinești, Bacău, email hola@agendadental247.com: legea română 365/2002 și LSSI-CE, RGPD + Legea 190/2018, autoritatea principală ANSPDCP (și AEPD pentru Spania), clinica = operator, REFLUXE = persoană împuternicită pentru datele pacienților. Politica de cookies spune că site-ul nu folosește cookies: dacă pui pixelul Meta sau analytics, trebuie schimbată (și e nevoie de banner).
- `share.jpg`: imaginea care apare când cineva trimite linkul (WhatsApp, Facebook). E hero-ul acestei pagini la 1440×900 (refăcută după hero-ul împărțit). Până acum era, din greșeală, o imagine de pe site-ul vocal din Mexic.
- `demo.html` (`/demo`): același telefon pe tot ecranul, pentru link direct din reclame sau mesaje.
- `assets/wa-demo/`: telefonul (CSS) și logica lui (JS), folosite de ambele pagini. Chatul are culorile modului întunecat din WhatsApp (se potrivește cu hero-ul negru), pe un tapet desenat de noi (dinți, stele, bule), și tot așa când se deschide pe tot ecranul. Când telefonul intră în ecran, Sofía scrie prima, singură, două mesaje („Hola, le atiende Sofía 👋” și „Escríbame como si fuera un paciente real que contacta con su clínica”), cu „escribiendo…” înainte, ca chatul să nu fie gol și vizitatorul să vadă că trebuie să scrie; dacă începe să scrie între timp, restul apare imediat. Apoi câmpul de scris strălucește ușor, iar textul gri din el scrie singur exemple de mesaje („¿Cuánto cuesta una limpieza?”, „Me duele una muela”…), până când vizitatorul atinge câmpul. Același mesaj, cuvânt cu cuvânt, e `INTRO` în `api/chat.js`, care îl acceptă fără semnătură și i-l dă lui Claude ca rând de context (conversația cu el începe cu vizitatorul): dacă îl schimbi, schimbă-l în ambele. Fără bold nicăieri (asteriscurile se afișează ca text simplu), un emoji doar din când în când. Conversația trăiește doar în pagina deschisă: un refresh, o pagină nouă sau revenirea cu Back pornesc un chat nou, gol. Sub telefon apare în câte secunde a răspuns Sofía și, după primul mesaj, butonul „Empezar de nuevo”, care o ia oricând de la zero, tot cu cele două mesaje ale Sofíei (la fel ca ↻ din capul conversației). Pe un ecran îngust (sub 440 px) cele două stau una sub alta, iar locul lor e păstrat de la început, ca telefonul să nu sară când apare butonul. Pe tot ecranul: pe un telefon chatul ia tot ecranul, ca WhatsApp-ul adevărat, cu bara de stare a telefonului în locul celei desenate (se iese cu ‹ sau Back); pe tabletă și laptop telefonul crește până la înălțimea ferestrei, peste pagina întunecată (se iese cu Esc, ✕, Back sau un clic alături). Se deschide din linkurile `#demo` ale paginii („Escríbele como un paciente”, „Prueba la demo”), din „Ver en grande” de sub telefon și, pe telefon, dintr-o atingere pe chat. Conversația rămâne aceeași la intrare și la ieșire.
- `site-config.js`: numărul de WhatsApp, emailul, prețul și `demoClinic` (numele clinicii din demo, acum „Dental Sonrisa”).

## Cine răspunde în demo

1. **Sofía pe Claude Haiku**, când `ANTHROPIC_API_KEY` e setată. Pagina trimite toată conversația la `/api/chat` la fiecare mesaj, iar răspunsul vine în aceeași cerere. Între timp apar bifele albastre și „escribiendo…”. Răspunsul vine în bule separate, ca de la un om:
   - fiecare propoziție pleacă într-o bulă separată, de maximum 70 de caractere (`MAX_CHARS`). Sofía are în prompt regula „mai multe mesaje scurte, câte o frază întreagă”. O propoziție de peste 70 o taie pagina, după o virgulă sau înainte de „y”, „o”, „¿”, în bucăți de lungimi apropiate (niciodată după „a”, „de”, „la”…);
   - „escribiendo…” durează cât ar dura scrisul bulei: 1 s la fiecare 5 caractere (`MS_PER_CHAR`), deci 25 de caractere → 5 s, 50 → 10 s, 70 → 14 s, și cel puțin 1 s (`MIN_TYPING`). Pentru prima bulă se numără din momentul în care apare „escribiendo…”, cât răspunsul e încă pe drum. Toate trei sunt în `assets/wa-demo/wa-demo.js`;
   - sunete ca în WhatsApp, făcute din browser (fără fișiere audio): unul când trimite vizitatorul, altul la fiecare bulă a Sofíei. Browserele dau voie la sunet abia după un click sau o tastă, deci pornesc de la primul mesaj trimis;
   - dacă vizitatorul începe să scrie cât timp Sofía „scrie”, ea se oprește imediat (dispare „escribiendo…”, nu mai vine nicio bulă) și așteaptă. Dacă golește câmpul, după 1,5 s (`RESUME_MS`) Sofía continuă. Dacă trimite mesajul, bulele pe care nu le-a văzut se aruncă și Sofía răspunde la mesajul nou. Pagina îi trimite serverului ce a văzut vizitatorul din ultimul răspuns (`seen`), iar de atunci răspunsul acela rămâne doar partea văzută, ca Sofía să știe exact ce a citit vizitatorul. Semnătura conversației rămâne valabilă: `seen` poate doar să scurteze un răspuns semnat (vezi `api/chat.js`). Dacă a trimis un mesaj nou înainte să vină răspunsul, răspunsul acela nu mai apare deloc și Sofía le răspunde la amândouă deodată.
2. **Flow-ul încorporat**, când cheia lipsește sau `/api` nu există: aceiași pași ca Sofía vocală, cu prețurile clinicii demo. Înțelege răspunsuri simple, nu e un AI. Alegerea se face la primul mesaj și rămâne pentru toată conversația.

## Sofía (promptul și „workflow-urile”)

- **Promptul:** `api/_prompt.js`. E fluxul agentului vocal (`Sitio web – Agenda24/7 ES (Sofía)` din ElevenLabs), scris pentru WhatsApp:
  - partea cu pacientul: motivul, durerea, prima vizită, două ore libere, numele, apoi telefonul, confirmarea cu toate datele, cita rezervată;
  - apoi „Final de la demo” cu proprietarul: „¿Le pasa que pierde pacientes porque no les contestan a tiempo?”. La un „no” zice „Muy bien” și oferă pe cineva care să răspundă noaptea și duminica. La un „sí” (sau „a veces”, „no sé”) nu zice „Muy bien”, ci „Entiendo, con el día a día no da tiempo a todo”, apoi întreabă câți pacienți pe zi îi scriu și așteaptă mai mult de 2 minute și cât valorează în medie un pacient. La amândouă vrea o cifră, chiar aproximativă: dacă nu o primește, mai întreabă de cel mult două ori, de fiecare dată altfel și cu variante din care doar alege („¿2 al día, 5 o más?”, „¿200 €, 500 €, 1.000 € o más?”; la „más” ia cifra cea mai mare oferită). Cu cifrele lui calculează cât pierde pe lună („Con 3 al día, se le escapan unos 60 pacientes al mes | A 200 € cada uno, pierde 12.000 € al mes”), apoi „¿Le gustaría recuperarlos?”, apoi apelul de 15 minute cu creatorul. Pentru apel întreabă dacă îl rezervă pe același nume și număr ca la programare („¿La reservo a nombre de Ana García López y le escribimos al 612 345 678?”), apoi numele clinicii și ora. La fiecare răspuns trece direct la următoarea întrebare, fără „gracias”.
- **Uneltele:** `api/_tools.js`. Toate calculele se fac pe server, în ora Madridului, ca modelul să nu greșească date sau înmulțiri.

| Unealta | Ce face |
|---|---|
| `consultar_agenda` | Orele libere ale clinicii demo: luni–vineri 9–21, sâmbătă 10–14, duminică închis. Programările durează 30 de minute. Agenda e simulată (unele ore sunt mereu ocupate, ca să pară reală). Dă două ore de oferit și, dacă ziua cerută e plină, următoarea zi cu loc. |
| `reservar_cita` | Verifică ora și telefonul (minimum 9 cifre) și confirmă programarea pacientului. Nu se salvează nicăieri: e o clinică de demo. |
| `calcular_perdidas` | Pacienți pe zi × 5 = pe săptămână, × 4 = pe lună, × valoarea unui pacient (1.500 €). |
| `horarios_llamada_creador` | Orele pentru apelul cu tine, după regulile Sofíei vocale: azi și următoarele 2 zile, din 30 în 30 de minute, duminică–joi 7:00–21:00, vineri până la 15:00, sâmbătă niciodată. Nu verifică Google Calendar. |
| `reservar_llamada` | Trimite apelul rezervat (nume, clinică, WhatsApp, ora, pierderile calculate, toată conversația) la `LEAD_WEBHOOK_URL`. Îl scrie întotdeauna și în logul funcției din Vercel. |

- **Ora curentă** din Madrid ajunge la model ca mesaj de sistem după conversație, ca promptul și uneltele să rămână în cache (prompt caching).
- **Setări:** effort `low` (răspuns rapid). Se poate schimba cu `CHAT_EFFORT=medium` sau `high`.
- **Memoria uneltelor:** fiecare răspuns care a folosit o unealtă primește o notă cu ce a făcut. Nota rămâne în conversație (nu se vede pe telefon), ca Sofía să știe la mesajul următor că programarea e deja rezervată. Din nota programării, serverul ia numele și telefonul și i le dă Sofíei pentru apelul cu creatorul (nota e semnată, deci pagina nu le poate schimba).
- **Plase de siguranță pe server** (`api/chat.js`): Haiku scrie uneori ce face („repito la pregunta…”, „cuando dice que…”) sau confirmă un răspuns cu „Gracias, Dental Smile” / „Perfecto, lo apunto”. Frazele astea nu ajung pe telefon (apar în log ca `[chat] dropped…`). Tot acolo se pune „¿” la o întrebare care nu îl are.
- **Limite:**
  - 30 de mesaje pe conversație și 500 de caractere pe mesaj;
  - 60 de cereri la 10 minute pe IP (per instanță, orientativ);
  - conversația e semnată (HMAC), deci pagina nu poate trimite răspunsuri pe care Sofía nu le-a scris.
- **Cost:** de ordinul unei zecimi de cent pe conversație. Haiku costă 0,10 $ / 0,50 $ pe milion de tokeni, iar promptul se citește din cache.

## Variabile în Vercel

Settings → Environment Variables, apoi un deploy nou:

- `ANTHROPIC_API_KEY`: cheia de la Claude Console (platform.claude.com → API Keys). Fără ea, demo-ul folosește flow-ul încorporat.
- `LEAD_WEBHOOK_URL` (opțional, dar recomandat): unde ajung apelurile rezervate cu tine, de exemplu un webhook Make, Zapier, n8n sau un „Inbound Webhook” din GoHighLevel. Primește un POST JSON cu `titulo`, `descripcion`, `nombre`, `clinica`, `whatsapp`, `inicio`, `fin` (ora Spaniei, RFC 3339) și `conversacion`. De acolo poți crea evenimentul în Google Calendar și îți poți trimite o notificare. Fără webhook, Sofía îi spune omului „Queda anotado…”, iar datele rămân doar în logul din Vercel.
- `CHAT_SECRET` (opțional): cheia cu care se semnează conversația. Fără ea, se derivă din `ANTHROPIC_API_KEY`.
- `CHAT_EFFORT` (opțional): `low` (implicit), `medium` sau `high`. Mai mare înseamnă reguli respectate mai strict, dar răspunsuri mai lente.

## Pentru WhatsApp-ul real al clinicilor

Asta e demo-ul de pe site. Ca Sofía să răspundă pe numărul de WhatsApp al unei clinici e nevoie de un canal de WhatsApp. Variantele:

- WhatsApp Business Platform (Cloud API), cu același prompt și aceleași unelte;
- CloseBot sau GoHighLevel.

Și agenda și calendarul clinicii trebuie conectate pe bune.

## Atenție la deploy

- Repo-ul variantei text e `Emanuellovin25/TEXT-AI-Agenda247` (remote `origin`, branch `main`). Remote-ul vechi al site-ului vocal a rămas sub numele `agenda247-es`: nu da push acolo, ar înlocui site-ul vocal. Pe Vercel trebuie un proiect nou, legat de `TEXT-AI-Agenda247`.
- Acum există `package.json` (pentru `@anthropic-ai/sdk`): Vercel instalează dependența singur, nu e nevoie de build.
- `.vercelignore` ține afară de pe site acest README, `scripts/`, `video/`, fișierele `.env*` și demo-urile, laboratoarele și scripturile kit-ului de design din `assets/` (site-ul nu încarcă niciunul).
- `formulario.html` (formularul de onboarding pentru clinici) e încă cel al variantei vocale (desvío de llamadas, centralita) și nu e legat din pagină.
- Videoul vocal (`assets/video/`, `video/`) nu mai apare pe pagină. Fișierele au rămas în folder.
