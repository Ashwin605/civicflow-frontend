import { useEffect, useState } from "react";
import { getDashboard } from "../api";
import styles from "./Dashboard.module.css";

function StatCard({ label, value, color }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statValue} style={{ color }}>{value}</div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  );
}

function ProgressBar({ rate, color }) {
  return (
    <div className={styles.progressTrack}>
      <div
        className={styles.progressFill}
        style={{ width: `${rate}%`, background: color }}
      />
    </div>
  );
}

function rateColor(rate) {
  if (rate >= 75) return "#6BBF6F";
  if (rate >= 45) return "#C9A84C";
  return "#C0392B";
}

export default function Dashboard() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    getDashboard()
      .then((res) => setData(res.data))
      .catch(() => setError("Failed to load dashboard data. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.center}>Loading dashboard…</div>;
  if (error)   return <div className={styles.center} style={{ color:"#e87c74" }}>{error}</div>;

  const { summary, active_clusters, wards } = data;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Municipal Dashboard</h1>
        <p>Live overview of civic and water reports across all wards</p>
      </div>

      {/* Summary stats */}
      <div className={styles.statsRow}>
        <StatCard label="Total Reports"    value={summary.total}       color="var(--cream)" />
        <StatCard label="Open"             value={summary.open}        color="#C0392B" />
        <StatCard label="In Progress"      value={summary.in_progress} color="#E67E22" />
        <StatCard label="Resolved"         value={summary.resolved}    color="#6BBF6F" />
        <StatCard label="Active Clusters"  value={active_clusters}     color="#C9A84C" />
        <StatCard label="Water Reports"    value={summary.water}       color="#C0392B" />
      </div>

      {/* Active cluster alert */}
      {active_clusters > 0 && (
        <div className={styles.clusterAlert}>
          <span className={styles.alertIcon}>⚠</span>
          <span>
            <strong>{active_clusters} active cluster{active_clusters > 1 ? "s" : ""}</strong>
            {" detected in the last 24 hours. Immediate field inspection recommended."}
          </span>
        </div>
      )}

      {/* Ward leaderboard */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Ward Resolution Leaderboard</h2>
        <div className={styles.wardList}>
          {wards.map((ward, i) => {
            const rate  = Number(ward.resolution_rate);
            const color = rateColor(rate);
            return (
              <div key={ward.name} className={styles.wardRow}>
                <div className={styles.wardRank}>#{i + 1}</div>
                <div className={styles.wardInfo}>
                  <div className={styles.wardName}>{ward.name}</div>
                  <ProgressBar rate={rate} color={color} />
                </div>
                <div className={styles.wardStats}>
                  <span className={styles.wardResolved}>
                    {ward.resolved}/{ward.total_reports} resolved
                  </span>
                  <span className={styles.wardRate} style={{ color }}>
                    {rate}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Issue type breakdown */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Issue Type Breakdown</h2>
        <div className={styles.breakdown}>
          {[
            { label:"Water Issues", val: summary.water, total: summary.total, color:"#C0392B" },
            { label:"Civic Issues", val: summary.civic, total: summary.total, color:"#E67E22" },
          ].map((item) => {
            const pct = summary.total > 0 ? Math.round((item.val / summary.total) * 100) : 0;
            return (
              <div key={item.label} className={styles.breakdownRow}>
                <span className={styles.breakdownLabel}>{item.label}</span>
                <ProgressBar rate={pct} color={item.color} />
                <span className={styles.breakdownVal} style={{ color: item.color }}>
                  {item.val} ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
