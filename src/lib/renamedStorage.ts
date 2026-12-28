/**
 * Other games share game.umeh.me and its storage, so ours carry the game's name
 * since 1.4.0. Copies what older versions stored under general names, once.
 * The originals stay: another game may be using the same name.
 *
 * Runs when imported, because some modules read their setting while loading.
 */
const isWordList = (value: unknown): boolean =>
  Array.isArray(value) && value.every(word => typeof word?.civilian === 'string' && typeof word?.undercover === 'string');

const copyOldData = (): void => {
  if (localStorage.getItem('undercover.words') !== null) return;

  const words = localStorage.getItem('gameWords');
  localStorage.setItem('undercover.words', words && isWordList(JSON.parse(words)) ? words : '[]');

  // These two are checked wherever they are read.
  for (const name of ['savedGame', 'soundOff']) {
    const value = localStorage.getItem(name);
    if (value !== null) localStorage.setItem(`undercover.${name}`, value);
  }
};

try {
  copyOldData();
} catch (error) {
  console.warn('Could not copy the data of an older version', error);
}
