// App facade (core): UI modules call these; main.js fills in the implementations at boot.
// Import App instead of main.js to avoid circular imports.
export const App = {
  /** Deploy into a raid with the current loadout. */
  startRaid: () => {},
  /**
   * Begin the raid that everybody in a room has agreed on (js/net/lobby.js). go: { room, seats: [peer …] by seat, me: my seat, names: [… by seat],
   * raid: number of the raid in this room 0 … 63, map, seed, trial }. Returns whether it has begun. over(info) is called once, when the room is free
   * again: { how: 'out' | 'time' | 'quit' | 'dead', exit: name or '', t: s, line: { rtt: ms or 0, rate: messages a second, gaps }, alone }.
   */
  startParty: (go, over) => false,
  /** The world that would be built for g ({ map, seed, party, trial }), as a number to compare with the others' (worldHash of js/raid/party.js). */
  partyHash: (g) => 0,
  /** Persist the profile (debounced cloud). */
  save: () => {},
  /** Switch screens: 'title' | 'hub' | 'raid' | 'result'. arg = hub tab etc. */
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
