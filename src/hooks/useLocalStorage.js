import { useEffect, useState } from 'react';

export function useLocalStorage(key, initial) {
  const make = () => (typeof initial === 'function' ? initial() : initial);
  const [value, setValue] = useState(() => {
    try {
      const s = localStorage.getItem(key);
      return s !== null ? JSON.parse(s) : make();
    } catch {
      return make();
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value ?? null));
    } catch (e) {
      console.warn('LocalStorage is full or unavailable', e);
    }
  }, [key, value]);
  return [value, setValue];
}
