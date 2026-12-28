import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from '../App';

// Drives the real App with its default setup: 3 players, 1 Undercover.

const WORDS = /^(Kopi|Teh|Kucing|Anjing)$/;
const NAMES = ['Ana', 'Budi', 'Cici', 'Dodi', 'Eka'];

beforeAll(() => {
  // Radix's slider measures itself; jsdom has no ResizeObserver.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

/** Without motion nothing waits, which keeps these tests free of timers. */
const setReducedMotion = (matches: boolean) => {
  window.matchMedia = vi.fn().mockReturnValue({ matches });
};
beforeEach(() => setReducedMotion(true));

const seedWords = (...pairs: [string, string][]) =>
  localStorage.setItem(
    'undercover.words',
    JSON.stringify(pairs.map(([civilian, undercover]) => ({ civilian, undercover, played: false })))
  );

beforeEach(() => {
  localStorage.clear();
  seedWords(['Kopi', 'Teh']);
});

const button = (name: string | RegExp) => screen.getByRole<HTMLButtonElement>('button', { name });
const click = (name: string | RegExp) => fireEvent.click(button(name));
const title = () => screen.getByRole('heading', { level: 1 }).textContent;

const start = () => {
  render(<App />);
  click('Mulai');
};

const enterName = (name: string) => {
  fireEvent.click(screen.getAllByRole('button', { name: /^Kartu \d+$/ })[0]);
  fireEvent.change(screen.getByLabelText('Siapa namamu?'), { target: { value: name } });
  click('Lihat kata');
};

const reveal = () => {
  const card = button(/Tahan untuk melihat/);
  fireEvent.pointerDown(card);
  fireEvent.pointerUp(card);
};

const dealTo = (count: number) => {
  for (const [i, name] of NAMES.slice(0, count).entries()) {
    if (i > 0) click('Saya siap');
    enterName(name);
    reveal();
    click('Sudah, sembunyikan');
  }
};

const startVoting = () => {
  start();
  dealTo(3);
  click('Mulai deskripsi');
  click('Lanjut ke voting');
};

describe('secret word', () => {
  beforeEach(() => {
    start();
    enterName('Ana');
  });

  it('stays hidden until the card is held, and hides again on release', () => {
    expect(title()).toBe('Ana, ini kata rahasiamu');
    expect(screen.queryByText(WORDS)).toBeNull();

    const card = button(/Tahan untuk melihat/);
    fireEvent.pointerDown(card);
    expect(screen.getByText(WORDS)).toBeTruthy();

    fireEvent.pointerUp(card);
    expect(screen.queryByText(WORDS)).toBeNull();
  });

  it('cannot be finished before the word has been seen', () => {
    expect(button('Sudah, sembunyikan').disabled).toBe(true);
    reveal();
    expect(button('Sudah, sembunyikan').disabled).toBe(false);
  });

  it('can be shown and hidden with taps instead of holding', () => {
    click('Ketuk untuk melihat saja');
    expect(screen.getByText(WORDS)).toBeTruthy();

    click('Sembunyikan kata');
    expect(screen.queryByText(WORDS)).toBeNull();
  });

  it('hides when the app loses focus', () => {
    click('Ketuk untuk melihat saja');
    fireEvent.blur(window);
    expect(screen.queryByText(WORDS)).toBeNull();
  });

  it('hides behind the rules and leave sheets', () => {
    click('Ketuk untuk melihat saja');
    click('Cara main');
    expect(screen.queryByText(WORDS)).toBeNull();
  });

  it('ignores a key still held down from submitting the name', () => {
    const card = button(/Tahan untuk melihat/);
    fireEvent.keyDown(card, { key: 'Enter', repeat: true });
    expect(screen.queryByText(WORDS)).toBeNull();

    fireEvent.keyDown(card, { key: 'Enter' });
    expect(screen.getByText(WORDS)).toBeTruthy();
  });
});

describe('setup', () => {
  it('can swap the only Undercover for a Mr. White', () => {
    render(<App />);
    click('Kurangi Undercover');
    expect(screen.getByRole('alert').textContent).toBe('Butuh minimal 1 Undercover atau Mr. White.');
    expect(button('Mulai').disabled).toBe(true);

    click('Tambah Mr. White');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(button('Mulai').disabled).toBe(false);
  });
});

describe('dealing', () => {
  it('flips the card before asking for a name, and ignores a second tap', async () => {
    setReducedMotion(false);
    start();
    click('Kartu 2');
    click('Kartu 3');
    expect(title()).toBe('Pemain 1, pilih kartu');
    await waitFor(() => expect(title()).toBe('Siapa namamu?'));
  });

  it('covers the screen between players and ends with everyone ready', () => {
    start();
    dealTo(1);
    expect(title()).toBe('Oper HP ke pemain 2');

    click('Saya siap');
    expect(title()).toBe('Pemain 2, pilih kartu');
    enterName('Budi');
    reveal();
    click('Sudah, sembunyikan');
    click('Saya siap');
    enterName('Cici');
    reveal();
    click('Sudah, sembunyikan');

    expect(title()).toBe('Semua sudah dapat kata!');
  });

  it('rejects a name another player already uses', () => {
    start();
    dealTo(1);
    click('Saya siap');
    fireEvent.click(screen.getAllByRole('button', { name: /^Kartu \d+$/ })[0]);
    fireEvent.change(screen.getByLabelText('Siapa namamu?'), { target: { value: ' ana ' } });

    expect(screen.getByRole('alert').textContent).toBe('Nama ini sudah dipakai. Coba yang lain.');
    expect(button('Lihat kata').disabled).toBe(true);
  });

  it('asks before changing words once someone has looked, then starts over', async () => {
    seedWords(['Kopi', 'Teh'], ['Kucing', 'Anjing']);
    start();
    dealTo(1);
    click('Saya siap');
    click('Ganti pasangan kata');
    await screen.findByRole('alertdialog', { name: 'Ganti pasangan kata?' });
    click('Ganti kata');

    await waitFor(() => expect(title()).toBe('Oper HP ke Ana'));
    click('Saya Ana');
    expect(screen.getAllByRole('button', { name: /^Kartu \d+$/ })).toHaveLength(3);
  });
});

describe('running out of words mid-game', () => {
  it('explains why, and does not deal the same pair again', async () => {
    seedWords(['Kopi', 'Teh'], ['Kucing', 'Anjing']);
    localStorage.setItem(
      'undercover.words',
      localStorage.getItem('undercover.words')!.replace('"played":false', '"played":true')
    );
    start();
    dealTo(1);
    click('Saya siap');
    click('Ganti pasangan kata');
    fireEvent.click(await screen.findByText('Ganti kata'));

    await screen.findByRole('dialog', { name: 'Tidak ada pasangan lain' });
    click('Pakai ulang kata lama');
    await waitFor(() => expect(title()).toBe('Oper HP ke Ana'));

    // Kucing/Anjing was in play, so only Kopi/Teh can have been dealt.
    click('Saya Ana');
    fireEvent.click(screen.getAllByRole('button', { name: /^Kartu \d+$/ })[0]);
    click('Ketuk untuk melihat saja');
    expect(screen.getByText(/^(Kopi|Teh)$/)).toBeTruthy();
  });
});

describe('without internet', () => {
  it('says so, and offers the words already used', async () => {
    localStorage.setItem('undercover.words', JSON.stringify([{ civilian: 'Kopi', undercover: 'Teh', played: true }]));
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    start();
    await screen.findByRole('dialog', { name: 'Semua kata sudah dipakai' });
    click('Ambil kata baru');
    click('Ambil kata');

    expect((await screen.findByRole('alert')).textContent).toMatch(/^Tidak ada internet\./);
    click('Pakai ulang kata lama');
    await waitFor(() => expect(title()).toBe('Pemain 1, pilih kartu'));
    onLine.mockRestore();
    vi.unstubAllGlobals();
  });
});

describe('leaving a game', () => {
  it('asks first, and keeps the game when cancelled', async () => {
    start();
    dealTo(3);
    button('Keluar dari permainan').focus(); // fireEvent.click does not move focus
    click('Keluar dari permainan');
    await screen.findByRole('alertdialog', { name: 'Keluar dari permainan?' });
    click('Lanjut main');

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(title()).toBe('Semua sudah dapat kata!');
    await waitFor(() => expect(document.activeElement).toBe(button('Keluar dari permainan')));
  });

  it('returns to a clean setup, even from the middle of a word', async () => {
    start();
    enterName('Ana');
    click('Keluar dari permainan');
    await screen.findByRole('alertdialog');
    click('Keluar');

    await waitFor(() => expect(title()).toBe('Undercover'));
    click('Mulai');
    expect(title()).toBe('Pemain 1, pilih kartu');
  });
});

describe('elimination', () => {
  it('asks before removing a player', async () => {
    startVoting();
    expect(button('Pilih satu pemain').disabled).toBe(true);
    click('Budi');
    click('Keluarkan Budi');
    await screen.findByRole('alertdialog', { name: 'Keluarkan Budi?' });
    click('Batal');

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(title()).toBe('Siapa yang mencurigakan?');
    expect(screen.queryByText('Keluar')).toBeNull();
  });

  it('keeps the role out of sight, button included, until the suspense is over', async () => {
    startVoting();
    click('Budi');
    click('Keluarkan Budi');
    setReducedMotion(false);
    fireEvent.click(await screen.findByText('Ya, keluarkan'));

    await screen.findByText('Dia adalah…');
    expect(screen.getByText(/^Budi adalah/).className).toContain('invisible');
    expect(screen.queryByText('Lihat hasil')).toBeNull();

    // Tapping skips the wait.
    fireEvent.click(screen.getByText(/^Budi adalah/));
    expect(screen.getByText(/^Budi adalah/).className).not.toContain('invisible');
    expect(button('Lihat hasil').disabled).toBe(false);
  });

  it('reveals the role, leads to the result, and can be replayed with the same names', async () => {
    seedWords(['Kopi', 'Teh'], ['Kucing', 'Anjing']);
    startVoting();
    click('Budi');
    click('Keluarkan Budi');
    const sheet = await screen.findByRole('alertdialog');
    fireEvent.click(within(sheet).getByText('Ya, keluarkan'));

    await screen.findByText(/^Budi adalah (Civilian|Undercover)$/);
    // With 3 players any elimination decides the game, so no "ronde 2" here.
    click('Lihat hasil');
    expect(title()).toMatch(/^(Civilian|Undercover) menang!$/);

    click(/^Main lagi/);
    expect(title()).toBe('Oper HP ke Ana');
  });
});

describe('the next round', () => {
  it('starts with a different speaker', async () => {
    render(<App />);
    click('Tambah pemain');
    click('Tambah pemain');
    click('Mulai');

    // With 5 players the game goes on only if a Civilian is voted out.
    const civilians: string[] = [];
    for (const [i, name] of NAMES.entries()) {
      if (i > 0) click('Saya siap');
      enterName(name);
      click('Ketuk untuk melihat saja');
      if (screen.queryByText('Kopi')) civilians.push(name);
      click('Sudah, sembunyikan');
    }
    click('Mulai deskripsi');

    const firstSpeaker = () => screen.getByText(/ mulai duluan$/).textContent;
    const roundOne = firstSpeaker();
    // Someone who did not start, so that a new starter is not just a vacancy.
    const votedOut = civilians.find(name => !roundOne?.startsWith(name))!;

    click('Lanjut ke voting');
    click(votedOut);
    click(`Keluarkan ${votedOut}`);
    fireEvent.click(await screen.findByText('Ya, keluarkan'));
    fireEvent.click(await screen.findByText('Lanjut ke ronde 2'));

    expect(firstSpeaker()).not.toBe(roundOne);
  });
});
