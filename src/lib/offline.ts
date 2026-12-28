import { useEffect, useState } from 'react';

/** Stores the app on the phone, and keeps the stored version up to date. */
export const enableOffline = (): void => {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  // A new version is ready a few seconds after opening. Switch to it only
  // while nobody has touched the screen. Otherwise it waits for the next time.
  const isStored = navigator.serviceWorker.controller !== null;
  let isTouched = false;
  const touch = () => {
    isTouched = true;
  };
  window.addEventListener('pointerdown', touch, { once: true, capture: true });
  window.addEventListener('keydown', touch, { once: true, capture: true });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (isStored && !isTouched) window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(error => console.warn('Could not store the app', error));
  });
};

/** Whether the app would open without internet. */
export const useIsStored = (): boolean => {
  const [isStored, setIsStored] = useState(false);
  useEffect(() => {
    navigator.serviceWorker?.ready.then(() => setIsStored(true)).catch(() => {});
  }, []);
  return isStored;
};
