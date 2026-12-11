import { ApiError, apiClient } from "./client";
import { mockAnalysis, mockGenerated, mockProposal } from "./mocks/issues";

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === "true";

// Issue solution pipeline: Analyze Issue → Propose Solution → Generate
// Changes. These mirror the Aevor backend endpoints
// POST /repositories/:id/issues/:issueID/{analyze,propose,generate-changes}.
// The recommendation data supplies `selected_repository_id` + `issue_id` so the
// page can target the correct repository workspace and synced issue.

// Runs the AI issue analysis step
// (POST /repositories/:id/issues/:issueID/analyze).
export function analyzeIssue(repositoryId, issueID) {
  if (USE_MOCKS) {
    return Promise.resolve(mockAnalysis);
  }
  return apiClient.post(`/repositories/${repositoryId}/issues/${issueID}/analyze`);
}

// Runs the AI solution proposal step, grounded in the issue's existing
// analysis (POST /repositories/:id/issues/:issueID/propose).
export function proposeSolution(repositoryId, issueID) {
  if (USE_MOCKS) {
    return Promise.resolve(mockProposal);
  }
  return apiClient.post(`/repositories/${repositoryId}/issues/${issueID}/propose`);
}

// Generates structured code changes with an actual diff from the issue's
// analysis and solution proposal
// (POST /repositories/:id/issues/:issueID/generate-changes).
export function generateChanges(repositoryId, issueID) {
  if (USE_MOCKS) {
    return Promise.resolve(mockGenerated);
  }
  return apiClient.post(`/repositories/${repositoryId}/issues/${issueID}/generate-changes`);
}

export async function getIssueDetails(repositoryId, issueNumber) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(repositoryId || "") ||
      !Number.isSafeInteger(Number(issueNumber)) || Number(issueNumber) < 1 || !/^\d+$/.test(String(issueNumber))) {
    throw new ApiError("Issue identifiers unavailable", 404, null);
  }
  if (USE_MOCKS) {
    const { mockRecommendations } = await import("./mocks/recommendations");
    const fixture = mockRecommendations.find((r) => r.selected_repository_id === repositoryId && r.issue_number === Number(issueNumber));
    if (!fixture) throw new ApiError("Issue not found", 404, null);
    return { ...fixture, author_login: fixture.author, state: "open" };
  }
  return apiClient.get(`/repositories/${repositoryId}/issues/${Number(issueNumber)}`);
}

export function issueDetailPath(rec) {
  if (!rec?.selected_repository_id || !Number.isSafeInteger(rec.issue_number) || rec.issue_number < 1) return null;
  return `/repositories/${encodeURIComponent(rec.selected_repository_id)}/issues/${rec.issue_number}`;
}
