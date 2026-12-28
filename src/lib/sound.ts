import { useSyncExternalStore } from 'react';
import { SOUNDS, type SoundName } from './sounds';

const STORAGE_KEY = 'undercover.soundOff';
/** Loud enough for a party. The loudest sound stays just below distorting. */
const VOLUME = 1.25;
/** A sound later than this no longer belongs to what is on screen. */
const TOO_LATE_MS = 300;

const readIsOff = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

let isOff = readIsOff();
const listeners = new Set<() => void>();

export const setSoundOn = (isOn: boolean): void => {
  isOff = !isOn;
  try {
    localStorage.setItem(STORAGE_KEY, String(isOff));
  } catch {
    // Still applies until the app is closed.
  }
  listeners.forEach(notify => notify());
};

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

export const useIsSoundOn = (): boolean => useSyncExternalStore(subscribe, () => !isOff);

let context: AudioContext | undefined;

const getContext = () => {
  if (!context && typeof AudioContext !== 'undefined') {
    // Plays along with the party's music instead of stopping it, and keeps
    // quiet when an iPhone is on silent.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'ambient';
    context = new AudioContext();
  }
  return context;
};

/**
 * Plays a sound, and returns a way to cut it short. Never throws: a game
 * without sound is still a game.
 */
export const playSound = (name: SoundName): (() => void) => {
  let out: GainNode | undefined;
  let isStopped = false;

  try {
    const ctx = isOff ? undefined : getContext();
    if (!ctx) return () => {};

    const start = () => {
      if (isStopped) return;
      out = ctx.createGain();
      out.gain.value = VOLUME;
      out.connect(ctx.destination);
      SOUNDS[name](ctx, out);
    };

    if (ctx.state === 'running') {
      start();
    } else {
      // Phones allow sound only after a tap, and pause it in the background.
      const asked = performance.now();
      ctx
        .resume()
        .then(() => performance.now() - asked < TOO_LATE_MS && start())
        .catch(() => {});
    }
  } catch (error) {
    console.warn('Could not play a sound', error);
  }

  return () => {
    isStopped = true;
    out?.disconnect();
  };
};
