import { useEffect, useState } from "react";
import { getSelectedRepositories } from "../../api/repositories";
import { SYNC_RESOURCES } from "../../api/sync";
import { useApiResource } from "../../hooks/useApiResource";
import { clearAuthToken } from "../../api/client";
import { NavLink, Outlet, useNavigate } from "react-router";
import { useSyncStatus } from "../../hooks/useSyncStatus";
import styles from "./AppShell.module.css";

const NAV_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/skills", label: "Skills" },
  { to: "/repositories", label: "Repos" },
  { to: "/recommendations", label: "Recs" },
  { to: "/profile", label: "Profile" },
];

export function AppShell() {
  const navigate = useNavigate();
  const { results, startSync } = useSyncStatus();
  const { data, loading, error, refetch } = useApiResource(getSelectedRepositories);
  const [repositoryId, setRepositoryId] = useState("");
  const [resource, setResource] = useState("issues");
  const repositories = data?.repositories ?? [];
  const selectedId = repositories.some((repo) => repo.id === repositoryId) ? repositoryId : "";
  const result = results[`${selectedId}:${resource}`];
  useEffect(() => {
    const update = () => refetch();
    window.addEventListener("aevor:repositories-changed", update);
    return () => window.removeEventListener("aevor:repositories-changed", update);
  }, [refetch]);

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <nav className={styles.nav}>
          <span className={styles.logo}>Aevor</span>
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive ? `${styles.link} ${styles.linkActive}` : styles.link
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={() => { clearAuthToken(); navigate("/", { replace: true }); }}>Sign out</button>
        <div className={styles.syncStatus}>
          <select aria-label="Repository to sync" value={selectedId} onChange={(e) => setRepositoryId(e.target.value)} disabled={loading}>
            <option value="">Select repository</option>
            {repositories.map((repo) => <option key={repo.id} value={repo.id}>{repo.full_name}</option>)}
          </select>
          <select aria-label="Sync resource" value={resource} onChange={(e) => setResource(e.target.value)}>
            {SYNC_RESOURCES.map((value) => <option key={value} value={value}>{value.replace("-", " ")}</option>)}
          </select>
          {error && <button onClick={() => refetch()}>Retry repository list</button>}
          {result?.status === "syncing" && <span role="status">Syncing…</span>}
          {result?.status === "error" && <span role="alert" className={styles.syncError}>{result.message}</span>}
          {result?.status === "success" && <span role="status">Synced {Number.isInteger(result.data?.synced) ? result.data.synced : "successfully"}</span>}
          <button className={styles.syncButton} onClick={() => startSync(selectedId, resource)} disabled={!selectedId || loading || result?.status === "syncing"}>
            Sync now
          </button>
        </div>
      </header>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}
