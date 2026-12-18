import { useEffect } from 'react';

const HOME_TITLE = 'Un prêt que vous fixez à deux · tillit';

/** Sets the tab title for a page, and gives the home title back when the page is left. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · tillit`;
    return () => {
      document.title = HOME_TITLE;
    };
  }, [title]);
}
