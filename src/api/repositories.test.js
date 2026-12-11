import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "./client";
import { getRepositories, selectRepository, getSelectedRepositories, prepareRepository, removeSelectedRepository } from "./repositories";
import { triggerSync } from "./sync";

vi.mock("./client", () => ({ apiClient: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }));
const id = "12345678-1234-1234-1234-123456789abc";
const selected = { id, github_repository_id: 101, full_name: "example/project", private: true };

beforeEach(() => { vi.resetAllMocks(); });
afterEach(() => { vi.unstubAllEnvs(); });

describe("Platform repository contract", () => {
  it("uses page pagination and retains empty results", async () => {
    apiClient.get.mockResolvedValue({ repositories: [], page: 2, per_page: 30, has_more: false });
    expect(await getRepositories(2)).toEqual({ repositories: [], page: 2, per_page: 30, has_more: false });
    expect(apiClient.get).toHaveBeenCalledWith("/repositories?page=2&per_page=30");
  });
  it("selects by GitHub numeric ID and preserves the selected UUID", async () => {
    apiClient.post.mockResolvedValue(selected);
    expect(await selectRepository(101)).toMatchObject(selected);
    expect(apiClient.post).toHaveBeenCalledWith("/repositories", { github_repository_id: 101 });
    await expect(selectRepository(id)).rejects.toThrow();
  });
  it("prepares the selected record in order, then removes by UUID", async () => {
    apiClient.post.mockResolvedValueOnce({ status: "cloned" }).mockResolvedValueOnce({ status: "indexed" });
    expect(await prepareRepository(id)).toEqual({ status: "indexed" });
    expect(apiClient.post.mock.calls).toEqual([[`/repositories/${id}/clone`], [`/repositories/${id}/index`]]);
    await removeSelectedRepository(id);
    expect(apiClient.delete).toHaveBeenCalledWith(`/repositories/${id}`);
  });
  it("does not index a failed clone", async () => {
    apiClient.post.mockRejectedValueOnce(new Error("clone failed"));
    await expect(prepareRepository(id)).rejects.toThrow("clone failed");
    expect(apiClient.post).toHaveBeenCalledTimes(1);
  });
  it("reads selected repository DTOs", async () => {
    apiClient.get.mockResolvedValue({ repositories: [selected] });
    expect((await getSelectedRepositories()).repositories[0]).toMatchObject(selected);
    expect(apiClient.get).toHaveBeenCalledWith("/repositories/selected");
  });
  it.each(["issues", "pull-requests", "commits"])("syncs %s with the selected UUID", async (resource) => {
    apiClient.post.mockResolvedValue({ repository_id: id, synced: 2 });
    expect(await triggerSync(id, resource)).toEqual({ repository_id: id, synced: 2 });
    expect(apiClient.post).toHaveBeenCalledWith(`/repositories/${id}/${resource}/sync`);
  });
  it("rejects invalid scope and propagates failures", async () => {
    await expect(triggerSync(101, "issues")).rejects.toThrow();
    await expect(triggerSync(id, "unknown")).rejects.toThrow();
    expect(apiClient.post).not.toHaveBeenCalled();
    apiClient.post.mockRejectedValue({ status: 429 });
    await expect(triggerSync(id, "issues")).rejects.toEqual({ status: 429 });
  });
});
