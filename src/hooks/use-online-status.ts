import { useEffect, useState, useCallback, useRef } from "react";

export const NETWORKSTATUS = {
  ONLINE: "online",
  OFFLINE: "offline",
  CHECKING: "checking",
} as const;

export type NETWORKSTATUS = (typeof NETWORKSTATUS)[keyof typeof NETWORKSTATUS];

export interface OnlineStatusResult {
  status: NETWORKSTATUS;
  isOnline: boolean;
  isChecking: boolean;
  checkNow: () => Promise<boolean>;
}

export function useOnlineStatus(): OnlineStatusResult {
  const [status, setStatus] = useState<NETWORKSTATUS>(NETWORKSTATUS.CHECKING);
  // useRef to track in-flight checks without re-rendering
  const checkingRef = useRef<boolean>(false);

  const checkConnection = useCallback(async (): Promise<boolean> => {
    // Use a local flag to avoid race conditions with the ref
    let isChecking = false;
    if (checkingRef.current) {
      return false;
    }
    checkingRef.current = true;
    isChecking = true;
    setStatus(NETWORKSTATUS.CHECKING);

    try {
      // shortcut if browser already knows we're offline
      if (!navigator.onLine) {
        setStatus(NETWORKSTATUS.OFFLINE);
        return false;
      }

      // attempt a fast ping to our own API to confirm real connectivity
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      try {
        const res = await fetch("/api/ping", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });
        const ok = res.ok;
        setStatus(ok ? NETWORKSTATUS.ONLINE : NETWORKSTATUS.OFFLINE);
        return ok;
      } finally {
        clearTimeout(timeoutId);
      }
    } catch {
      // on error conservatively assume offline
      setStatus(NETWORKSTATUS.OFFLINE);
      return false;
    } finally {
      if (isChecking) {
        // Reset the checking flag atomically
        // eslint-disable-next-line require-atomic-updates
        checkingRef.current = false;
      }
    }
  }, []); // <- no isChecking dependency

  useEffect(() => {
    // auto‑recheck when browser fires online/offline
    const onOnline = () => void checkConnection();
    const onOffline = () => setStatus(NETWORKSTATUS.OFFLINE);

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    // initial check
    void checkConnection();

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [checkConnection]);

  return {
    status,
    isOnline: status === NETWORKSTATUS.ONLINE,
    isChecking: status === NETWORKSTATUS.CHECKING,
    checkNow: checkConnection,
  };
}

export default useOnlineStatus;
