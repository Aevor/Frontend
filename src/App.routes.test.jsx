import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./App";

vi.mock("./hooks/useSession", () => ({ useSession: () => ({ loading: false, isAuthenticated: true, user: {} }) }));
const repo = "00000000-0000-4000-8000-000000000001";
const recommendation = { id: "rec-1", selected_repository_id: repo, issue_number: 7, title: "Candidate", repository: "example/project" };
const detail = { title: "Actual issue", author_login: "real-author", labels: ["actual-label"], body: "Real body", state: "open", html_url: "https://github.com/example/project/issues/7" };
let status, payload;
beforeEach(() => {
  status = 200; payload = detail;
  vi.stubGlobal("fetch", vi.fn(async (url) => {
    const isDetail = url.endsWith(`/repositories/${repo}/issues/7`);
    const body = url.endsWith("/repositories/selected") ? { repositories: [] } : url.endsWith("/recommendations") ? [recommendation] : isDetail ? payload : {};
    return { ok: !isDetail || status === 200, status: isDetail ? status : 200, text: async () => JSON.stringify(body) };
  }));
});
afterEach(() => vi.unstubAllGlobals());

test("recommendation navigates using repository UUID and issue number; renders actual detail", async () => {
  render(<MemoryRouter initialEntries={["/recommendations"]}><App /></MemoryRouter>);
  fireEvent.click(await screen.findByRole("link", { name: "View Issue" }));
  expect(await screen.findByRole("heading", { name: "Actual issue" })).toBeInTheDocument();
  expect(screen.getByText("Opened by @real-author")).toBeInTheDocument();
  expect(screen.getByText("actual-label")).toBeInTheDocument();
  expect(screen.getByText("Real body")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "View on GitHub" })).toHaveAttribute("href", detail.html_url);
  expect(screen.queryByText(/octocat/)).not.toBeInTheDocument();
});

test.each([[404, "Couldn't find this issue."], [403, "You don't have permission to access this issue."], [502, "Unable to load issue details. Try again."]])("handles detail HTTP %s", async (code, message) => {
  status = code; payload = {};
  render(<MemoryRouter initialEntries={[`/repositories/${repo}/issues/7`]}><App /></MemoryRouter>);
  expect(await screen.findByText(message)).toBeInTheDocument();
});

test("does not invent a GitHub URL or author when missing", async () => {
  payload = { title: "No metadata", html_url: "#" };
  render(<MemoryRouter initialEntries={[`/repositories/${repo}/issues/7`]}><App /></MemoryRouter>);
  expect(await screen.findByText("GitHub link unavailable")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "View on GitHub" })).not.toBeInTheDocument();
  expect(screen.queryByText(/Opened by/)).not.toBeInTheDocument();
});
