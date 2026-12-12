import { useState, useEffect, useCallback, useRef } from "react";

export function useApiResource(fetchFn) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [previousFetchFn, setPreviousFetchFn] = useState(() => fetchFn);
  const requestId = useRef(0);
  const mounted = useRef(false);

  // Reset before consumers commit the previous resource's state.
  if (fetchFn !== previousFetchFn) {
    setPreviousFetchFn(() => fetchFn);
    setData(null);
    setLoading(true);
    setError(null);
  }

  const load = useCallback((showLoading = true) => {
    const currentRequest = ++requestId.current;
    if (showLoading) {
      setLoading(true);
      setError(null);
    }
    return fetchFn()
      .then((result) => {
        if (mounted.current && currentRequest === requestId.current) {
          setData(result);
        }
      })
      .catch((err) => {
        if (mounted.current && currentRequest === requestId.current) {
          setError(err);
        }
      })
      .finally(() => {
        if (mounted.current && currentRequest === requestId.current) {
          setLoading(false);
        }
      });
  }, [fetchFn]);

  useEffect(() => {
    mounted.current = true;
    load();
    return () => {
      mounted.current = false;
      requestId.current += 1;
    };
  }, [load]);

  return { data, loading, error, refetch: load };
}
