import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** A new page opens at its top; an address with an anchor (/#waitlist) goes to that block. */
export default function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (target) target.scrollIntoView();
    else if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
}
