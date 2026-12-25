// claude.ai artifact capability wrappers (core). Everything is optional and degrades to null.
// See the artifact runtime: window.claude.use(name) resolves a capability namespace or null.

const cache = new Map();

/** Resolve a capability namespace (memoized). Never throws; resolves null when unavailable. */
export function useCap(name, timeoutMs = 15000) {
  if (cache.has(name)) return cache.get(name);
  const p = new Promise((resolve) => {
    let done = false;
    const finish = (v) => { if (!done) { done = true; resolve(v || null); } };
    const t = setTimeout(() => finish(null), timeoutMs);
    try {
      const c = typeof window !== 'undefined' ? window.claude : null;
      if (!c || typeof c.use !== 'function') { clearTimeout(t); finish(null); return; }
      Promise.resolve(c.use(name)).then((v) => { clearTimeout(t); finish(v); }, () => { clearTimeout(t); finish(null); });
    } catch (e) { clearTimeout(t); finish(null); }
  });
  cache.set(name, p);
  return p;
}

let around = null, brief = null;
/** Does a page of another origin (claude.ai) lie around this one? */
export function framed() {
  if (around === null) {
    try { around = typeof window !== 'undefined' && window.parent !== window && typeof window.parent.location.href !== 'string'; } catch (e) { around = true; }
  }
  return around;
}
/** Is what this page keeps on the device gone when the browser is quit? WebKit (Safari, every browser of an iPhone or iPad) does so with a page inside another's. */
export const shortLived = () => (brief ??= framed() && typeof window.GestureEvent === 'function');

/** Hot-reload snapshot support (republish keeps the profile). */
export const Hot = {
  get api() { try { return (typeof window !== 'undefined' && window.claude && window.claude.hot) || null; } catch (e) { return null; } },
  /** Register a function returning plain JSON state. */
  snapshot(fn) { const h = this.api; try { if (h && h.snapshot) h.snapshot(fn); } catch (e) { /* ignore */ } },
  /** Boot with previous hot data if the runtime offers it. */
  boot(start) {
    const h = this.api;
    try {
      if (h && h.ready) { h.ready(start); return; }
      start((h && h.data) || {});
    } catch (e) { start({}); }
  },
};

/** Ask Claude for text (optional `sample` capability). Returns string or null. */
export async function askClaude(prompt, opts = {}) {
  const sample = await useCap('sample', 8000);
  if (!sample) return null;
  try {
    const r = await sample(prompt, { modelTier: 'default', ...opts });
    return r && r.text ? r.text : null;
  } catch (e) { return null; }
}

/** Speak text with the optional `tts` capability. */
export async function speak(text, opts = {}) {
  const t = await useCap('tts', 8000);
  if (!t) return false;
  try { await t.speak(text, opts); return true; } catch (e) { return false; }
}
