// /api/chat has no limit for real visitors: any number of clinics can try Sofía at the same time. What it stops is
// one machine sending messages without end, which only a script does (to run up the bill with Claude):
// - 300 requests in 10 minutes from one internet connection;
// - 1500 requests in a day (UTC) from one internet connection.
// A whole demo is about 16 messages, and a person waits for each reply, so that is ten people testing at full speed
// from one office, or some 90 whole demos from one connection in a day. A connection is its IP address (an IPv6
// address counts by its /64, what one connection gets).
// Counted in the store (api/_store.js: Upstash Redis on Vercel), so every instance of the function sees the same
// numbers; without a store, or when it doesn't answer in time, in this instance's memory (best effort).
// The admin (logged in to /admin) is never counted. What no limit per connection can stop (a script spread over
// thousands of addresses) is stopped by the spend limit of the Claude Console account (README.md).

const store = require("./_store");

const WINDOW = { seconds: 600, max: 300 };
const DAY = { seconds: 86400, max: 1500 };
const WAIT = { timeoutMs: 1500 };

/** "2a02:8084:1:2:aaaa::1" → "2a02:8084:1:2::/64"; an IPv4 address as it is */
function ipKey(ip) {
  ip = String(ip || "").trim().toLowerCase().replace(/^::ffff:(?=\d+\.)/, "");
  if (!ip.includes(":")) return ip || "?";
  const [head, tail = ""] = ip.split("::");
  const h = head ? head.split(":") : [], t = tail ? tail.split(":") : [];
  const full = ip.includes("::") ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t] : h;
  return `${full.slice(0, 4).map((x) => (parseInt(x, 16) || 0).toString(16)).join(":")}::/64`;
}

// the counters of this instance, when there is no store: key → { n, end }
const mem = new Map();
function memIncr(key, ttlS) {
  const now = Date.now();
  if (mem.size > 5000) for (const [k, c] of mem) if (c.end <= now) mem.delete(k);
  if (mem.size > 5000) mem.clear();
  const c = mem.get(key);
  if (!c || c.end <= now) {
    mem.set(key, { n: 1, end: now + ttlS * 1000 });
    return 1;
  }
  return ++c.n;
}

/** Both counters of one connection, with this request counted: [in these 10 minutes, today] */
async function count(ip) {
  const now = Date.now();
  const w = `rl:chat:${ipKey(ip)}:${Math.floor(now / (WINDOW.seconds * 1000))}`;
  const d = `rl:chat:${ipKey(ip)}:d${Math.floor(now / (DAY.seconds * 1000))}`;
  if (store.ready) {
    try {
      const [a, , b] = await store.run([["INCR", w], ["EXPIRE", w, WINDOW.seconds], ["INCR", d], ["EXPIRE", d, DAY.seconds]], WAIT);
      return [Number(a) || 0, Number(b) || 0];
    } catch (e) {
      console.error("[limits] store:", e.message);
    }
  }
  return [memIncr(w, WINDOW.seconds), memIncr(d, DAY.seconds)];
}

/** null, or why this connection is sending more than a person can: "minutos" | "dia". Counts this request. */
async function abuseFrom(ip) {
  const [inWindow, inDay] = await count(ip);
  const why = inDay > DAY.max ? "dia" : inWindow > WINDOW.max ? "minutos" : null;
  if (why && (inWindow === WINDOW.max + 1 || inDay === DAY.max + 1)) {
    console.error("[chat] stopped a connection sending more than a person can:", JSON.stringify({ ip: ipKey(ip), en_10_min: inWindow, hoy: inDay }));
  }
  return why;
}

module.exports = { abuseFrom, _test: { ipKey, WINDOW, DAY } };
