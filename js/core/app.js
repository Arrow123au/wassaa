// App facade (core): UI modules call these; main.js fills in the implementations at boot.
// Import App instead of main.js to avoid circular imports.
export const App = {
  /** Deploy into a raid with the current loadout. */
  startRaid: () => {},
  /** End the current raid early (dev / give-up). */
  abandonRaid: () => {},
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
  /** Resume a paused raid. */
  resume: () => {},
  /** Reset the save (after confirm). */
  resetSave: () => {},
  /** Open the settings panel (implemented by screens.js, wired by main). */
  openSettings: () => {},
  /** Apply profile.settings to audio/input/render (call after changing settings). */
  applySettings: () => {},
};
