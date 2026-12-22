// Environment hardening for sandboxed userscript managers (ScriptCat / Tampermonkey).
//
// JSZip — used by docx-preview and the PPTX renderer — schedules its asynchronous ZIP
// pipeline through the global `setImmediate`. The bundled `setimmediate` shim prefers a
// `postMessage`/`MessageChannel` bridge, and some script managers replace or proxy those
// APIs so the queued callbacks never run. Parsing then waits forever (our 22s watchdog
// reports "解析超时").
//
// Installing a plain timer-based `setImmediate` before any bundled library initializes
// keeps ZIP parsing independent of the manager's message bridge.

function timerSetImmediate(callback, ...args) {
  if (typeof callback !== 'function') return 0;
  return setTimeout(() => callback(...args), 0);
}

function timerClearImmediate(handle) {
  if (handle) clearTimeout(handle);
}

export const usingTimerScheduler = (() => {
  const target = typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null;
  if (!target) return false;
  try {
    Object.defineProperty(target, 'setImmediate', {
      configurable: true,
      writable: true,
      value: timerSetImmediate
    });
    Object.defineProperty(target, 'clearImmediate', {
      configurable: true,
      writable: true,
      value: timerClearImmediate
    });
    return target.setImmediate === timerSetImmediate;
  } catch {
    try {
      target.setImmediate = timerSetImmediate;
      target.clearImmediate = timerClearImmediate;
      return target.setImmediate === timerSetImmediate;
    } catch {
      return false;
    }
  }
})();
