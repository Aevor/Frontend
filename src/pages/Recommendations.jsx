import { Link } from "react-router";
import { useApiResource } from "../hooks/useApiResource";
import { issueDetailPath } from "../api/issues";
import { getRecommendations } from "../api/recommendations";
import { LoadingSkeleton } from "../components/common/LoadingSkeleton";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";
import styles from "./Recommendations.module.css";

export function Recommendations() {
  const { data: recommendations, loading, error, refetch } = useApiResource(getRecommendations);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Open issue candidates</h1>
        <button className={styles.filterButton}>Filters ▾</button>
      </div>

      {loading && (
        <div className={styles.list}>
          <LoadingSkeleton height={140} />
          <LoadingSkeleton height={140} />
        </div>
      )}

      {error && <ErrorState onRetry={refetch} />}

      {recommendations?.length === 0 && (
        <EmptyState message="No synced open issues yet — select and sync a repository." />
      )}

      {recommendations?.length > 0 && (
        <div className={styles.list}>
          {recommendations.map((rec) => (
            <div key={rec.id} className={styles.card}>
              <div className={styles.cardHeader}>
                <div>
                  <p className={styles.cardTitle}>{rec.title}</p>
                  <div className={styles.metaRow}>
                    <span>{rec.repository}</span>
                    {rec.difficulty && <span>{rec.difficulty}</span>}
                  </div>
                </div>
                {rec.score != null && <span className={styles.score}>{rec.score}</span>}
              </div>
              <div className={styles.chips}>
                {(rec.skills || []).map((skill) => (
                  <span key={skill} className={styles.chip}>{skill}</span>
                ))}
              </div>
              {rec.why && <p className={styles.why}>Why: {rec.why}</p>}
              <div className={styles.ctaRow}>
                {issueDetailPath(rec) ? <Link to={issueDetailPath(rec)} className={styles.cta}>View Issue</Link> : <span>Issue details unavailable</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
