import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from '../App';

// Drives the real App with its default setup: 3 players, 1 Undercover.

const WORDS = /^(Kopi|Teh)$/;
const NAMES = ['Ana', 'Budi', 'Cici'];

beforeAll(() => {
  // Radix's slider measures itself; jsdom has no ResizeObserver.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

beforeEach(() => {
  localStorage.setItem(
    'gameWords',
    JSON.stringify([
      { civilian: 'Kopi', undercover: 'Teh', played: false },
    ])
  );
});

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

/** Unclaimed cards are the only ones without an owner's name. */
const pickFreeCard = (container: HTMLElement) => {
  const free = [...container.querySelectorAll('.cursor-pointer')].find(
    card => !NAMES.some(name => card.textContent?.includes(name))
  );
  fireEvent.click(free!);
};

const enterName = async (container: HTMLElement, name: string) => {
  pickFreeCard(container);
  fireEvent.change(await screen.findByPlaceholderText('Masukkan nama'), { target: { value: name } });
  click('OK');
  await screen.findByText(`${name}, ini kata rahasiamu`);
};

const holdCard = () => screen.getByRole('button', { name: /Tahan untuk melihat/ });

const revealAndFinish = async () => {
  const card = holdCard();
  fireEvent.pointerDown(card);
  fireEvent.pointerUp(card);
  click('Sudah, sembunyikan');
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
};

const dealAll = async (container: HTMLElement) => {
  for (const [i, name] of NAMES.entries()) {
    if (i > 0) await screen.findByRole('heading', { name: `Player ${i + 1}` });
    await enterName(container, name);
    await revealAndFinish();
  }
  await screen.findByText('Pergi ke Voting');
};

const start = () => {
  const { container } = render(<App />);
  click('Mulai');
  return container;
};

describe('secret word', () => {
  it('stays hidden until the card is held, and hides again on release', async () => {
    const container = start();
    await enterName(container, 'Ana');

    expect(screen.queryByText(WORDS)).toBeNull();

    const card = holdCard();
    fireEvent.pointerDown(card);
    expect(screen.getByText(WORDS)).toBeTruthy();

    fireEvent.pointerUp(card);
    expect(screen.queryByText(WORDS)).toBeNull();
  });

  it('cannot be finished before the word has been seen', async () => {
    const container = start();
    await enterName(container, 'Ana');

    const done = screen.getByRole<HTMLButtonElement>('button', { name: 'Sudah, sembunyikan' });
    expect(done.disabled).toBe(true);

    fireEvent.pointerDown(holdCard());
    expect(done.disabled).toBe(false);
  });

  it('can be shown and hidden with taps instead of holding', async () => {
    const container = start();
    await enterName(container, 'Ana');

    click('Ketuk untuk melihat saja');
    expect(screen.getByText(WORDS)).toBeTruthy();

    click('Sembunyikan kata');
    expect(screen.queryByText(WORDS)).toBeNull();
  });

  it('hides when the app loses focus', async () => {
    const container = start();
    await enterName(container, 'Ana');

    click('Ketuk untuk melihat saja');
    fireEvent.blur(window);

    expect(screen.queryByText(WORDS)).toBeNull();
  });

  it('is not shown by the Enter key still held down from the name field', async () => {
    const container = start();
    await enterName(container, 'Ana');

    fireEvent.keyDown(holdCard(), { key: 'Enter', repeat: true });
    expect(screen.queryByText(WORDS)).toBeNull();

    fireEvent.keyDown(holdCard(), { key: 'Enter' });
    expect(screen.getByText(WORDS)).toBeTruthy();
  });

  it('cannot be dismissed, which used to freeze dealing on the last player', async () => {
    const container = start();
    await enterName(container, 'Ana');

    const dialog = screen.getByRole('dialog');
    fireEvent.keyDown(dialog, { key: 'Escape' });
    fireEvent.click(within(dialog).getByText('Close'));

    expect(screen.getByText('Ana, ini kata rahasiamu')).toBeTruthy();
  });
});

describe('leaving a game', () => {
  it('asks first, and keeps the game when cancelled', async () => {
    const container = start();
    await dealAll(container);

    fireEvent.click(container.querySelector('button')!);
    await screen.findByText('Keluar dari permainan?');
    click('Lanjut main');

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(screen.getByText('Pergi ke Voting')).toBeTruthy();
  });

  it('returns to setup when confirmed', async () => {
    const container = start();

    fireEvent.click(container.querySelector('button')!);
    await screen.findByText('Keluar dari permainan?');
    click('Keluar');

    await screen.findByText('Atur Pemain');
  });
});

describe('elimination', () => {
  const voteOut = async (container: HTMLElement) => {
    await dealAll(container);
    click('Pergi ke Voting');
    fireEvent.click(container.querySelector('.cursor-pointer')!);
    click('Eliminasi Player');
    return screen.findByRole('alertdialog');
  };

  it('asks before removing a player', async () => {
    const container = start();
    const confirm = await voteOut(container);

    expect(within(confirm).getByText(/^Keluarkan (Ana|Budi|Cici)\?$/)).toBeTruthy();
    click('Batal');

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(screen.queryByText('Eliminated')).toBeNull();
    expect(screen.queryByText('Player Dieliminasi')).toBeNull();
  });

  it('cannot dismiss the role reveal, which used to skip the win check', async () => {
    const container = start();
    await voteOut(container);
    click('Ya, keluarkan');
    await screen.findByText('Player Dieliminasi');

    const dialog = screen.getByRole('dialog');
    fireEvent.keyDown(dialog, { key: 'Escape' });
    fireEvent.click(within(dialog).getByText('Close'));
    expect(screen.getByText('Player Dieliminasi')).toBeTruthy();

    // With 3 players, any elimination ends the game.
    click('Lanjutkan');
    await screen.findByText(/Menang!/);
  });
});
