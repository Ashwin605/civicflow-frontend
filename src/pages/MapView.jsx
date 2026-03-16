import { useEffect, useState, useCallback } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Circle, useMap } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import { getReports, getClusters } from "../api";
import AlertBanner from "../components/AlertBanner";
import styles from "./MapView.module.css";

const PIN_COLORS = {
  water:   { open: "#C0392B", in_progress: "#E67E22" },
  civic:   { open: "#E67E22", in_progress: "#C9A84C" },
  resolved: "#6BBF6F",
};

function color(report) {
  if (report.status === "resolved") return PIN_COLORS.resolved;
  return (PIN_COLORS[report.issue_type] || {})[report.status] || "#999";
}

/* Auto-fit map to markers */
function FitBounds({ reports }) {
  const map = useMap();
  useEffect(() => {
    if (!reports.length) return;
    const bounds = reports.map((r) => [r.latitude, r.longitude]);
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }, [reports, map]);
  return null;
}

export default function MapView() {
  const [reports,  setReports]  = useState([]);
  const [clusters, setClusters] = useState([]);
  const [filter,   setFilter]   = useState("all"); // all | water | civic
  const [loading,  setLoading]  = useState(true);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    try {
      const [rRes, cRes] = await Promise.all([getReports(), getClusters()]);
      setReports(rRes.data);
      setClusters(cRes.data);
    } catch (err) {
      console.error("Failed to load map data", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 30_000); // refresh every 30s
    return () => clearInterval(id);
  }, [load]);

  const visible = reports.filter(
    (r) => filter === "all" || r.issue_type === filter
  );

  return (
    <div className={styles.wrapper}>
      <AlertBanner clusters={clusters} />

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          {["all", "water", "civic"].map((f) => (
            <button
              key={f}
              className={`${styles.pill} ${filter === f ? styles.active : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All Issues" : f === "water" ? "💧 Water" : "🏙 Civic"}
            </button>
          ))}
        </div>
        <div className={styles.legend}>
          <span className={styles.dot} style={{ background: "#C0392B" }} /> Water
          <span className={styles.dot} style={{ background: "#E67E22" }} /> Civic
          <span className={styles.dot} style={{ background: "#6BBF6F" }} /> Resolved
        </div>
        <button className={styles.reportBtn} onClick={() => navigate("/report")}>
          + Report Issue
        </button>
      </div>

      {/* Map */}
      {loading ? (
        <div className={styles.loading}>Loading map…</div>
      ) : (
        <MapContainer
          center={[17.0, 81.8]}
          zoom={12}
          className={styles.map}
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://openstreetmap.org">OSM</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Cluster radius rings */}
          {clusters.map((c) => (
            <Circle
              key={c.id}
              center={[c.center_lat, c.center_lng]}
              radius={500}
              pathOptions={{
                color:       c.issue_type === "water" ? "#C0392B" : "#E67E22",
                fillColor:   c.issue_type === "water" ? "#C0392B" : "#E67E22",
                fillOpacity: 0.1,
                weight:      1.5,
                dashArray:   "6 4",
              }}
            />
          ))}

          {/* Report pins */}
          {visible.map((r) => (
            <CircleMarker
              key={r.id}
              center={[r.latitude, r.longitude]}
              radius={8}
              pathOptions={{
                color:       color(r),
                fillColor:   color(r),
                fillOpacity: 0.85,
                weight:      2,
              }}
            >
              <Popup className={styles.popup}>
                <div className={styles.popupContent}>
                  <span
                    className={styles.badge}
                    style={{ background: r.issue_type === "water" ? "#C0392B" : "#E67E22" }}
                  >
                    {r.issue_type === "water" ? "💧 Water" : "🏙 Civic"}
                  </span>
                  <strong>{r.sub_type}</strong>
                  {r.description && <p>{r.description}</p>}
                  {r.location && <p className={styles.loc}>📍 {r.location}</p>}
                  <span className={styles.time}>
                    {new Date(r.created_at).toLocaleString("en-IN", {
                      dateStyle: "medium", timeStyle: "short",
                    })}
                  </span>
                  <span
                    className={styles.status}
                    style={{
                      background:
                        r.status === "resolved" ? "#6BBF6F22" :
                        r.status === "in_progress" ? "#E67E2222" : "#C0392B22",
                      color:
                        r.status === "resolved" ? "#3D8B47" :
                        r.status === "in_progress" ? "#E67E22" : "#C0392B",
                    }}
                  >
                    {r.status.replace("_", " ")}
                  </span>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          <FitBounds reports={visible} />
        </MapContainer>
      )}

      {/* Stats footer */}
      <div className={styles.footer}>
        <span>{reports.length} active reports</span>
        <span>{clusters.length} cluster{clusters.length !== 1 ? "s" : ""} detected</span>
        <span>Auto-refreshes every 30 s</span>
      </div>
    </div>
  );
}
