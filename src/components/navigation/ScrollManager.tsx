import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/**
 * On navigation: go to the hash target or the top, and move focus to the page
 * so keyboard and screen reader users start from the new content.
 */
export function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  // This remounts with each page, so a fresh mount counts as a page change unless it is the first load.
  const previousPath = useRef(key === 'default' ? pathname : null);

  useEffect(() => {
    const changedPage = previousPath.current !== pathname;
    previousPath.current = pathname;

    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      target?.scrollIntoView({ behavior: changedPage ? 'instant' : 'auto' });
    } else if (type !== 'POP') {
      window.scrollTo({ top: 0, behavior: changedPage ? 'instant' : 'auto' });
    }
    if (changedPage) document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, hash, key, type]);

  return null;
}
