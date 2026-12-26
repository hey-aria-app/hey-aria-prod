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
