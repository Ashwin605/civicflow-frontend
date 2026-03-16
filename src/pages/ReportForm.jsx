import { useState, useCallback } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import { createReport } from "../api";
import styles from "./ReportForm.module.css";

/* Fix default Leaflet marker icon path broken by Vite bundling */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const WATER_SUBTYPES = ["Odor / Discoloration", "Low Pressure", "Pipe Leakage", "Contamination Suspected", "No Water Supply"];
const CIVIC_SUBTYPES = ["Pothole", "Broken Streetlight", "Open Drain", "Garbage Not Collected", "Damaged Road", "Fallen Tree"];

const WARDS = [
  "Ward 4 — Peddapuram",
  "Ward 7 — Rajahmundry",
  "Ward 12 — Kakinada",
  "Other",
];

/* Click handler inside the map to drop pin */
function PinPicker({ onPick }) {
  useMapEvents({
    click(e) { onPick(e.latlng); },
  });
  return null;
}

const INIT = {
  issue_type:  "water",
  sub_type:    "",
  description: "",
  location:    "",
  ward:        "",
};

export default function ReportForm() {
  const [form,     setForm]     = useState(INIT);
  const [latlng,   setLatlng]   = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [success,  setSuccess]  = useState(false);
  const [error,    setError]    = useState("");
  const navigate = useNavigate();

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const subTypes = form.issue_type === "water" ? WATER_SUBTYPES : CIVIC_SUBTYPES;

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setError("");

    if (!latlng) { setError("Please click on the map to pin the issue location."); return; }
    if (!form.sub_type) { setError("Please select an issue type."); return; }

    setSubmitting(true);
    try {
      await createReport({
        ...form,
        latitude:  latlng.lat,
        longitude: latlng.lng,
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.error || "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }, [form, latlng]);

  if (success) {
    return (
      <div className={styles.successWrapper}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>✓</div>
          <h2>Report Submitted!</h2>
          <p>Your report has been recorded and is visible on the live map.</p>
          <p className={styles.note}>
            If 3 or more similar issues are reported in your area within 24 hours,
            a public alert will be triggered automatically.
          </p>
          <div className={styles.successBtns}>
            <button className={styles.btnPrimary} onClick={() => navigate("/")}>
              View on Map
            </button>
            <button className={styles.btnSecondary} onClick={() => { setSuccess(false); setForm(INIT); setLatlng(null); }}>
              Submit Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Left: Form */}
      <div className={styles.formPanel}>
        <h1 className={styles.heading}>Report an Issue</h1>
        <p className={styles.sub}>
          Help your community by reporting civic or water safety issues.
          Your report is instantly visible on the public map.
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Issue type toggle */}
          <div className={styles.field}>
            <label className={styles.label}>Issue Category</label>
            <div className={styles.typeToggle}>
              {["water", "civic"].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`${styles.typeBtn} ${form.issue_type === t ? styles.typeBtnActive : ""}`}
                  style={form.issue_type === t
                    ? { background: t === "water" ? "#C0392B" : "#E67E22", borderColor: "transparent", color: "#fff" }
                    : {}}
                  onClick={() => { set("issue_type", t); set("sub_type", ""); }}
                >
                  {t === "water" ? "💧 Water Issue" : "🏙 Civic Issue"}
                </button>
              ))}
            </div>
          </div>

          {/* Sub-type */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="sub_type">Specific Problem <span className={styles.req}>*</span></label>
            <select
              id="sub_type"
              className={styles.input}
              value={form.sub_type}
              onChange={(e) => set("sub_type", e.target.value)}
              required
            >
              <option value="">Select problem type…</option>
              {subTypes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="description">Description</label>
            <textarea
              id="description"
              className={styles.input}
              rows={3}
              placeholder="Describe the issue in detail…"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>

          {/* Location text */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="location">Nearby Landmark / Address</label>
            <input
              id="location"
              className={styles.input}
              type="text"
              placeholder="e.g. Near RTC Bus Stand, Rajahmundry"
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
            />
          </div>

          {/* Ward */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="ward">Ward</label>
            <select
              id="ward"
              className={styles.input}
              value={form.ward}
              onChange={(e) => set("ward", e.target.value)}
            >
              <option value="">Select ward…</option>
              {WARDS.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>

          {/* Pin status */}
          <div className={styles.pinStatus}>
            {latlng ? (
              <span className={styles.pinSet}>
                ✓ Pin set — {latlng.lat.toFixed(5)}, {latlng.lng.toFixed(5)}
              </span>
            ) : (
              <span className={styles.pinUnset}>← Click on the map to pin the exact location</span>
            )}
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={submitting}
          >
            {submitting ? "Submitting…" : "Submit Report"}
          </button>
        </form>
      </div>

      {/* Right: Map picker */}
      <div className={styles.mapPanel}>
        <div className={styles.mapLabel}>Click anywhere to pin the exact location</div>
        <MapContainer
          center={[17.0, 81.8]}
          zoom={13}
          className={styles.map}
        >
          <TileLayer
            attribution='&copy; <a href="https://openstreetmap.org">OSM</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <PinPicker onPick={setLatlng} />
          {latlng && <Marker position={latlng} />}
        </MapContainer>
      </div>
    </div>
  );
}
