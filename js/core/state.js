// Global mutable game state (core). Import G anywhere; avoid storing DOM nodes here.
export const G = {
  profile: null,      // see SPEC §3.4
  raid: null,         // active Raid or null
  screen: 'boot',     // 'title' | 'hub' | 'raid' | 'result'
  params: {},         // URL query params
  dev: false,
  lastResult: null,   // summary of the last raid (result screen)
  cloud: { status: 'off', at: 0 }, // 'off' | 'connecting' | 'ok' | 'error'
};
