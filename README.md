# Agenda24/7 ES Text · site pentru recepționista de WhatsApp

Varianta „text” a site-ului din Spania: în loc de agentul vocal („Habla con Sofía”), pagina e construită în jurul unui iPhone cu WhatsApp deschis pe conversația **My Clínica Dental**. Vizitatorul scrie ca un pacient, iar Sofía îi răspunde. Mesajul site-ului: dacă dentistul plătește reclame și oamenii completează formulare, dar nimeni nu le răspunde în mai puțin de un minut, pacientul scrie altei clinici. Cine răspunde primul câștigă.

Pagină statică (HTML/CSS/JS, fără build) plus o funcție serverless Vercel, `api/chat.js`, care vorbește cu **Claude Haiku** (`claude-haiku-5-5`). Fără CloseBot și fără bază de date.

## Rulare locală

```bash
npm install
npm run dev
```

Deschide http://localhost:4174. Serverul local (`scripts/dev-server.cjs`) servește site-ul și `/api/chat` și citește cheile din `.env.local` (vezi `.env.example`). Fără `ANTHROPIC_API_KEY`, demo-ul răspunde cu flow-ul încorporat.

## Ce e pe site

- `index.html`: telefonul cu demo-ul chiar în prima secțiune, apoi „Quien contesta primero, gana”, cronologia unui formular fără răspuns, cei trei pași și 6 întrebări.
- `demo.html` (`/demo`): același telefon pe tot ecranul, pentru link direct din reclame sau mesaje.
- `assets/wa-demo/`: telefonul (CSS) și logica lui (JS), folosite de ambele pagini. Conversația rămâne în `sessionStorage`, deci supraviețuiește unui reload. Butonul ↻ din capul conversației, pe telefon, o ia de la capăt. Sub telefon apare în câte secunde a răspuns Sofía.
- `site-config.js`: numărul de WhatsApp, emailul, prețul și `demoClinic` (numele clinicii din demo, acum „My Clínica Dental”).

## Cine răspunde în demo

1. **Sofía pe Claude Haiku**, când `ANTHROPIC_API_KEY` e setată. Pagina trimite toată conversația la `/api/chat` la fiecare mesaj, iar răspunsul vine în aceeași cerere. Între timp apar bifele albastre și „escribiendo…”. Răspunsul vine în bule separate, ca de la un om:
   - maximum 70 de caractere pe bulă (`MAX_CHARS`), câte o idee întreagă. Sofía are regula în prompt. Dacă totuși scrie mai lung, pagina taie după fiecare propoziție și, doar dacă propoziția tot e prea lungă, după o virgulă sau înainte de „y”, „o”, „¿”, în bucăți de lungimi apropiate (niciodată după „a”, „de”, „la”…);
   - prima bulă apare la 4 s după ce pornește „escribiendo…” (`FIRST_DELAY`), următoarele la 5–10 s una după alta (`NEXT_DELAY`). Toate trei sunt în `assets/wa-demo/wa-demo.js`. Bulele încă neafișate rămân în `sessionStorage` și vin și după un reload;
   - sunete ca în WhatsApp, făcute din browser (fără fișiere audio): unul când trimite vizitatorul, altul la fiecare bulă a Sofíei. Browserele dau voie la sunet abia după un click sau o tastă, deci pornesc de la primul mesaj trimis.
2. **Flow-ul încorporat**, când cheia lipsește sau `/api` nu există: aceiași pași ca Sofía vocală, cu prețurile clinicii demo. Înțelege răspunsuri simple, nu e un AI. Alegerea se face la primul mesaj și rămâne pentru toată conversația.

## Sofía (promptul și „workflow-urile”)

- **Promptul:** `api/_prompt.js`. E fluxul agentului vocal (`Sitio web – Agenda24/7 ES (Sofía)` din ElevenLabs), scris pentru WhatsApp:
  - partea cu pacientul: motivul, durerea, prima vizită, două ore libere, numele, confirmarea, cita rezervată;
  - apoi „Final de la demo” cu proprietarul: „¿contestan en menos de un minuto?”, câți pacienți pierde pe zi, cât valorează un pacient, calculul pierderilor, „¿Le gustaría recuperarlos?”, apoi apelul de 15 minute cu creatorul.
- **Uneltele:** `api/_tools.js`. Toate calculele se fac pe server, în ora Madridului, ca modelul să nu greșească date sau înmulțiri.

| Unealta | Ce face |
|---|---|
| `consultar_agenda` | Orele libere ale clinicii demo: luni–vineri 9–21, sâmbătă 10–14, duminică închis. Programările durează 30 de minute. Agenda e simulată (unele ore sunt mereu ocupate, ca să pară reală). Dă două ore de oferit și, dacă ziua cerută e plină, următoarea zi cu loc. |
| `reservar_cita` | Verifică ora și confirmă programarea pacientului. Nu se salvează nicăieri: e o clinică de demo. |
| `calcular_perdidas` | Pacienți pe zi × 5 = pe săptămână, × 4 = pe lună, × valoarea unui pacient (1.500 €). |
| `horarios_llamada_creador` | Orele pentru apelul cu tine, după regulile Sofíei vocale: azi și următoarele 2 zile, din 30 în 30 de minute, duminică–joi 7:00–21:00, vineri până la 15:00, sâmbătă niciodată. Nu verifică Google Calendar. |
| `reservar_llamada` | Trimite apelul rezervat (nume, clinică, WhatsApp, ora, pierderile calculate, toată conversația) la `LEAD_WEBHOOK_URL`. Îl scrie întotdeauna și în logul funcției din Vercel. |

- **Ora curentă** din Madrid ajunge la model ca mesaj de sistem după conversație, ca promptul și uneltele să rămână în cache (prompt caching).
- **Setări:** effort `low` (răspuns rapid). Se poate schimba cu `CHAT_EFFORT=medium` sau `high`.
- **Memoria uneltelor:** fiecare răspuns care a folosit o unealtă primește o notă cu ce a făcut. Nota rămâne în conversație (nu se vede pe telefon), ca Sofía să știe la mesajul următor că programarea e deja rezervată.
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
- `.vercelignore` ține afară de pe site acest README, `scripts/`, `video/` și fișierele `.env*`.
- `formulario.html` (formularul de onboarding pentru clinici) e încă cel al variantei vocale (desvío de llamadas, centralita) și nu e legat din pagină.
- Videoul vocal (`assets/video/`, `video/`) nu mai apare pe pagină. Fișierele au rămas în folder.
