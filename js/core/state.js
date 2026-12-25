// Global mutable game state (core). Import G anywhere; avoid storing DOM nodes here.
import { shortLived } from './platform.js';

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
/** Where the save goes: the state of the cloud, 'none' when it cannot be reached and this device keeps nothing either, 'brief' when there is only this device and it keeps it until the browser is quit. */
export const saveState = () => {
  const st = G.cloud.status;
  return !G.kept && (st === 'off' || st === 'error') ? 'none' : st === 'off' && shortLived() ? 'brief' : st;
};
