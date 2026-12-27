import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { RoleRevealScreen } from '../components/RoleRevealScreen';
import { SecretWordScreen } from '../components/SecretWordScreen';
import { SoundToggle } from '../components/SoundToggle';
import type { PlayerRole } from '../types/gameTypes';

const noop = () => {};
const ROLES: PlayerRole[] = ['civilian', 'undercover', 'mrwhite'];

/** Notes what is drawn, and lets a test decide when the phone allows sound. */
let started: string[];
let allowSound: () => void;
let state: string;

class FakeAudioContext {
  destination = {};
  currentTime = 0;
  sampleRate = 100;
  get state() {
    return state;
  }
  resume = () => new Promise<void>(resolve => (allowSound = resolve));
  private node = (kind: string) => {
    const param = () => ({ value: 0, setValueAtTime: noop, exponentialRampToValueAtTime: noop });
    const node = {
      gain: param(),
      frequency: param(),
      Q: param(),
      connect: (to: unknown) => to,
      disconnect: () => started.push('stopped'),
      start: () => started.push(kind),
      stop: noop,
    };
    return node;
  };
  createGain = () => this.node('gain');
  createOscillator = () => this.node('tone');
  createBiquadFilter = () => this.node('filter');
  createBufferSource = () => this.node('hiss');
  createBuffer = () => ({ getChannelData: () => [] });
}

const player = (role: PlayerRole) => ({
  id: 1, name: 'Ana', role, word: role === 'mrwhite' ? '' : 'Kopi', hasRevealed: false, cardIndex: 0, isEliminated: false,
});

beforeEach(() => {
  started = [];
  state = 'running';
  localStorage.clear();
  vi.stubGlobal('AudioContext', FakeAudioContext);
  vi.spyOn(window, 'scrollTo').mockImplementation(noop);
  window.matchMedia = vi.fn().mockReturnValue({ matches: false });
});

describe('what the table can hear', () => {
  it('is the same for every role while they look at their word', () => {
    const heard = ROLES.map(role => {
      started = [];
      const { unmount } = render(<SecretWordScreen player={player(role)} onDone={noop} onHelp={noop} onLeave={noop} />);
      fireEvent.click(screen.getByText('Ketuk untuk melihat saja'));
      unmount();
      return started.join();
    });
    expect(heard[0]).not.toBe('');
    expect(new Set(heard).size).toBe(1);
  });

  it('is the same drumroll for every role, cut short by a tap', () => {
    const heard = ROLES.map(role => {
      started = [];
      const { unmount } = render(
        <RoleRevealScreen player={player(role)} round={1} isGameOver={false} onContinue={noop} onHelp={noop} />
      );
      const drums = started.join();
      expect(drums).not.toContain('stopped');
      fireEvent.click(screen.getByText(/^Ana adalah/));
      expect(started).toContain('stopped');
      unmount();
      return drums;
    });
    expect(heard[0]).not.toBe('');
    expect(new Set(heard).size).toBe(1);
  });
});

describe('playing sounds', () => {
  // Fresh each time, because the module remembers its context and setting.
  const load = async () => {
    vi.resetModules();
    return import('../lib/sound');
  };

  it('skips a sound the phone allows only much later', async () => {
    state = 'suspended';
    const { playSound } = await load();
    const now = vi.spyOn(performance, 'now').mockReturnValue(0);
    playSound('win');
    now.mockReturnValue(5000);
    allowSound();
    await Promise.resolve();
    await Promise.resolve();
    expect(started).toEqual([]);

    playSound('win');
    now.mockReturnValue(5050);
    allowSound();
    await vi.waitFor(() => expect(started).not.toEqual([]));
    now.mockRestore();
  });

  it('stays off after reopening the app', async () => {
    const { playSound, setSoundOn } = await load();
    setSoundOn(false);
    playSound('win');
    expect(started).toEqual([]);

    const reopened = await load();
    reopened.playSound('win');
    expect(started).toEqual([]);
    reopened.setSoundOn(true);
    reopened.playSound('win');
    expect(started).not.toEqual([]);
  });

  it('is silent, not broken, where sound is not supported', async () => {
    vi.stubGlobal('AudioContext', undefined);
    const { playSound } = await load();
    expect(() => playSound('win')()).not.toThrow();
  });
});

describe('the sound button', () => {
  it('shows its state everywhere it appears', () => {
    render(<><SoundToggle /><SoundToggle /></>);
    fireEvent.click(screen.getAllByRole('button', { name: 'Suara nyala' })[0]);
    expect(screen.getAllByRole('button', { name: 'Suara mati' })).toHaveLength(2);
    fireEvent.click(screen.getAllByRole('button', { name: 'Suara mati' })[1]);
    expect(screen.getAllByRole('button', { name: 'Suara nyala' })).toHaveLength(2);
  });
});
