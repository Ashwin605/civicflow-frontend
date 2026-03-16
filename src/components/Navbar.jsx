import { NavLink } from "react-router-dom";
import styles from "./Navbar.module.css";

export default function Navbar() {
  return (
    <nav className={styles.nav}>
      <div className={styles.brand}>
        <span className={styles.logo}>CF</span>
        <span className={styles.name}>CivicFlow</span>
      </div>
      <div className={styles.links}>
        <NavLink to="/"          className={({ isActive }) => isActive ? styles.active : ""}>Map</NavLink>
        <NavLink to="/report"    className={({ isActive }) => isActive ? styles.active : ""}>Report Issue</NavLink>
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? styles.active : ""}>Dashboard</NavLink>
      </div>
    </nav>
  );
}
