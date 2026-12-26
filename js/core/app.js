// App facade (core): UI modules call these; main.js fills in the implementations at boot.
// Import App instead of main.js to avoid circular imports.
export const App = {
  /** Deploy into a raid with the current loadout. */
  startRaid: () => {},
  /**
   * Begin the raid that everybody in a room has agreed on (js/net/lobby.js). go: { room, seats: [peer …] by seat, me: my seat, names: [… by seat],
   * raid: number of the raid in this room 0 … 63, map, seed, near, trial }. Returns whether it has begun. Only `trial: false` is for real (本番): he sets out as with
   * startRaid(), his save and his kit at stake. over(info) is called once, when the room is free again. After a trial in the hub: { how: 'out' | 'time' | 'quit' | 'dead',
   * exit: name or '', t: s, line: { rtt: ms or 0, rate: messages a second, gaps }, alone }. For real: { how: 'raid', back }, as soon as he has left the page of his result
   * and the line has said its last words (at most 3 s after the end); back: he has pressed 「部屋へ戻る」.
   */
  startParty: (go, over) => false,
  /**
   * The next real raid of this player on a map, as the maker of a room has it: { seed: 1 … 2^32 − 1, near }. It is the one his forecast speaks of, and nobody can have
   * another one by asking again. The others get both with the word to begin. Throws where he cannot go.
   */
  partySeed: (map) => ({ seed: 1, near: false }),
  /** Before 準備よし for a real raid: everything startRaid() would ask first is asked now. Resolves whether he may set out. Begins nothing. */
  readyForRaid: async (map, lead) => false,
  /** The world that would be built for g ({ map, seed, near, party, trial }), as a number to compare with the others' (worldHash of js/raid/party.js). null: not now. */
  partyHash: (g) => 0,
  /** Persist the profile (debounced cloud). */
  save: () => {},
  /** Switch screens: 'title' | 'hub' | 'raid' | 'result'. arg = hub tab, or { tab, … } (screens.js); room: from the page of the result back into the room */
  show: (name, arg) => {},
  /** Toast message: kind 'info' | 'good' | 'warn' | 'bad'. */
  toast: (msg, kind) => {},
  /** In-page confirm dialog. Resolves true/false. */
  confirm: async (msg, okLabel) => false,
  /** UI sound (ui_click, ui_buy, ui_sell, ui_error, ui_task, levelup, zip...). */
  sfx: (name) => {},
  haptic: (pattern) => {},
  /** Reset the save (after confirm). */
  resetSave: () => {},
  /** Put this progress (out of a 引き継ぎコード, js/core/copy.js) in the place of the one here. Returns whether that was possible; when not, it has been said why. */
  restoreSave: (p) => false,
  /** One step back, as Escape and the back gesture of a phone do it (screens.js). Returns whether there was one. */
  back: () => false,
  /** Open the settings panel (implemented by screens.js, wired by main). */
  openSettings: () => {},
  /** Apply profile.settings to audio/input/render (call after changing settings). */
  applySettings: () => {},
};
