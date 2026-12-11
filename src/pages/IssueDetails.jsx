import { useCallback } from "react";
import { Link, useParams } from "react-router";
import { useApiResource } from "../hooks/useApiResource";
import { getIssueDetails } from "../api/issues";
import { LoadingSkeleton } from "../components/common/LoadingSkeleton";
import { ErrorState } from "../components/common/ErrorState";
import styles from "./IssueDetails.module.css";

function validGitHubURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "github.com" &&
      !url.username && !url.password && /^\/[^/]+\/[^/]+\/issues\/\d+\/?$/.test(url.pathname) ? url.href : null;
  } catch { return null; }
}

function dateLabel(value) {
  if (!value || Number.isNaN(Date.parse(value)) || String(value).startsWith("0001-")) return null;
  return new Date(value).toLocaleString();
}

export function IssueDetails() {
  const { repositoryId, issueNumber } = useParams();
  const load = useCallback(() => getIssueDetails(repositoryId, issueNumber), [repositoryId, issueNumber]);
  const { data: issue, loading, error, refetch } = useApiResource(load);
  if (loading) return <LoadingSkeleton height={400} />;
  const message = error?.status === 404 ? "Couldn't find this issue." :
    [401, 403].includes(error?.status) ? "You don't have permission to access this issue." :
    error?.status === 429 ? "GitHub rate limit reached. Try again later." :
    "Unable to load issue details. Try again.";
  if (error || !issue) return <div className={styles.page}>
    <Link to="/recommendations" className={styles.back}>Back to recommendations</Link>
    <ErrorState message={message} onRetry={refetch} />
  </div>;
  const link = validGitHubURL(issue.html_url);
  return <div className={styles.page}>
    <Link to="/recommendations" className={styles.back}>Back to recommendations</Link>
    <h1 className={styles.title}>{issue.title}</h1>
    <div className={styles.metaRow}>
      {issue.repository && <span>{issue.repository}</span>}
      {issue.state && <span>{issue.state}</span>}
      {issue.author_login && <span>Opened by @{issue.author_login}</span>}
    </div>
    <div className={styles.metaRow}>
      {dateLabel(issue.created_at) && <span>Created: {dateLabel(issue.created_at)}</span>}
      {dateLabel(issue.updated_at) && <span>Updated: {dateLabel(issue.updated_at)}</span>}
      {dateLabel(issue.closed_at) && <span>Closed: {dateLabel(issue.closed_at)}</span>}
    </div>
    <div className={styles.chips}>
      {(Array.isArray(issue.labels) ? issue.labels : []).map((label) => <span key={label} className={styles.chip}>{label}</span>)}
    </div>
    <div className={styles.body}>{issue.body || "No issue description available."}</div>
    <div className={styles.ctaRow}>
      {link ? <a href={link} target="_blank" rel="noopener noreferrer" className={styles.cta}>View on GitHub</a> : <span>GitHub link unavailable</span>}
    </div>
  </div>;
}
