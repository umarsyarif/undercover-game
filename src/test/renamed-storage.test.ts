import { beforeEach, describe, expect, it, vi } from 'vitest';

const WORDS = JSON.stringify([{ civilian: 'Kopi', undercover: 'Teh', played: true }]);

const start = async () => {
  vi.resetModules();
  await import('../lib/renamedStorage');
};

beforeEach(() => localStorage.clear());

describe('data of versions before 1.4.0', () => {
  it('is copied, and the original kept', async () => {
    localStorage.setItem('gameWords', WORDS);
    localStorage.setItem('savedGame', '{"format":1}');
    localStorage.setItem('soundOff', 'true');
    await start();
    expect(localStorage.getItem('undercover.words')).toBe(WORDS);
    expect(localStorage.getItem('undercover.savedGame')).toBe('{"format":1}');
    expect(localStorage.getItem('undercover.soundOff')).toBe('true');
    expect(localStorage.getItem('gameWords')).toBe(WORDS);
  });

  it('is copied only once, so that a finished game does not come back', async () => {
    localStorage.setItem('savedGame', '{"format":1}');
    await start();
    localStorage.removeItem('undercover.savedGame');
    await start();
    expect(localStorage.getItem('undercover.savedGame')).toBeNull();
  });

  it.each(['{"score":3}', '["Kopi"]', '[null]', 'not json'])('is ignored when it belongs to another game: %s', async other => {
    localStorage.setItem('gameWords', other);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await start();
    const { WordService } = await import('../services/wordService');
    expect(WordService.getAllWords()).toEqual([]);
  });
});
