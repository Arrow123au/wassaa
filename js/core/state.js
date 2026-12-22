// Global mutable game state (core). Import G anywhere; avoid storing DOM nodes here.
export const G = {
  profile: null,      // see SPEC §3.4
  raid: null,         // active Raid or null
  screen: 'boot',     // 'title' | 'hub' | 'raid' | 'result'
  params: {},         // URL query params
  dev: false,
  lastResult: null,   // summary of the last raid (result screen)
  cloud: { status: 'off', at: 0 }, // 'off' | 'connecting' | 'ok' | 'error'
  kept: true,         // the last save went into the storage of this device (false: blocked or full)
};
/** Where the save goes: the state of the cloud, or 'none' when it cannot be reached and this device keeps nothing either. */
export const saveState = () => (!G.kept && (G.cloud.status === 'off' || G.cloud.status === 'error') ? 'none' : G.cloud.status);
