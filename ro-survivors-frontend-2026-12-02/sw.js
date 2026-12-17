// generado por game/pwa-plugin.ts: no editar a mano
const SHELL = 'ro-shell-20261214-R335';
const ASSETS = 'ro-assets-r316-nohans';
const FONTS = 'ro-fonts';
const PRECACHE = JSON.parse(atob('W1siaW5kZXguaHRtbCIsNDg4NzVdLFsiYXBwLW1hbmlmZXN0Lmpzb24iLDY2NV0sWyJidWlsZC9CaXRtYXBGb250LUIyTUlxNTZOLmpzIiwxMzM2NF0sWyJidWlsZC9DYW52YXNQb29sLWJMcURXYlVxLmpzIiw3ODYyXSxbImJ1aWxkL0NhbnZhc1JlbmRlcmVyLUNWdEhtaTZZLmpzIiwxODgyN10sWyJidWlsZC9GaWx0ZXItQ2RnSFlVMHouanMiLDExMzFdLFsiYnVpbGQvUmVuZGVyVGFyZ2V0U3lzdGVtLURGdmhwNWR0LmpzIiw1NDIyNF0sWyJidWlsZC9UZXh0U3R5bGUtQ0s5TUs3dk8uanMiLDIyMTUyXSxbImJ1aWxkL1dlYkdMUmVuZGVyZXItRGphWlZQak0uanMiLDc0MTg5XSxbImJ1aWxkL1dlYkdQVVJlbmRlcmVyLURrd3drVl9TLmpzIiw1Njc3Nl0sWyJidWlsZC9icm93c2VyQWxsLTFRUXNpQXpHLmpzIiw0NDQ1NV0sWyJidWlsZC9nZXRQbzJUZXh0dXJlRnJvbVNvdXJjZS1CaUh3MDViay5qcyIsNzAwXSxbImJ1aWxkL2dldFRleGVsUmFuZ2VSZWN0cy1ENjRGZlRlVC5qcyIsMTA1NjJdLFsiYnVpbGQvbWFpbi1CNWZQWkgxTS5qcyIsMTgwNzIwNF0sWyJidWlsZC9tYWluLWhPY082cHp1LmNzcyIsMjUzMTQ1XSxbImJ1aWxkL3NvdWxfbGlua2VyLUpJN19aekZ3LmpzIiwzMjcyMzE2XSxbImJ1aWxkL3RhbGVudHMtQzNxZ2VhMDMuanMiLDk0NzZdLFsiYnVpbGQvd2Vid29ya2VyQWxsLUNLT1BOTm5WLmpzIiwxNTUwMl0sWyJhcHAtaWNvbnMvYXBwLXJvLTE5Mi5wbmciLDMwOTk0XSxbImFwcC1pY29ucy9hcHAtcm8tNTEyLnBuZyIsMTM3NjU0XSxbImFwcC1pY29ucy9hcHAtcm8tYXBwbGUtMTgwLnBuZyIsMjQ1OTFdLFsiYXBwLWljb25zL2FwcC1yby1tYXNrYWJsZS01MTIucG5nIiwxMDgwNzddLFsiYXBwLWljb25zL2Zhdmljb24tcm8tNjQucG5nIiw1MDA5XV0='));
const SCOPE = new URL(self.registration.scope);
const INDEX = new URL('index.html', SCOPE).href;

const TOTAL = PRECACHE.reduce((n, [, size]) => n + size, 0) || 1;

// lo que lleva bajado, a las páginas abiertas (como mucho cada 100 ms): la portada enseña «Actualizando… X%» (pwa.ts)
let loaded = 0;
let lastReport = 0;
async function report(force) {
  const now = Date.now();
  if (!force && now - lastReport < 100) return;
  lastReport = now;
  const p = force ? 1 : Math.min(1, loaded / TOTAL);
  for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage({ t: 'sw-progress', p });
}

// cada archivo se cuenta mientras llega (leyendo una copia) y se guarda entero; si falla uno, falla la instalación
// (como addAll) y se queda la versión de antes
async function precache() {
  const cache = await caches.open(SHELL);
  const queue = PRECACHE.slice();
  await Promise.all(Array.from({length: 4}, async () => { while (queue.length) { const [u] = queue.shift();
    // cache: 'reload' para no meter en la caché nueva una copia vieja de la caché HTTP
    const res = await fetch(new Request(u, { cache: 'reload' }));
    if (!res.ok) throw new Error(u + ': ' + res.status);
    const body = res.clone().body;
    if (body) {
      const reader = body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        loaded += value.length;
        void report(false);
      }
    }
    await cache.put(u, res);
  } }));
  await report(true);
}

self.addEventListener('install', (e) => {
  // Install immediately; runtime requests populate the shell cache on demand.
  e.waitUntil(caches.open(SHELL).then(() => report(true)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  const keep = [SHELL, ASSETS, FONTS];
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ro-') && !keep.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// precarga desde la plaza (prefetch.ts): la página manda los archivos de los mapas de sus stages y aquí se bajan y
// guardan de uno en uno, sin pasar por la página (en el iPhone, la memoria de la página es la que cierra Safari).
// 'warm-stop' (al salir de la plaza) la corta para dejar la red a la partida.
let warmGen = 0;
let warmAbort = null;
async function warm(gen, urls) {
  const cache = await openCache(ASSETS);
  if (!cache) return;
  const abort = (warmAbort = new AbortController());
  for (const u of urls) {
    if (gen !== warmGen) return;
    try {
      const pm = new URL(u).pathname.slice(SCOPE.pathname.length).match(/^assets\/maps\/([^/]+)\//);
      if (pm && (await packedNames()).has(pm[1])) { await getPack(pm[1]).catch(() => {}); continue; }
      if (await cached(cache, u, { ignoreVary: true })) continue;
      const net = new URL(u);
      net.searchParams.set('v', ASSETS);
      const res = await fetch(net.href, { signal: abort.signal, priority: 'low' });
      if (res.ok && res.status === 200 && gen === warmGen) await cache.put(u, res).catch(() => {});
    } catch {
      // cortada o sin red: lo que falte se bajará al jugar
    }
  }
}

// la página manda 'skip-waiting' cuando el jugador acepta la versión nueva
self.addEventListener('message', (e) => {
  const d = e.data;
  if (d === 'skip-waiting') self.skipWaiting();
  else if (d && (d.t === 'warm' || d.t === 'warm-stop')) {
    warmGen++;
    warmAbort?.abort();
    warmAbort = null;
    if (d.t !== 'warm' || !Array.isArray(d.urls)) return;
    const urls = d.urls.filter((u) => typeof u === 'string' && u.startsWith(SCOPE.origin + SCOPE.pathname + 'assets/'));
    e.waitUntil(warm(warmGen, urls));
  }
});

// ignoreVary: el servidor puede mandar "Vary: Origin" y los módulos JS/CSS se piden con cabecera Origin
// version: se añade a la URL al bajarlo (?v=) para que la CDN (Cloudflare) no devuelva la copia de antes del despliegue
// la caché puede fallar (borrados los datos del sitio con el worker aún vivo, almacenamiento lleno o bloqueado): entonces
// se va a la red como sin worker, en vez de dejar la página sin sus archivos
const openCache = (name) => caches.open(name).catch(() => null);
const cached = (cache, req, opts) => (cache ? cache.match(req, opts).catch(() => undefined) : undefined);
const store = (cache, req, res) => void cache?.put(req, res).catch(() => {});

async function cacheFirst(req, cacheName, version) {
  const cache = await openCache(cacheName);
  const hit = await cached(cache, req, { ignoreVary: true });
  if (hit) return hit;
  let net = req;
  if (version) {
    const u = new URL(req.url);
    u.searchParams.set('v', version);
    net = u.href;
  }
  const res = await fetch(net);
  if (res.ok && res.status === 200) store(cache, req, res.clone());
  return res;
}

// el índice de los assets va siempre a la red (la caché solo sin conexión): si se pidió mientras se subía un
// despliegue y se guardó uno viejo, con cacheFirst se quedaría atascado y el código nuevo no encontraría lo nuevo
async function networkFirst(req, cacheName) {
  const cache = await openCache(cacheName);
  try {
    const res = await fetch(req, { cache: 'no-store' });
    if (res.ok && res.status === 200) store(cache, req, res.clone());
    return res;
  } catch (err) {
    const hit = await cached(cache, req, { ignoreVary: true });
    if (hit) return hit;
    throw err;
  }
}

async function staleWhileRevalidate(req, cacheName) {
  const cache = await openCache(cacheName);
  const hit = await cached(cache, req, { ignoreVary: true });
  const net = fetch(req).then((res) => {
    if (res.ok || res.type === 'opaque') store(cache, req, res.clone());
    return res;
  });
  if (hit) { void net.catch(() => {}); return hit; }
  return net;
}


// ---- 地圖壓縮包：assets/maps/<名>.pack 內含該地圖全部檔案（含模型貼圖 mt/），這裡拆開供應，讓部署檔案數維持在上限內 ----
const MIME = { json: 'application/json', png: 'image/png', jpg: 'image/jpeg', bin: 'application/octet-stream' };
let packedSet = null;
const packLoaded = new Map();
async function packedNames() {
  if (!packedSet) {
    packedSet = (async () => {
      try {
        const u = new URL('assets/maps-packed.json', SCOPE).href;
        const res = await fetch(u + '?v=' + ASSETS, { cache: 'no-cache' });
        return new Set(res.ok ? await res.json() : []);
      } catch { return new Set(); }
    })();
    packedSet.then((s) => { if (!s.size) packedSet = null; });
  }
  return packedSet;
}
function getPack(name) {
  const hit = packLoaded.get(name);
  if (hit) { packLoaded.delete(name); packLoaded.set(name, hit); return hit; }
  const p = (async () => {
    const u = new URL('assets/maps/' + name + '.pack', SCOPE).href;
    const cache = await openCache(ASSETS);
    let res = await cached(cache, u, { ignoreVary: true });
    if (!res) {
      res = await fetch(u + '?v=' + ASSETS);
      if (!res.ok) throw new Error('pack ' + res.status);
      store(cache, u, res.clone());
    }
    const buf = await res.arrayBuffer();
    const hl = new DataView(buf).getUint32(0, true);
    const idx = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))).f;
    return { buf, idx, base: 4 + hl };
  })();
  packLoaded.set(name, p);
  p.catch(() => packLoaded.delete(name));
  while (packLoaded.size > 2) packLoaded.delete(packLoaded.keys().next().value);   // 只留最近 2 包，省手機記憶體
  return p;
}
async function packResponse(name, file) {
  const pk = await getPack(name);
  const ent = pk.idx[file];
  if (!ent) return new Response('not found', { status: 404 });
  const [off, len, , z, mime] = ent;
  let body = new Uint8Array(pk.buf, pk.base + off, len);
  if (z) body = new Uint8Array(await new Response(new Blob([body]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const ext = file.slice(file.lastIndexOf('.') + 1);
  return new Response(body, { status: 200, headers: { 'Content-Type': mime || MIME[ext] || 'application/octet-stream', 'Cache-Control': 'max-age=31536000' } });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  // la música va por <audio>, que pide trozos (Range): esa la sirve la red tal cual
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(staleWhileRevalidate(req, FONTS));
    return;
  }
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;

  // solo la portada es el juego; otras páginas (legal.html) van a la red como cualquier web
  if (req.mode === 'navigate' && (url.pathname === SCOPE.pathname || url.pathname === SCOPE.pathname + 'index.html')) {
    // Normalize tracking parameters and allow native navigation if the network fails.
    e.respondWith((async () => {
      const cache = await openCache(SHELL);
      try {
        const res = await fetch(req, { cache: 'no-store' });
        if (res.ok) store(cache, INDEX, res.clone());
        return res;
      } catch (err) {
        const hit = await cached(cache, INDEX, { ignoreVary: true });
        if (hit) return hit;
        return new Response('Game connection unavailable. Please reload when online.', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
      }
    })());
    return;
  }
  if (url.pathname === SCOPE.pathname + 'assets/manifest.json') {
    e.respondWith(networkFirst(req, ASSETS));
    return;
  }
  // 地圖/怪物的資料表：永遠先走網路；以不含 ?query 的網址存檔，避免 ?v=Date.now() 每次都多存一份
  if (url.pathname === SCOPE.pathname + 'assets/field-data.json' || url.pathname === SCOPE.pathname + 'assets/mobdefs-extra.json' || url.pathname === SCOPE.pathname + 'assets/maps-packed.json') {
    e.respondWith((async () => {
      const key = new Request(url.origin + url.pathname);
      const cache = await openCache(ASSETS);
      try {
        const res = await fetch(req, { cache: 'no-store' });
        if (res.ok && res.status === 200) store(cache, key, res.clone());
        return res;
      } catch (err) {
        const hit = await cached(cache, key, { ignoreVary: true });
        if (hit) return hit;
        throw err;
      }
    })());
    return;
  }
  if (url.pathname.startsWith(SCOPE.pathname + 'assets/maps/')) {
    const m = url.pathname.slice((SCOPE.pathname + 'assets/maps/').length).match(/^([^/]+)\/(.+)$/);
    if (m) {
      e.respondWith((async () => {
        const names = await packedNames();
        if (names.has(m[1])) {
          try { return await packResponse(m[1], m[2]); } catch { /* 包壞了就走一般路徑 */ }
        }
        return cacheFirst(req, ASSETS, ASSETS);
      })());
      return;
    }
  }
  if (url.pathname.startsWith(SCOPE.pathname + 'assets/')) {
    e.respondWith(cacheFirst(req, ASSETS, ASSETS));
    return;
  }
  if (url.pathname.startsWith(SCOPE.pathname + 'build/')) {
    e.respondWith(networkFirst(req, SHELL));
    return;
  }
  if (url.pathname === SCOPE.pathname + 'online-lobby.js') { e.respondWith(networkFirst(req, SHELL)); return; }
  // Unmanaged requests use the browser network directly.
  return;
});
