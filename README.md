# Agenda24/7 ES Text · site pentru recepționista de WhatsApp

Varianta „text” a site-ului din Spania: în loc de agentul vocal („Habla con Sofía”), pagina e construită în jurul unui iPhone cu WhatsApp deschis pe conversația **My Clínica Dental**. Vizitatorul scrie ca un pacient, iar Sofía îi răspunde. Mesajul site-ului: dacă dentistul plătește reclame și oamenii completează formulare, dar nimeni nu le răspunde în mai puțin de un minut, pacientul scrie altei clinici. Cine răspunde primul câștigă.

Pagină statică (HTML/CSS/JS, fără build) plus două funcții serverless Vercel în `api/`.

## Rulare locală

```bash
npx serve -l 4174 .
```

Local nu există `/api`, așa că demo-ul răspunde cu flow-ul încorporat (vezi mai jos).

## Ce e pe site

- `index.html`: telefonul cu demo-ul chiar în prima secțiune, apoi „Quien contesta primero, gana”, cronologia unui formular fără răspuns, cei trei pași și 6 întrebări.
- `demo.html` (`/demo`): același telefon pe tot ecranul, pentru link direct din reclame sau mesaje.
- `assets/wa-demo/`: telefonul (CSS) și logica lui (JS), folosite de ambele pagini. Conversația rămâne în `sessionStorage`, deci supraviețuiește unui reload. „Empezar de nuevo” o ia de la capăt. Sub telefon apare în câte secunde a răspuns Sofía.
- `site-config.js`: numărul de WhatsApp, emailul, prețul și `demoClinic` (numele clinicii din demo, acum „My Clínica Dental”).

## Cine răspunde în demo

1. **CloseBot**, când toate variabilele de mai jos sunt setate în Vercel. Pagina trimite mesajul la `/api/chat`, care îl dă mai departe la sursa webhook din CloseBot. CloseBot trimite răspunsul la `/api/closebot-reply`, care îl ține în Redis până îl ia pagina (întreabă la 1,5 s cât așteaptă un răspuns).
2. **Flow-ul încorporat**, cât timp CloseBot nu e configurat: aceiași pași ca Sofía vocală (motivul, prima vizită, două ore libere, numele, confirmarea, apoi finalul demo-ului cu proprietarul și calculul pacienților pierduți), cu prețurile clinicii demo. Înțelege răspunsuri simple, nu e un AI. Alegerea se face la primul mesaj și rămâne pentru toată conversația.

## Conectarea la CloseBot (de făcut)

1. **Redis:** în proiectul Vercel, **Storage → Create Database → Upstash for Redis** (planul Free) → **Connect**. Pune singur `KV_REST_API_URL` și `KV_REST_API_TOKEN`.
2. **Sursa în CloseBot:** pagina de surse → **Add New Source** → sursă goală (Blank) → canalul **Webhook**.
   - Din pasul „Catch” copiezi endpoint-ul de evenimente: `https://api.closebot.com/webhook/event/<sourceId>`. `<sourceId>` merge în `CLOSEBOT_SOURCE_ID`.
   - Cheia API CloseBot (cea trimisă ca `X-CB-KEY`) merge în `CLOSEBOT_API_KEY`.
   - Apasă „Start Listening” și trimite un mesaj din demo, ca CloseBot să vadă forma lui:
     `{ "contactId": "…", "message": "…", "name": "Paciente (demo web)", "channel": "web-demo", "sentAt": "…" }`
   - **Message Map:** `contactIdPath` = `contactId`, `bodyPath` = `message` (opțional numele contactului din `name`).
   - **Message Send:** `POST https://<domeniul-site-ului>/api/closebot-reply?key=<CLOSEBOT_REPLY_SECRET>`, cu body `{"contactId": "<variabila cu id-ul contactului>", "message": "<variabila cu răspunsul>"}` (variabilele se inserează cu `@`). Endpoint-ul acceptă și `contact_id`, `contact.id`, `body`, `text`, `reply` sau o listă `messages`. Dacă îi lipsește ceva, răspunde 400 cu numele câmpurilor primite, vizibil în testul din CloseBot.
   - Setează **source filters** ca job flow-ul să poată răspunde pe canalul ăsta.
3. **Variabile în Vercel** (Settings → Environment Variables), apoi un deploy nou:
   - `CLOSEBOT_SOURCE_ID`, `CLOSEBOT_API_KEY`
   - `CLOSEBOT_REPLY_SECRET`: un text lung, aleator, același ca în URL-ul din „Message Send”
   - `KV_REST_API_URL`, `KV_REST_API_TOKEN` (de la pasul 1)
   Lista e și în `.env.example`.
4. **Agentul:** promptul Sofíei pentru WhatsApp e în `closebot/flujo-sofia-whatsapp.md`, gata de lipit în CloseBot. E fluxul agentului vocal (`Sitio web – Agenda24/7 ES (Sofía)` din ElevenLabs), adaptat pentru text: mesaje scurte, cifre, fără să ceară mobilul (pe WhatsApp îl are), iar finalul demo-ului întreabă de formulare și mesaje „în mai puțin de un minut”. Calendarul clinicii și calendarul apelurilor cu creatorul trebuie conectate în CloseBot.

Neconfirmat încă din documentația CloseBot: dacă sursa cere `X-CB-KEY` și pe endpoint-ul de evenimente (îl trimitem oricum) și unde merge tokenul de acces, dacă îl activezi pe sursă.

Limite în `api/_closebot.js`: 40 de mesaje pe conversație, mesaje de cel mult 500 de caractere, conversațiile țin o zi în Redis.

## Atenție la deploy

- Folderul e o copie a `Agenda247 ES` și are încă **același remote** (`Emanuellovin25/Agenda247-ES`). Un push de aici ar înlocui site-ul vocal. Pentru varianta text: repo nou și proiect Vercel nou.
- `.vercelignore` ține afară de pe site acest README, `closebot/` (promptul) și `video/`.
- `formulario.html` (formularul de onboarding pentru clinici) e încă cel al variantei vocale (desvío de llamadas, centralita) și nu e legat din pagină.
- Videoul vocal (`assets/video/`, `video/`) nu mai apare pe pagină. Fișierele au rămas în folder.
