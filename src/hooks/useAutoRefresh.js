
import { useEffect, useRef } from 'react';

/**
 * Automatically refresh visible page data:
 * - When the user returns to the tab
 * - Every 20 seconds while the tab is visible
 */
export default function useAutoRefresh(refresh, intervalMs = 20000) {
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    let refreshing = false;

    const runRefresh = () => {
      if (
        document.visibilityState === 'hidden' ||
        refreshing
      ) {
        return;
      }

      refreshing = true;

      Promise.resolve()
        .then(() => refreshRef.current())
        .catch(() => {
          // Keep existing data if background refresh fails.
        })
        .finally(() => {
          refreshing = false;
        });
    };

    window.addEventListener('focus', runRefresh);
    document.addEventListener('visibilitychange', runRefresh);

    const timer = window.setInterval(
      runRefresh,
      intervalMs
    );

    return () => {
      window.removeEventListener('focus', runRefresh);
      document.removeEventListener('visibilitychange', runRefresh);
      window.clearInterval(timer);
    };
  }, [intervalMs]);
}
