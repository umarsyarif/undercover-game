import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import ErrorBoundary from '../components/ErrorBoundary';
import { GameLogic } from '../services/gameLogic';

// Plays the real App, closing and reopening it along the way.

const NAMES = ['Ana', 'Budi', 'Cici', 'Dodi', 'Eka'];
const HOUR = 60 * 60 * 1000;

beforeAll(() => {
  // Radix's slider measures itself; jsdom has no ResizeObserver.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  window.matchMedia = vi.fn().mockReturnValue({ matches: true });
  localStorage.clear();
  localStorage.setItem('undercover.words', JSON.stringify([{ civilian: 'Kopi', undercover: 'Teh', played: false }]));
  render(<App />);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const button = (name: string | RegExp) => screen.getByRole<HTMLButtonElement>('button', { name });
const click = (name: string | RegExp) => fireEvent.click(button(name));
const title = () => screen.getByRole('heading', { level: 1 }).textContent;
const pageText = () => document.body.textContent;

/** Nothing outside storage survives the phone closing the app. */
const reopen = () => {
  cleanup();
  GameLogic.resetRandomStart();
  render(<App />);
};

/** Whatever is on screen must still be there after reopening. */
const expectSameAfterReopening = () => {
  const before = pageText();
  reopen();
  expect(pageText()).toBe(before);
};

/** Five players, one of each infiltrator. Returns who holds what. */
const deal = (onStep = () => {}) => {
  click('Tambah pemain');
  click('Tambah pemain');
  click('Kurangi Undercover');
  click('Tambah Mr. White');
  click('Mulai');

  const cards: Record<string, string> = {};
  for (const [i, name] of NAMES.entries()) {
    if (i > 0) {
      onStep();
      click('Saya siap');
    }
    onStep();
    fireEvent.click(screen.getAllByRole('button', { name: /^Kartu \d+$/ })[0]);
    onStep();
    fireEvent.change(screen.getByLabelText('Siapa namamu?'), { target: { value: name } });
    click('Lihat kata');
    onStep();
    click('Ketuk untuk melihat saja');
    cards[name] = screen.queryByText('Kopi') ? 'civilian' : 'mrwhite';
    click('Sudah, sembunyikan');
  }
  return cards;
};

const voteOut = async (name: string) => {
  click('Lanjut ke voting');
  click(name);
  click(`Keluarkan ${name}`);
  fireEvent.click(await screen.findByText('Ya, keluarkan'));
};

describe('reopening the app', () => {
  it('goes back to every step of a game', async () => {
    const cards = deal(expectSameAfterReopening);
    expect(Object.values(cards).filter(card => card === 'mrwhite')).toHaveLength(1);
    expectSameAfterReopening();

    click('Mulai deskripsi');
    expectSameAfterReopening();
    await voteOut(NAMES.find(name => cards[name] === 'civilian')!);
    expectSameAfterReopening();
    click('Lanjut ke ronde 2');
    expectSameAfterReopening();

    await voteOut(NAMES.find(name => cards[name] === 'mrwhite')!);
    expectSameAfterReopening();
    click('Kesempatan terakhir');
    fireEvent.change(screen.getByLabelText('Apa kata Civilian?'), { target: { value: 'Susu' } });
    reopen();
    expect(screen.getByLabelText<HTMLInputElement>('Apa kata Civilian?').value).toBe('Susu');
    click('Tebak');
    expect(pageText()).toContain('Tebakan salah!');
    expectSameAfterReopening();
    click('Lanjut');
    expect(title()).toBe('Civilian menang!');
    expectSameAfterReopening();
  });

  it('keeps the word hidden until the card is held again', () => {
    click('Mulai');
    fireEvent.click(screen.getAllByRole('button', { name: /^Kartu \d+$/ })[0]);
    fireEvent.change(screen.getByLabelText('Siapa namamu?'), { target: { value: 'Ana' } });
    click('Lihat kata');
    click('Ketuk untuk melihat saja');
    expect(screen.getByText(/^(Kopi|Teh)$/)).toBeTruthy();

    reopen();
    expect(title()).toBe('Ana, ini kata rahasiamu');
    expect(screen.queryByText(/^(Kopi|Teh)$/)).toBeNull();
    expect(button('Sudah, sembunyikan').disabled).toBe(true);
  });

  it('still picks a new first speaker for the next round', async () => {
    const cards = deal();
    click('Mulai deskripsi');
    const starter = () => screen.getByText(/ mulai duluan$/).textContent!;
    const roundOne = starter();
    reopen();
    await voteOut(NAMES.find(name => cards[name] === 'civilian' && !roundOne.startsWith(name))!);
    reopen();
    click('Lanjut ke ronde 2');
    expect(starter()).not.toBe(roundOne);
  });

  it('keeps the player counts for the next game', async () => {
    deal();
    reopen();
    click('Keluar dari permainan');
    fireEvent.click(await screen.findByText('Keluar'));
    expect(pageText()).toContain('Jumlah pemain5');
  });

  it('starts at setup once the game has been left', async () => {
    deal();
    click('Keluar dari permainan');
    fireEvent.click(await screen.findByText('Keluar'));
    reopen();
    expect(title()).toBe('Undercover');
  });

  it('forgets a game left alone for 12 hours', () => {
    deal();
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now + 11 * HOUR);
    const save = localStorage.getItem('undercover.savedGame')!;
    reopen();
    expect(title()).toBe('Semua sudah dapat kata!');

    localStorage.setItem('undercover.savedGame', save);
    vi.spyOn(Date, 'now').mockReturnValue(now + 13 * HOUR);
    reopen();
    expect(title()).toBe('Undercover');
  });

  it.each(['not json', 'null', '{}', '{"format":0}', '{"format":1,"savedAt":9e15,"gameState":{"phase":"voting"}}'])(
    'ignores a save it cannot use: %s',
    save => {
      cleanup();
      localStorage.setItem('undercover.savedGame', save);
      render(<App />);
      expect(title()).toBe('Undercover');
    }
  );
});

describe('when saving or resuming fails', () => {
  it('plays on when storage is full', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const setItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === 'undercover.savedGame') throw new DOMException('full', 'QuotaExceededError');
      setItem.call(this, key, value);
    });
    deal();
    expect(title()).toBe('Semua sudah dapat kata!');
  });

  it('can start over when the saved game itself is broken', () => {
    deal();
    const save = JSON.parse(localStorage.getItem('undercover.savedGame')!);
    save.gameState.players = [null, null, null];
    localStorage.setItem('undercover.savedGame', JSON.stringify(save));
    cleanup();
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<ErrorBoundary><App /></ErrorBoundary>);
    expect(title()).toBe('Ada yang rusak');
    click('Coba lagi');
    expect(title()).toBe('Ada yang rusak');

    click('Mulai dari awal'); // jsdom cannot reload, so reopen by hand
    cleanup();
    render(<ErrorBoundary><App /></ErrorBoundary>);
    expect(title()).toBe('Undercover');
  });
});
