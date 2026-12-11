import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { apiClient, clearAuthToken, setAuthToken } from "../api/client";

export function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const handoff = useRef({ code: searchParams.get("code"), denied: searchParams.get("error") === "access_denied", request: null });

  useEffect(() => {
    let active = true;
    const state = handoff.current;
    if (!state.code) {
      clearAuthToken();
      navigate(state.denied ? "/?error=access_denied" : "/?error=oauth_failed", { replace: true });
      return;
    }
    if (!state.request) {
      // Strip the URL immediately. Keep the in-flight exchange in a ref so
      // React StrictMode cannot consume a single-use code twice.
      clearAuthToken();
      navigate("/auth/callback", { replace: true });
      state.request = apiClient.post("/auth/session/exchange", { code: state.code });
    }
    state.request.then(({ token }) => {
      if (!active) return;
      if (typeof token !== "string" || !token) throw new Error("Invalid session response");
      if (setAuthToken(token) === false) navigate("/?error=auth_storage_unavailable", { replace: true });
      else navigate("/dashboard", { replace: true });
    }).catch(() => {
      if (active) { clearAuthToken(); navigate("/?error=oauth_failed", { replace: true }); }
    });
    return () => { active = false; };
  }, [navigate]);
  return <div>Signing you in…</div>;
}
