// R in a course's lab. A course file comes from anybody, and R can reach the browser's own program (webr::eval_js and the like), where every course and note
// on this device is saved. So that way is closed before any of a lab's own code runs: R's last step of starting calls LAB_CLOSED (build/build_labs.py), and if
// that fails, the lab does not start. Until then it is open: R's own parts bring small pieces of program with them (drawing a chart). What the browser has
// saved is out of reach from the first moment. The R console is not touched: only a student's own code runs there. tests/hostile.py
(() => {
  const run = self.eval, no = () => { throw new Error("Not in a course's lab"); }, fix = (o, k, v) => Object.defineProperty(o, k, {value: v, writable: false, configurable: false}); let open = true;
  fix(self, "eval", (t) => open ? run(t) : no());
  fix(self, "LAB_CLOSED", () => { const w = self.Module.webr, js = w.evalJs; w.evalJs = (t) => js(t, false); open = false; return true; });      // false: never handed on to the page around R, which would run it there
  const drop = (o, k) => { for (let x = o; x; x = Object.getPrototypeOf(x)) if (Object.hasOwn(x, k)) delete x[k]; if (o[k] !== undefined) fix(o, k, undefined); };
  for (const k of ["caches", "indexedDB", "SharedWorker", "BroadcastChannel"]) drop(self, k);
  drop(navigator, "storage");
  self.Worker = class { constructor() { no(); } };      // webR puts one of its own over this name: it must be there
})();
if (location.protocol !== "blob:") importScripts("../webr/webr-worker.js");      // else the page (rlab.js, engine) brings it in after this file
