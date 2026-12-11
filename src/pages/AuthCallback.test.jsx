import { StrictMode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation } from "react-router";
import { AuthCallback } from "./AuthCallback";
import { apiClient, setAuthToken } from "../api/client";

vi.mock("../api/client", () => ({ apiClient: { post: vi.fn() }, clearAuthToken: vi.fn(), setAuthToken: vi.fn(() => true) }));
function Landing() { const location = useLocation(); return <div>Landing {location.search}</div>; }
function renderCallback(url) {
  return render(<StrictMode><MemoryRouter initialEntries={[url]}><Routes>
    <Route path="/auth/callback" element={<AuthCallback />} />
    <Route path="/dashboard" element={<div>Dashboard</div>} />
    <Route path="/" element={<Landing />} />
  </Routes></MemoryRouter></StrictMode>);
}

describe("AuthCallback", () => {
  beforeEach(() => vi.clearAllMocks());
  test("exchanges a code exactly once", async () => {
    apiClient.post.mockResolvedValue({ token: "session-token" });
    renderCallback("/auth/callback?code=example-code");
    expect(await screen.findByText("Dashboard")).toBeInTheDocument();
    expect(apiClient.post).toHaveBeenCalledTimes(1);
    expect(apiClient.post).toHaveBeenCalledWith("/auth/session/exchange", { code: "example-code" });
    expect(setAuthToken).toHaveBeenCalledWith("session-token");
  });
  test("denied login returns to landing", async () => {
    renderCallback("/auth/callback?error=access_denied");
    expect(await screen.findByText("Landing ?error=access_denied")).toBeInTheDocument();
    expect(apiClient.post).not.toHaveBeenCalled();
  });
  test("expired code returns to landing without storing credentials", async () => {
    apiClient.post.mockRejectedValue(new Error("invalid_exchange"));
    renderCallback("/auth/callback?code=expired");
    await waitFor(() => expect(screen.getByText("Landing ?error=oauth_failed")).toBeInTheDocument());
    expect(setAuthToken).not.toHaveBeenCalled();
  });
});
