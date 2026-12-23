/**
 * Music for the safehouse and the debrief. A raid has none: there the player listens for footsteps.
 * One tune is synthesised note by note (score.js), the others are recordings. All of them run on the audio engine's
 * clock and music bus, so the volume slider, the iPhone silent switch and a hidden tab treat them alike.
 * A player is { schedule(now, until, muted), stop() }.
 */
import { createScore } from './score.js';

/** gain levels them all to about -23 LUFS. The recordings fade in and out: `join` seconds of each pass overlap the next, as many as the fades need. */
export const TUNES = {
  lantern: { name: '十三番船の灯' },
  lowtide: { name: '引き潮', file: 'assets/bgm_hub.mp3', gain: 0.52, join: 3.6 },
  capehorn: { name: '岬の灯', file: 'assets/bgm_cape.mp3', gain: 0.83, join: 6.4 },
  debrief: { name: '', file: 'assets/bgm_result.mp3', gain: 0.6, join: 2.2 },
};
/** Tunes offered in 設定. The first is the default and the fallback when a recording cannot be loaded. */
export const HUB_TUNES = ['lantern', 'lowtide', 'capehorn'];

const tapes = Object.create(null); // compressed files, kept for the session: decoding again costs less than the memory

/** Fetch a recording without decoding it. @returns {Promise<ArrayBuffer>} */
export function loadTape(id) {
  if (!tapes[id]) {
    let url = TUNES[id].file;
    try { url = new URL('../../' + url, import.meta.url).href; } catch (e) { /* not a hierarchical URL: relative to the page */ }
    const tape = tapes[id] = fetch(url).then((r) => {
      if (!r.ok) throw new Error(TUNES[id].file + ' ' + r.status);
      return r.arrayBuffer();
    });
    tape.catch(() => { delete tapes[id]; }); // offline now, maybe not next time
  }
  return tapes[id];
}

/** Decode a recording for `ctx`. The caller drops the result when the music stops (a minute of sound is 20 MB). */
export async function openTape(ctx, id) {
  const bytes = (await loadTape(id)).slice(0); // decoding detaches its input
  return new Promise((done, fail) => {
    const p = ctx.decodeAudioData(bytes, done, fail); // Safari 14 and older only know the callbacks
    if (p && p.then) p.then(done, fail);
  });
}

function createTrack(ctx, out, buffer, start, { gain, join }, fadeIn) {
  const mix = ctx.createGain(), playing = new Set();
  mix.gain.setValueAtTime(fadeIn > 0 ? 0 : gain, start);
  if (fadeIn > 0) mix.gain.linearRampToValueAtTime(gain, start + fadeIn);
  mix.connect(out);
  let next = start;
  return {
    schedule(now, until) {
      // Passes are queued well ahead: a late timer must not open a gap at the join.
      while (next < until + 4) {
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(mix);
        playing.add(src);
        src.onended = () => { playing.delete(src); src.disconnect(); };
        src.start(Math.max(next, now));
        next += Math.max(1, buffer.duration - join);
      }
    },
    stop() {
      const t = ctx.currentTime;
      mix.gain.cancelScheduledValues(t);
      mix.gain.setValueAtTime(mix.gain.value, t);
      mix.gain.linearRampToValueAtTime(0, t + 0.5);
      for (const src of playing) src.stop(t + 0.55);
      playing.clear();
    },
  };
}

/** @param {AudioBuffer|null} buffer from openTape(); null plays the synthesised tune */
export function createPlayer(ctx, out, id, buffer, start, fadeIn = 0) {
  return buffer ? createTrack(ctx, out, buffer, start, TUNES[id], fadeIn) : createScore(ctx, out, start);
}
