import { useCallback, useEffect, useRef, useState } from "react";
import { triggerSync } from "../api/sync";

export function useSyncStatus() {
  const [results, setResults] = useState({});
  const inFlight = useRef(new Set());
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const startSync = useCallback(async (repositoryId, resource) => {
    const key = `${repositoryId}:${resource}`;
    if (inFlight.current.has(key)) return;
    inFlight.current.add(key);
    setResults((current) => ({ ...current, [key]: { status: "syncing" } }));
    try {
      const data = await triggerSync(repositoryId, resource);
      if (mounted.current) setResults((current) => ({ ...current, [key]: { status: "success", data } }));
    } catch (error) {
      if (mounted.current) setResults((current) => ({ ...current, [key]: {
        status: "error",
        message: error.status === 429 ? "GitHub rate limit reached. Try again later."
          : error.status === 401 || error.status === 403 ? "Authorization failed. Check your session and repository access."
          : "Sync failed. Try again.",
      } }));
    } finally {
      inFlight.current.delete(key);
    }
  }, []);

  return { results, startSync };
}
