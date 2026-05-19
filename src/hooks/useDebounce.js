import { useEffect, useRef } from 'react';

/**
 * Calls `callback` after `delay` ms of inactivity.
 * Resets the timer whenever `deps` change.
 */
export function useDebounce(callback, delay, deps) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const timer = setTimeout(() => callbackRef.current(), delay);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, delay]);
}
