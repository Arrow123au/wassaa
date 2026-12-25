// A stand-in for claude.use('ui') → ui.share({ change }) → { set } for the tests: the platform's own share button, lent to the page. Nothing leaves the page.
// What it does follows what is known of the platform: `change` is called at once and at every change, with null or { action, access, label, open, … };
// set({ open: true }) opens the platform's sheet only out of the person's own click or key press; the action 'copy' opens nothing.

/** Runs in the page, after any other init script that makes window.claude (tests/fakeroom.mjs). See inShare. */
function lend(o) {
  const c = window.claude = window.claude || { use: async () => null }, others = c.use, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let change = null, press = false;                              // whether this is the person's own click or key press. Not by navigator.userActivation: every evaluate() of a test counts as one there
  for (const ev of ['click', 'keydown']) addEventListener(ev, (e) => { if (e.isTrusted) { press = true; setTimeout(() => { press = false; }); } }, true);
  const S = window.__share = {
    asked: 0, claimed: 0, sets: [], copies: 0, state: o.state === undefined ? { access: 'owner' } : o.state,
    /** The platform says something else: null, or what is new of its state. */
    say(s) { S.state = s && { ...S.state, ...s }; if (change) change(S.state && { action: 'share', label: '共有', open: false, ...S.state }); },
    /** The person has closed the sheet; s: what he has done in it. */
    close(s) { S.say({ open: false, ...s }); },
  };
  const ui = { async share({ change: f }) {
    S.claimed++;
    if (o.barred) throw Object.assign(new Error('not granted'), { code: 'not_granted' });
    change = f; S.say(S.state);
    return { set(v) {
      const own = press;
      S.sets.push({ open: v.open, own });
      if (o.decline === 'throw') throw new Error('declined');
      if (o.decline === 'reject' || (!own && !o.lax)) return Promise.reject(new Error('needs a click'));
      if (o.decline || !S.state) return undefined;                // it says nothing at all
      if (S.state.action === 'copy') { S.copies++; return undefined; }
      setTimeout(() => { if (S.state && !S.state.open) S.say({ open: true }); }, o.slow ?? 150);      // open already: nothing has changed, so there is nothing to tell
      return undefined;
    } };
  } };
  c.use = async (n) => {
    if (n !== 'ui') return others.call(c, n);
    S.asked++;
    if (o.never) return new Promise(() => {});
    if (o.late) await wait(o.late);
    return o.none ? null : ui;
  };
}

/**
 * The init script of a page on claude.ai with the platform's button. o:
 *   state    what it says first: { action, access, label, description, disabled, badge }, null for "not offered" (default: { access: 'owner' })
 *   none     there is no `ui` for this visitor   barred   it refuses the page the button   late   ms until it answers   never   it does not
 *   slow     ms until its sheet is open          decline  'throw' | 'reject' | 'quiet': how it refuses to open it       lax     it opens without a click, too
 * In the page: window.__share { asked, claimed, sets: [{ open, own: with the person's own click }], copies, say(state), close(state) }
 */
export const inShare = (o = {}) => `(${lend})(${JSON.stringify(o)});`;
