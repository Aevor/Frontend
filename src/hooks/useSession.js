import { useState, useEffect, useCallback, useRef } from "react";
import { getCurrentUser } from "../api/users";
import { ApiError, getAuthToken, clearAuthToken, SESSION_CHANGED } from "../api/client";

let sessionRequest = null;
function fetchSession(token) {
  if (sessionRequest?.token !== token) {
    const pending = { token, promise: getCurrentUser() };
    sessionRequest = pending;
    pending.promise = pending.promise.finally(() => {
      if (sessionRequest === pending) sessionRequest = null;
    });
  }
  return sessionRequest.promise;
}

export function useSession() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestId = useRef(0);
  const mounted = useRef(false);

  const checkSession = useCallback((showLoading = true) => {
    const current = ++requestId.current;
    const token = getAuthToken();
    setError(null);
    if (!token) { setUser(null); setLoading(false); return; }
    if (showLoading) setLoading(true);
    fetchSession(token).then((data) => {
      if (mounted.current && current === requestId.current && token === getAuthToken()) setUser(data);
    }).catch((err) => {
      if (!mounted.current || current !== requestId.current) return;
      setUser(null);
      if (err instanceof ApiError && err.status === 401 && err.body?.error === "unauthorized") {
        if (token === getAuthToken()) clearAuthToken();
      } else setError(err);
    }).finally(() => {
      if (mounted.current && current === requestId.current) setLoading(false);
    });
  }, []);

  useEffect(() => {
    mounted.current = true;
    const changed = () => checkSession();
    const storageChanged = (event) => { if (event.key === "aevor.jwt" || event.key === null) checkSession(); };
    window.addEventListener(SESSION_CHANGED, changed);
    window.addEventListener("storage", storageChanged);
    checkSession(false);
    return () => {
      mounted.current = false;
      requestId.current++;
      window.removeEventListener(SESSION_CHANGED, changed);
      window.removeEventListener("storage", storageChanged);
    };
  }, [checkSession]);
  return { user, loading, error, isAuthenticated: !!user, refetch: checkSession };
}
