/**
 * 十三番船の灯 — an original 24-bar harbour nocturne in D minor.
 * Cues are in quarter notes. Three strikes, a rest, then two answers (recording 02:17).
 * The ambient scheduler supplies the clock, including when rendering offline.
 */
const BEAT = 60 / 72;
const HARMONY = [
  // bass, two bowed notes. The third voice floats over a changing pedal note.
  [38, 53, 57], [34, 53, 57], [41, 52, 60], [36, 55, 62],
  [38, 53, 57], [34, 53, 60], [31, 50, 58], [33, 52, 55],
  [34, 53, 57], [36, 55, 62], [38, 53, 60], [41, 52, 57],
  [31, 50, 58], [38, 53, 57], [34, 53, 60], [33, 52, 61],
  [38, 53, 57], [41, 52, 60], [34, 53, 57], [36, 55, 62],
  [31, 50, 58], [34, 53, 57], [33, 52, 62], [33, 52, 57],
];
const THEME = [
  // [beat in bar, MIDI pitch] • the two receivers answer one another across the harbour
  [[0, 69], [.5, 74], [1, 76], [2.5, 72], [3, 69]],
  [[1, 65], [2.5, 62]],
  [[0, 60], [1.5, 65], [2, 69], [3.5, 67]],
  [[.5, 64], [2, 62]],
  [[0, 69], [.5, 74], [1, 76], [2.5, 77], [3, 76]],
  [[.5, 72], [1, 69], [3, 65]],
  [[0, 67], [1.5, 65], [2.5, 62]],
  [[0, 64], [3.5, 69]],
  [[0, 77], [1, 76], [1.5, 72], [3, 69]],
  [[.5, 67], [1.5, 72], [2, 74], [3, 76]],
  [[0, 77], [.5, 81], [1, 79], [2.5, 76], [3, 72]],
  [[.5, 69], [2, 65]],
  [[0, 62], [1, 67], [1.5, 70], [2, 74], [3.5, 72]],
  [[.5, 69], [2.5, 65], [3, 64]],
  [[0, 62], [1.5, 60], [3, 57]],
  [[1, 61], [3, 64]],
  [[0, 69], [.5, 74], [1, 76], [2.5, 72], [3, 69]],
  [[0, 65], [2, 64], [2.5, 69], [3.5, 72]],
  [[0, 77], [1.5, 76], [2, 72], [3, 69]],
  [[.5, 67], [2, 64]],
  [[0, 62], [.5, 67], [1, 69], [2.5, 70], [3, 67]],
  [[1, 65], [2, 60]],
  [[0, 62], [2.5, 64]],
  [[0, 57]],
];

const LENGTH = HARMONY.length * 4 * BEAT;
const notes = [];
HARMONY.forEach(([root, lo, hi], bar) => {
  const at = bar * 4;
  notes.push([at, root, .069, 0], [at + .12, lo, .034, 1], [at + .25, hi, .028, 1]);
  for (const [beat, pitch] of THEME[bar]) {
    const level = beat === 0 ? .103 : beat % 1 ? .067 : .083;
    notes.push([at + beat, pitch, level * (bar > 20 ? .76 : 1), 2]);
  }
  if (bar >= 8 && bar < 20) notes.push([at + 1.75, lo + 12, .035, 2], [at + 3.25, hi, .031, 2]);
});
notes.sort((a, b) => a[0] - b[0]);

export function createScore(ctx, out, start) {
  const mix = ctx.createGain();
  mix.gain.value = 1.5; // about -23 LUFS, level with the two recordings (music.js)
  mix.connect(out);
  const wet = ctx.createBiquadFilter();
  wet.type = 'lowpass';
  wet.frequency.value = 1600;
  wet.Q.value = .45;
  // Finite taps instead of a feedback loop. Even on a rapid redeploy the old graph drains.
  for (const [beats, volume] of [[.75, .16], [1.5, .075]]) {
    const d = ctx.createDelay(2), g = ctx.createGain();
    d.delayTime.value = beats * BEAT;
    g.gain.value = volume;
    wet.connect(d); d.connect(g); g.connect(mix);
  }
  const wave = (a) => ctx.createPeriodicWave(new Float32Array(a.length), Float32Array.from(a));
  const timbres = [
    wave([0, 1, .39, .18, .04, .03]), // hull
    wave([0, 1, .22, .16, .065, .045, .03, .018]), // bowed strings
    wave([0, 1, .28, .095, .028, .015]), // felt keys
  ];
  const playing = new Set();
  function note(t, midi, level, part) {
    const src = ctx.createOscillator(), env = ctx.createGain(), g = env.gain;
    src.setPeriodicWave(timbres[part]);
    src.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    const end = t + (part === 2 ? 3.2 : 4.55);
    g.setValueAtTime(0, t);
    if (part === 2) {
      // A little pitch tension at the attack, then a long, soft hammer decay.
      src.detune.setValueAtTime(6, t);
      src.detune.setTargetAtTime(0, t, .035);
      g.linearRampToValueAtTime(level, t + .013);
      g.exponentialRampToValueAtTime(level * .44, t + .21);
      g.exponentialRampToValueAtTime(.0001, end - .04);
    } else {
      if (part === 1) {
        src.detune.setValueAtTime(-4, t);
        src.detune.linearRampToValueAtTime(3, end);
      }
      g.linearRampToValueAtTime(level, t + (part === 1 ? 1.42 : .54));
      g.linearRampToValueAtTime(level * .69, t + 2.75);
    }
    g.linearRampToValueAtTime(0, end);
    src.connect(env);
    let channel = env;
    if (part && ctx.createStereoPanner) {
      channel = ctx.createStereoPanner();
      channel.pan.value = part === 1 ? (midi < 56 ? -.32 : .32) : (midi - 69) * .022;
      env.connect(channel);
    }
    channel.connect(mix);
    if (part === 2) channel.connect(wet);
    playing.add(src);
    src.onended = () => playing.delete(src);
    src.start(t); src.stop(end);
  }

  let origin = start + .14, index = 0;
  return {
    schedule(now, until, muted) {
      // Resuming a backgrounded tab must never play a backlog of notes.
      if (now >= origin + LENGTH) {
        origin += Math.floor((now - origin) / LENGTH) * LENGTH;
        index = 0;
      }
      while (origin + notes[index][0] * BEAT < until) {
        const [beat, pitch, level, part] = notes[index++];
        const t = origin + beat * BEAT;
        if (!muted && t >= now - .05) note(Math.max(t, now), pitch, level, part);
        if (index === notes.length) { origin += LENGTH; index = 0; }
      }
    },
    stop() {
      const t = ctx.currentTime;
      mix.gain.setValueAtTime(mix.gain.value, t);
      mix.gain.linearRampToValueAtTime(0, t + .18);
      for (const source of playing) source.stop(t + .2);
      playing.clear();
    },
  };
}
