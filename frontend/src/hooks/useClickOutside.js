import { useEffect, useRef } from 'react';

/**
 * Subscribe to click outside of ref element.
 * @param {React.RefObject} ref - Ref to the element
 * @param {() => void} onClickOutside - Callback when click happens outside
 */
export function useClickOutside(ref, onClickOutside) {
  const callbackRef = useRef(onClickOutside);
  callbackRef.current = onClickOutside;

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        callbackRef.current();
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [ref]);
}
