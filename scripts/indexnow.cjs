#!/usr/bin/env node
/*
  IndexNow: tells Bing (and the other engines that share IndexNow: Yandex, Seznam, Naver, Yep) which pages
  of agendadental247.com changed, so they read them again within minutes instead of at their next crawl.
  Bing's index also feeds Copilot and part of ChatGPT search.

  The key is the file <32 hex characters>.txt at the site root, holding its own name without ".txt".
  IndexNow reads it on the live site to check that the request comes from the owner: it has to be deployed
  before anything is sent. The key is public by design; to change it, replace the file (one key file only).

  node scripts/indexnow.cjs                 every page in sitemap.xml
  node scripts/indexnow.cjs / /demo         only these pages
  node scripts/indexnow.cjs --since <sha>   the pages whose .html changed since that commit, plus the pages added
                                            to or taken out of sitemap.xml (commit not in this checkout: every page)
    --wait      first wait, at most 5 minutes, until the live site serves the key and the same HTML as
                this checkout (the GitHub workflow runs right after the push, while Vercel deploys)
    --dry-run   print what would be sent and send nothing

  Run by .github/workflows/indexnow.yml after every push to main that changes a page or the sitemap.
  Send only pages that changed: IndexNow ignores a site that keeps sending the same unchanged URLs.
*/
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const HOST = 'agendadental247.com';
const ORIGIN = 'https://' + HOST;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const WAIT_MS = 5 * 60 * 1000;

function findKey() {
  const files = fs.readdirSync(ROOT).filter((n) => /^[0-9a-f]{32}\.txt$/.test(n));
  if (files.length !== 1) throw new Error('expected one IndexNow key file (32 hex characters + .txt) at the site root, found ' + files.length);
  const key = fs.readFileSync(path.join(ROOT, files[0]), 'utf8').trim();
  if (key + '.txt' !== files[0]) throw new Error(files[0] + ' must contain exactly its own name, without .txt');
  return key;
}

const locPaths = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1].trim()).pathname);
const sitemapPaths = () => locPaths(fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8'));

// "/" -> index.html, "/demo" -> demo.html (cleanUrls)
const fileFor = (p) => (p === '/' ? 'index.html' : p.replace(/^\//, '') + '.html');

function changedSince(sha, all) {
  if (!sha || /^0+$/.test(sha)) return null;
  let out;
  try {
    out = execFileSync('git', ['diff', '--name-only', sha, 'HEAD'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
  const files = new Set(out.split('\n').filter(Boolean));
  const send = new Set(all.filter((p) => files.has(fileFor(p))));
  if (files.has('sitemap.xml')) {
    // pages added to the sitemap, and pages taken out of it (Bing reads the 404 and drops them)
    let before = [];
    try {
      before = locPaths(execFileSync('git', ['show', sha + ':sitemap.xml'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
    } catch {}
    const was = new Set(before), is = new Set(all);
    all.filter((p) => !was.has(p)).forEach((p) => send.add(p));
    before.filter((p) => !is.has(p)).forEach((p) => send.add(p));
  }
  return [...send];
}

async function liveText(url) {
  try {
    const res = await fetch(url + (url.includes('?') ? '&' : '?') + 'indexnow=' + Date.now(), { cache: 'no-store' });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

// waits until each URL serves the expected text, or the shared deadline passes
async function waitLive(checks) {
  const deadline = Date.now() + WAIT_MS;
  for (const { url, expected } of checks) {
    for (;;) {
      const live = await liveText(url);
      if (live !== null && live.trim() === expected.trim()) break;
      if (Date.now() > deadline) {
        console.log('Still not live after 5 minutes, sending anyway: ' + url);
        break;
      }
      await new Promise((r) => setTimeout(r, 10000));
    }
  }
}

(async () => {
  const args = process.argv.slice(2);
  const dry = args.includes('--dry-run');
  const wait = args.includes('--wait');
  const si = args.indexOf('--since');
  const explicit = args.filter((a, i) => !a.startsWith('--') && !(si >= 0 && i === si + 1));
  const all = sitemapPaths();

  let paths;
  if (explicit.length) {
    paths = explicit.map((a) => (/^https?:/.test(a) ? new URL(a).pathname : a.startsWith('/') ? a : '/' + a));
  } else if (si >= 0) {
    paths = changedSince(args[si + 1], all);
    if (paths === null) {
      console.log('That commit is not in this checkout: sending every page of sitemap.xml.');
      paths = all;
    }
  } else {
    paths = all;
  }
  if (!paths.length) {
    console.log('No page of sitemap.xml changed: nothing to send.');
    return;
  }

  const key = findKey();
  const body = { host: HOST, key, keyLocation: `${ORIGIN}/${key}.txt`, urlList: paths.map((p) => ORIGIN + p) };
  if (dry) {
    console.log(JSON.stringify(body, null, 2));
    return;
  }

  if (wait) {
    const checks = [{ url: body.keyLocation, expected: key }];
    for (const p of paths) {
      const file = path.join(ROOT, fileFor(p));
      if (fs.existsSync(file)) checks.push({ url: ORIGIN + p, expected: fs.readFileSync(file, 'utf8') });
    }
    await waitLive(checks);
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });
  const meaning = {
    200: 'received',
    202: 'received, the key is still being checked',
    400: 'bad request',
    403: 'key not valid: is the key file live?',
    422: 'the URLs do not belong to the host, or the key does not match',
    429: 'too many requests',
  }[res.status] || (await res.text()).slice(0, 200);
  console.log(`IndexNow ${res.status} (${meaning}): ${body.urlList.join(' ')}`);
  if (res.status >= 300) process.exit(1);
})().catch((e) => {
  console.error('IndexNow: ' + e.message);
  process.exit(1);
});
