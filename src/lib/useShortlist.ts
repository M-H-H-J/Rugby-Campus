import { useEffect, useState } from 'react';
import { loadShortlist, SHORTLIST_EVENT } from '@/lib/search/urlState';

/** The saved shortlist (this device only), kept in step with toggles elsewhere on the page and in other tabs. */
export function useShortlist(): string[] {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setList(loadShortlist());
    sync();
    window.addEventListener(SHORTLIST_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(SHORTLIST_EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);
  return list;
}
