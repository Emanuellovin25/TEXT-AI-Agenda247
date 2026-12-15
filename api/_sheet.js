// The forms of the new clients (api/formulario.js) in a Google Sheet: one row each, one column per question.
// The same service account as the calendar (GOOGLE_SERVICE_ACCOUNT). It needs the Google Sheets API enabled in its
// project and the sheet shared with its address as Editor. GOOGLE_SHEET_ID: the sheet's id (docs.google.com/
// spreadsheets/d/<id>/…), else the user's own below. When it can't be written, the form is in /admin all the same.
// The first tab is used. Its first row is the headings: a question without a column gets one at the end, so columns can
// be moved, but a heading that is renamed comes back as a new column.

const { googleToken } = require("./_tools");

const SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const SHEET_ID = process.env.GOOGLE_SHEET_ID || "1ipGPVEP0Z7SCfFjQsKuGiHV5OJUxYNbqWz5NAW8GYqU";

async function call(g, id, method, path, body) {
  const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}${path}`, {
    method,
    headers: { Authorization: `Bearer ${await googleToken(g, SCOPE)}`, "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(6000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${r.status} ${String(j.error?.message || "").slice(0, 160)}`);
  return j;
}

/** cells: [[heading, value], …]. true when the row is written, false without a sheet; throws when Google says no. */
async function addRow(cells, id = SHEET_ID) {
  if (!id || !process.env.GOOGLE_SERVICE_ACCOUNT) return false;
  const sa = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT);
  const g = { email: sa.client_email, key: String(sa.private_key).replace(/\\n/g, "\n") };

  const meta = await call(g, id, "GET", "?fields=sheets.properties(sheetId,title,gridProperties.columnCount)");
  const tab = meta.sheets[0].properties;
  const range = (a1) => encodeURIComponent(`'${tab.title.replace(/'/g, "''")}'!${a1}`);
  const heads = (await call(g, id, "GET", `/values/${range("1:1")}`)).values?.[0] || [];
  const missing = cells.map(([h]) => h).filter((h) => !heads.includes(h));
  if (missing.length) {
    const all = [...heads, ...missing];
    const extra = all.length - (tab.gridProperties?.columnCount || 0);
    if (extra > 0) await call(g, id, "POST", ":batchUpdate", { requests: [{ appendDimension: { sheetId: tab.sheetId, dimension: "COLUMNS", length: extra } }] });
    await call(g, id, "PUT", `/values/${range("A1")}?valueInputOption=RAW`, { values: [all] });
    heads.push(...missing);
  }
  const by = new Map(cells);
  // RAW: an answer that begins with "=" stays text, never a formula
  await call(g, id, "POST", `/values/${range("A1")}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, { values: [heads.map((h) => by.get(h) ?? "")] });
  return true;
}

module.exports = { addRow };
