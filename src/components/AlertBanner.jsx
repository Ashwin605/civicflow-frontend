import styles from "./AlertBanner.module.css";

export default function AlertBanner({ clusters }) {
  if (!clusters || clusters.length === 0) return null;

  const latest = clusters[0];
  const count  = clusters.length;

  return (
    <div className={styles.banner}>
      <span className={styles.icon}>⚠</span>
      <span className={styles.text}>
        <strong>{count} active cluster{count > 1 ? "s" : ""}</strong>
        {" — "}
        {latest.report_count} {latest.issue_type} reports clustered near {
          `${latest.center_lat.toFixed(4)}, ${latest.center_lng.toFixed(4)}`
        } in the last 24 hrs.
        {latest.issue_type === "water" && " Avoid tap water in affected area."}
      </span>
    </div>
  );
}
