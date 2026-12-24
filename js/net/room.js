// The line to other people's pages: the artifact capability `room` (runtime contract 0.2.111). The room is everybody who has the
// page open right now. Only presence is used: one small object per page, sent whole, which everybody who can connect may set;
// events would need a right that invited friends do not have. NOTHING that comes in is trusted: whoever reads it checks every value.
// Outside claude.ai, signed out, or where the page was not shared with this person there is no line, and openLobby() gives null.

/** Could there be a line at all? */
export const lineThere = () => { try { return typeof window.claude?.use === 'function'; } catch (e) { return false; } };

let asked = null;
/** The room of everybody. The platform may take more than a minute before it says no; a null is not remembered here. */
export function openLobby(ms = 75000) {
  if (!lineThere()) return Promise.resolve(null);
  if (!asked) {
    try { asked = Promise.resolve(window.claude.use('room')).then((r) => r || null, () => null); } catch (e) { asked = Promise.resolve(null); }
    asked.then((r) => { if (!r) asked = null; });
  }
  let t = 0;
  return Promise.race([asked, new Promise((r) => { t = setTimeout(r, ms, null); })]).finally(() => clearTimeout(t));
}

/** A room of its own for the pages that join `name`. Where named rooms are refused the lobby has to do: { room, named }. */
export async function joinNamed(lobby, name) {
  try { return { room: await lobby.join(name), named: true }; } catch (e) { return { room: lobby, named: false }; }
}

/** Why the line is dead, from the one error that a listener ever hears: 'barred' where the platform has never let this person in, and a reload would not help. */
export const deadBy = (e) => (e && e.code === 'not_granted' ? 'barred' : 'dead');

/** The label the platform gave this page, '' until it has answered. */
export const myPeer = (room) => (room.peers().find((p) => p.sameTab) || {}).peer || '';
