import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./App";

vi.mock("./hooks/useSession", () => ({
  useSession: () => ({ loading: false, isAuthenticated: true, user: { displayName: "Test user" } }),
}));

const recommendation = {
  id: "rec-1", title: "Example issue", repository: "example/project", difficulty: "Easy",
  score: 80, skills: ["Go"], why: "Fixture", author: "test-user", labels: ["bug"], body: "Example description",
  html_url: "https://github.com/example/project/issues/1",
};

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async (url) => {
    const body = url.endsWith("/repositories/selected") ? { repositories: [] } :
      url.endsWith("/recommendations") ? [recommendation] : {};
    return { ok: true, status: 200, text: async () => JSON.stringify(body) };
  }));
});
afterEach(() => vi.unstubAllGlobals());

test("recommendation route navigates to the matching issue detail", async () => {
  render(<MemoryRouter initialEntries={["/recommendations"]}><App /></MemoryRouter>);
  fireEvent.click(await screen.findByRole("link", { name: "View Issue" }));
  expect(await screen.findByRole("heading", { name: "Example issue" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "View on GitHub" })).toHaveAttribute("href", recommendation.html_url);
});
