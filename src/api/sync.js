import { apiClient } from "./client";

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === "true";
export const SYNC_RESOURCES = ["issues", "pull-requests", "commits"];

export async function triggerSync(repositoryId, resource) {
  if (typeof repositoryId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(repositoryId)) {
    throw new Error("Select a repository before syncing.");
  }
  if (!SYNC_RESOURCES.includes(resource)) throw new Error("Unknown sync resource.");
  if (USE_MOCKS) return { repository_id: repositoryId, synced: 0 };
  return apiClient.post(`/repositories/${repositoryId}/${resource}/sync`);
}
