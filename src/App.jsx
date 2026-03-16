import { Routes, Route, Navigate } from "react-router-dom";
import Navbar        from "./components/Navbar";
import MapView       from "./pages/MapView";
import ReportForm    from "./pages/ReportForm";
import Dashboard     from "./pages/Dashboard";

export default function App() {
  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <Navbar />
      <main style={{ flex:1, overflow:"hidden" }}>
        <Routes>
          <Route path="/"          element={<MapView />} />
          <Route path="/report"    element={<ReportForm />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*"          element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}
