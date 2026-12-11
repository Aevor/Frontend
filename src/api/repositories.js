import { apiClient } from "./client";
import { mockRepositories } from "./mocks/repositories";

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === "true";
const PAGE_SIZE = 30;
let mockSelectedRepositories = [];

function normalizeRepository(repo, selected = false) {
  return {
    id: repo.id,
    ...(selected ? { github_repository_id: repo.github_repository_id } : {}),
    name: repo.name,
    full_name: repo.full_name,
    description: repo.description,
    private: repo.private,
    default_branch: repo.default_branch,
    owner_login: repo.owner_login,
    html_url: repo.html_url,
    ...(selected ? { created_at: repo.created_at, updated_at: repo.updated_at } : {}),
  };
}

export async function getRepositories(page = 1, perPage = PAGE_SIZE) {
  if (USE_MOCKS) {
    const start = (page - 1) * perPage;
    return {
      repositories: mockRepositories.slice(start, start + perPage).map((repo) => normalizeRepository(repo)),
      page, per_page: perPage, has_more: start + perPage < mockRepositories.length,
    };
  }
  const result = await apiClient.get(`/repositories?page=${page}&per_page=${perPage}`);
  return { ...result, repositories: (result.repositories ?? []).map((repo) => normalizeRepository(repo)) };
}

export async function selectRepository(githubRepositoryId) {
  if (!Number.isSafeInteger(githubRepositoryId) || githubRepositoryId <= 0) {
    throw new Error("A numeric GitHub repository ID is required.");
  }
  if (USE_MOCKS) {
    const repository = mockRepositories.find(({ id }) => id === githubRepositoryId);
    if (!repository) throw new Error("Repository not found");
    const existing = mockSelectedRepositories.find((r) => r.github_repository_id === githubRepositoryId);
    if (existing) return existing;
    const selected = normalizeRepository({
      ...repository, id: crypto.randomUUID(), github_repository_id: githubRepositoryId,
      created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    }, true);
    mockSelectedRepositories = [...mockSelectedRepositories, selected];
    return selected;
  }
  return normalizeRepository(await apiClient.post("/repositories", {
    github_repository_id: githubRepositoryId,
  }), true);
}

function selectedPath(id) {
  if (typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    throw new Error("A selected repository UUID is required.");
  }
  return `/repositories/${id}`;
}

export async function prepareRepository(id) {
  const path = selectedPath(id);
  // Platform currently exposes clone and index separately, not /prepare.
  if (USE_MOCKS) return { repository_id: id, status: "indexed" };
  await apiClient.post(`${path}/clone`);
  return apiClient.post(`${path}/index`);
}

export async function getSelectedRepositories() {
  if (USE_MOCKS) return { repositories: [...mockSelectedRepositories] };
  const result = await apiClient.get("/repositories/selected");
  return { repositories: (result.repositories ?? []).map((repo) => normalizeRepository(repo, true)) };
}

export async function removeSelectedRepository(id) {
  const path = selectedPath(id);
  if (USE_MOCKS) {
    mockSelectedRepositories = mockSelectedRepositories.filter((repo) => repo.id !== id);
    return null;
  }
  return apiClient.delete(path);
}

export async function analyzeRepository(id, query) {
  const path = selectedPath(id);
  if (USE_MOCKS) return { summary: "Mock analysis", insights: [] };
  return apiClient.post(`${path}/analyze`, { query });
}
