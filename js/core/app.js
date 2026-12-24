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
  /**
   * The next real raid of this player on a map, as the maker of a room has it: { seed, near }. It is the one his forecast speaks of, and nobody can have another
   * one by asking again. The others get both with the word to begin.
   */
  partySeed: (map) => ({ seed: 1 + Math.floor(Math.random() * (2 ** 31 - 2)), near: false }),
  /** Before 準備よし for a real raid: everything startRaid() would ask first is asked now. Resolves whether he may set out. */
  readyForRaid: async (map) => true,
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
  /** One step back, as Escape and the back gesture of a phone do it (screens.js). Returns whether there was one. */
  back: () => false,
  /** Open the settings panel (implemented by screens.js, wired by main). */
  openSettings: () => {},
  /** Apply profile.settings to audio/input/render (call after changing settings). */
  applySettings: () => {},
};
