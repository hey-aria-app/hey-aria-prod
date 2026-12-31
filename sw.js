(() => {
  const FOLDER = "hey-aria-uat", MARK = "uat/";
  const here = new URL(self.registration ? self.registration.scope : document.currentScript.src).pathname;
  self.ARIA_UAT = here.split("/")[1] === FOLDER ? MARK : "";
  if (!self.ARIA_UAT) return;
  const mine = (L) => L.filter((k) => k.startsWith(MARK)).map((k) => k.slice(MARK.length));
  if (self.document) for (const name of ["localStorage", "sessionStorage"]) {
    let real;
    try {
      real = self[name];
      if (!real) continue;
    } catch (e) {
      continue;
    }
    const keys = () => mine(Object.keys(real)), get = (k) => real.getItem(MARK + k);
    const does = { getItem: get, setItem: (k, v) => real.setItem(MARK + k, v), removeItem: (k) => real.removeItem(MARK + k), key: (i) => keys()[i] ?? null, clear: () => {
      for (const k of keys()) real.removeItem(MARK + k);
    } };
    const box = new Proxy({}, {
      get: (t, k) => typeof k !== "string" ? void 0 : k === "length" ? keys().length : does[k] || (get(k) ?? void 0),
      set: (t, k, v) => {
        does.setItem(k, v);
        return true;
      },
      deleteProperty: (t, k) => {
        does.removeItem(k);
        return true;
      },
      has: (t, k) => k in does || get(k) !== null,
      ownKeys: keys,
      getOwnPropertyDescriptor: (t, k) => {
        const v = typeof k === "string" ? get(k) : null;
        return v === null ? void 0 : { value: v, writable: true, enumerable: true, configurable: true };
      }
    });
    Object.defineProperty(self, name, { value: box, configurable: true });
  }
  if (self.document) self.addEventListener("storage", (e) => {
    if (e.key === null) return;
    if (e.key.startsWith(MARK)) Object.defineProperty(e, "key", { value: e.key.slice(MARK.length) });
    else e.stopImmediatePropagation();
  }, true);
  if (self.CacheStorage) {
    const C = CacheStorage.prototype, { open, has, keys, match } = C, del = C.delete;
    C.open = function(n) {
      return open.call(this, MARK + n);
    };
    C.has = function(n) {
      return has.call(this, MARK + n);
    };
    C.delete = function(n) {
      return del.call(this, MARK + n);
    };
    C.keys = async function() {
      return mine(await keys.call(this));
    };
    C.match = async function(r, o = {}) {
      for (const n of o.cacheName ? [o.cacheName] : await this.keys()) {
        const hit = await match.call(this, r, { ...o, cacheName: MARK + n });
        if (hit) return hit;
      }
    };
  }
  if (self.IDBFactory) {
    const D = IDBFactory.prototype, { open, deleteDatabase } = D;
    D.open = function(n, ...v) {
      return open.call(this, MARK + n, ...v);
    };
    D.deleteDatabase = function(n) {
      return deleteDatabase.call(this, MARK + n);
    };
  }
})();
const CACHE = "aria-lab-be774e83f232";
const FILES = ["./", "404.html", "add/add.js", "add/open.js", "add/read.js", "addpack.js", "apart.js", "aria/aria-blink.png", "aria/aria.png", "calendar.json", "fonts/SourceCodePro-Regular.woff2", "fonts/SourceSans3-Bold.woff2", "fonts/SourceSans3-It.woff2", "fonts/SourceSans3-Regular.woff2", "fonts/SourceSans3-Semibold.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/uat-192.png", "icons/uat-512.png", "index.html", "manifest.webmanifest", "model/model.js", "model/model.json", "own/guide.json", "own/open.json", "packs.js", "reader/reader.js", "reader/reader.json", "tools/console/LICENCES.txt", "tools/console/LICENSE-CodeMirror.txt", "tools/console/LICENSE-R.txt", "tools/console/LICENSE-webR.txt", "tools/console/icon.svg", "tools/console/index.html", "tools/console/site.json", "tools/console/tool.json", "tools/python/LICENCES.txt", "tools/python/icon.svg", "tools/python/index.html", "tools/python/site.json", "tools/python/start.py", "tools/python/tool.json", "uat.webmanifest"];
const PREFIX = "aria-lab-";
const OWN = /* @__PURE__ */ new Set(["", "share", "add", "addpack.js", "apart.js", "aria", "calendar.json", "fonts", "icons", "index.html", "manifest.webmanifest", "model", "own", "packs.js", "reader", "sw.js", "tools", "uat.webmanifest", "version.json", "voice"]);
async function precache() {
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map((f) => new Request(f, { cache: "no-cache" })));
}
self.addEventListener("install", (e) => {
  e.waitUntil(precache().then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
const whole = async () => {
  if (!await caches.has(CACHE)) return false;
  const have = new Set((await (await caches.open(CACHE)).keys()).map((r) => r.url));
  return FILES.every((f) => have.has(new URL(f, self.registration.scope).href));
};
self.addEventListener("message", (e) => {
  if (e.data && e.data.aria === "ensure") e.waitUntil(whole().then((ok) => ok || precache()));
});
async function tool(req, id) {
  const whole2 = new URL(`tools/${id}/site/saved`, self.registration.scope).href;
  for (const k of await caches.keys()) if (k.startsWith("aria-tool-" + id + "-")) {
    const c = await caches.open(k);
    if (!await c.match(whole2)) continue;
    const hit = await c.match(req.url, { ignoreSearch: true });
    if (!hit) break;
    if (req.method === "GET") return hit;
    const h = new Headers({ "Content-Length": String((await hit.blob()).size) }), t = hit.headers.get("Content-Type");
    if (t) h.set("Content-Type", t);
    return new Response(null, { status: 200, headers: h });
  }
  return fetch(req).catch(() => new Response("", { status: 404, statusText: "Not saved on this device" }));
}
async function pack(req, at) {
  const c = await caches.open("aria-packages"), hit = await c.match(at.href), file = at.hostname !== "pypi.org";
  if (file && hit) return hit;
  try {
    const r = await fetch(req);
    if (r.ok) c.put(at.href, r.clone()).catch(() => {
    });
    return r;
  } catch (e) {
    return hit || Response.error();
  }
}
async function shared(req) {
  let n = 0, say = "";
  try {
    const m = await (await caches.open(CACHE)).match(new URL("manifest.webmanifest", self.registration.scope).href);
    if (!m || !(await m.json()).share_target) return Response.redirect(new URL("index.html", self.registration.scope).href, 303);
    for (const f of (await req.formData()).getAll("file")) if (typeof f !== "string" && f.size) await (await caches.open("aria-shared")).put(new URL(`share/${Date.now()}-${n++}`, self.registration.scope).href, new Response(f, { headers: { "Content-Type": "application/octet-stream", "X-Name": encodeURIComponent(f.name) } }));
  } catch (e) {
    say = "full";
  }
  return Response.redirect(new URL(`index.html#shared=${say || n}`, self.registration.scope).href, 303);
}
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const at = new URL(req.url);
  if (req.url.startsWith(self.registration.scope) && !OWN.has(req.url.slice(self.registration.scope.length).split(/[/?#]/)[0])) return;
  if (req.method === "POST" && at.href === new URL("share", self.registration.scope).href) {
    e.respondWith(shared(req));
    return;
  }
  if (["repo.r-wasm.org", "webr.r-wasm.org"].includes(at.hostname) && !at.searchParams.has("aria")) {
    e.respondWith(new Response("", { status: 404, statusText: "Not used: R is part of the app" }));
    return;
  }
  if (req.method === "GET" && (/^files\.pythonhosted\.org$|^pypi\.org$/.test(at.hostname) || at.href.startsWith("https://cdn.jsdelivr.net/pyodide/"))) {
    e.respondWith(pack(req, at));
    return;
  }
  const big = req.url.startsWith(self.registration.scope) && /\/tools\/([\w-]+)\/site\//.exec(at.pathname);
  if (big && ["GET", "HEAD"].includes(req.method) && !at.searchParams.has("get")) {
    e.respondWith(tool(req, big[1]));
    return;
  }
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;
  if (["time", "get"].some((x) => new URL(req.url).searchParams.has(x))) return;
  if (/\/reader\/lib-/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.open("aria-reader").then((c) => c.match(req, { ignoreSearch: true })).then((hit) => hit || fetch(req)));
    return;
  }
  if (/\/(voice|model\/runner)\//.test(new URL(req.url).pathname)) return;
  const fresh = req.mode === "navigate" || /\/(packs\.js|calendar\.json|(own|packs\/[\w-]+)\/(open|guide|staff)\.json|version\.json|index\.html|model\/model\.js(on)?)$/.test(new URL(req.url).pathname);
  const shell = req.mode === "navigate" && !/\/tools\//.test(new URL(req.url).pathname);
  if (fresh) {
    const ask = req.mode === "navigate" ? fetch(req.url, { cache: "no-cache", credentials: "same-origin" }) : fetch(new Request(req, { cache: "no-cache" }));
    const net = ask.then(async (r) => {
      if (r.ok) (await caches.open(CACHE)).put(req, r.clone());
      else if (req.mode === "navigate" || /\/packs\.js$/.test(new URL(req.url).pathname)) return await caches.match(req, { ignoreSearch: true }) || r;
      return r;
    });
    const page = req.mode === "navigate" || /\/packs\.js$/.test(new URL(req.url).pathname) ? new Promise((ok) => setTimeout(async () => {
      const c = await caches.match(req, { ignoreSearch: true }) || shell && await caches.match("./index.html");
      if (c) ok(c);
    }, 400)) : null;
    if (page) e.waitUntil(net.catch(() => {
    }));
    e.respondWith((page ? Promise.race([net, page]) : net).catch(async () => await caches.match(req, { ignoreSearch: true }) || (shell ? caches.match("./index.html") : Response.error())));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then(async (r) => {
    if (r.ok) (await caches.open(CACHE)).put(req, r.clone());
    return r;
  })));
});
