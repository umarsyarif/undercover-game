import { describe, expect, it } from 'vitest';
import changelog from '../../CHANGELOG.md?raw';
import { version } from '../../package.json';

describe('version', () => {
  it('has the newest entry in the changelog', () => {
    expect(changelog.match(/^## (\S+)/m)?.[1]).toBe(version);
  });
});
