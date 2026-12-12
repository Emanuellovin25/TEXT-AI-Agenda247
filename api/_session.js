// The admin's session (/admin): after the password, a cookie, adm=<expiry>.<signature>, for 30 days.
// It is signed with ADMIN_PASSWORD, so a new password ends every session. Without ADMIN_PASSWORD there is no admin.
// The cookie goes with every request to the site, so /api/chat knows a demo opened by the admin is a test.

const crypto = require("node:crypto");

const COOKIE = "adm";
const DAYS = 30;

const enabled = () => String(process.env.ADMIN_PASSWORD || "").length > 0;
const key = () => crypto.createHash("sha256").update(`agenda247-admin|${process.env.ADMIN_PASSWORD || ""}`).digest();
const sign = (exp) => crypto.createHmac("sha256", key()).update(String(exp)).digest("base64url");
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();

function cookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

/** The request comes from the admin, logged in. */
function isAdmin(req) {
  if (!enabled()) return false;
  const [exp, sig] = String(cookies(req)[COOKIE] || "").split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** The password is ADMIN_PASSWORD (compared in constant time). */
const passwordOk = (p) => enabled() && crypto.timingSafeEqual(sha(p), sha(process.env.ADMIN_PASSWORD));

const secure = (req) => Boolean(process.env.VERCEL) || req.headers["x-forwarded-proto"] === "https";
function loginCookie(req) {
  const exp = Date.now() + DAYS * 86400_000;
  return `${COOKIE}=${exp}.${sign(exp)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${DAYS * 86400}${secure(req) ? "; Secure" : ""}`;
}
const logoutCookie = (req) => `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure(req) ? "; Secure" : ""}`;

module.exports = { enabled, isAdmin, passwordOk, loginCookie, logoutCookie };
