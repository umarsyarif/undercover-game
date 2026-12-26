import { describe, it, expect } from 'vitest';
import { mascotFor } from '../lib/mascot';

describe('mascotFor', () => {
  it('gives every player a different mascot, up to the 20-player maximum', () => {
    const mascots = Array.from({ length: 20 }, (_, i) => Object.values(mascotFor(i + 1)).join('-'));
    expect(new Set(mascots).size).toBe(20);
  });
});
