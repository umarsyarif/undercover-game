// Every sound is drawn here rather than downloaded: nothing to load, nothing
// to license, and it fits the simple shapes on screen.

interface Tone {
  at?: number;
  /** Hz, sliding to `to` when given. */
  from: number;
  to?: number;
  length: number;
  volume?: number;
  shape?: OscillatorType;
}

interface Hiss {
  at?: number;
  /** Centre of the band, in Hz. */
  from: number;
  to?: number;
  length: number;
  volume?: number;
}

const envelope = (ctx: BaseAudioContext, out: AudioNode, at: number, length: number, volume: number) => {
  const gain = ctx.createGain();
  // Starting or stopping at full volume would click.
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.012, length / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(out);
  return gain;
};

const tone = (
  ctx: BaseAudioContext,
  out: AudioNode,
  { at = 0, from, to = from, length, volume = 0.3, shape = 'triangle' }: Tone
) => {
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = shape;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  osc.connect(envelope(ctx, out, start, length, volume));
  osc.start(start);
  osc.stop(start + length);
};

const hiss = (
  ctx: BaseAudioContext,
  out: AudioNode,
  { at = 0, from, to = from, length, volume = 0.3 }: Hiss
) => {
  const start = ctx.currentTime + at;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 1.2;
  band.frequency.setValueAtTime(from, start);
  band.frequency.exponentialRampToValueAtTime(to, start + length);
  // The band lets through only a little of the noise.
  source.connect(band).connect(envelope(ctx, out, start, length, volume * 2.2));
  source.start(start);
};

type Draw = (ctx: BaseAudioContext, out: AudioNode) => void;

export const SOUNDS = {
  /** Cards landing on the table. */
  deal: (ctx, out) => {
    for (let i = 0; i < 5; i++) hiss(ctx, out, { at: i * 0.055, from: 2600 + i * 200, length: 0.05, volume: 0.5 });
  },
  /** A card turning over. */
  flip: (ctx, out) => {
    hiss(ctx, out, { from: 900, to: 4200, length: 0.14, volume: 0.5 });
    tone(ctx, out, { at: 0.12, from: 520, to: 780, length: 0.09, volume: 0.25 });
  },
  /** The secret word showing. Has to stay the same for every role. */
  peek: (ctx, out) => tone(ctx, out, { from: 420, to: 840, length: 0.12, volume: 0.35, shape: 'sine' }),
  /** The next player's mascot waving hello. */
  pass: (ctx, out) => {
    tone(ctx, out, { from: 587, length: 0.14, volume: 0.35 });
    tone(ctx, out, { at: 0.12, from: 880, length: 0.24, volume: 0.35 });
  },
  /** Pointing at a suspect. */
  pick: (ctx, out) => tone(ctx, out, { from: 330, to: 560, length: 0.11, volume: 0.45 }),
  /** While everyone waits for the role. */
  drumroll: (ctx, out) => {
    for (let i = 0; i < 20; i++) {
      hiss(ctx, out, { at: i * 0.045, from: 240, length: 0.07, volume: 0.35 + i * 0.03 });
      tone(ctx, out, { at: i * 0.045, from: 130, to: 90, length: 0.06, volume: 0.1 + i * 0.01 });
    }
  },
  /** An Undercover or Mr. White was voted out. */
  caught: (ctx, out) => {
    tone(ctx, out, { from: 170, to: 55, length: 0.22, volume: 0.6 });
    tone(ctx, out, { at: 0.16, from: 523, length: 0.16 });
    tone(ctx, out, { at: 0.28, from: 659, length: 0.16 });
    tone(ctx, out, { at: 0.4, from: 784, length: 0.35 });
  },
  /** A Civilian was voted out. */
  innocent: (ctx, out) => {
    tone(ctx, out, { from: 170, to: 55, length: 0.22, volume: 0.6 });
    tone(ctx, out, { at: 0.18, from: 392, to: 370, length: 0.24 });
    tone(ctx, out, { at: 0.42, from: 311, to: 233, length: 0.5 });
  },
  /** Mr. White guessed wrong. */
  wrong: (ctx, out) => {
    for (const at of [0, 0.2]) tone(ctx, out, { at, from: 175, to: 150, length: at ? 0.36 : 0.15, volume: 0.35, shape: 'square' });
  },
  /** Somebody won, whoever it was. */
  win: (ctx, out) => {
    [523, 659, 784].forEach((from, i) => tone(ctx, out, { at: i * 0.12, from, length: 0.16 }));
    for (const from of [523, 659, 784, 1047]) tone(ctx, out, { at: 0.38, from, length: 0.9, volume: 0.2 });
    for (let i = 0; i < 6; i++) hiss(ctx, out, { at: 0.38 + i * 0.09, from: 5200 + i * 300, length: 0.07, volume: 0.15 });
  },
} satisfies Record<string, Draw>;

export type SoundName = keyof typeof SOUNDS;
