import { Link, useLocation } from "react-router-dom";

const links = [
  ["/",           "Home"],
  ["/dataset",    "Dataset"],
  ["/classical",  "Classical"],
  ["/quantum",    "Quantum"],
  ["/comparison", "Comparison"],
  ["/analytics",  "Analytics"],
  ["/history",    "History"],
];

export default function Navbar() {
  const { pathname } = useLocation();
  const token = localStorage.getItem("token");

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{
          width: 28, height: 28, borderRadius: "50%",
          background: "linear-gradient(135deg,#0EA5A0,#6366F1)",
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, color: "white", fontWeight: 800,
          boxShadow: "0 2px 8px rgba(14,165,160,0.30)",
          flexShrink: 0,
        }}>S</span>
        SpectraQ
      </Link>

      <div className="nav-links">
        {links.map(([to, label]) => (
          <Link
            key={to}
            to={to}
            className={pathname === to ? "active" : ""}
          >
            {label}
          </Link>
        ))}

        <div style={{ width: 1, height: 18, background: "rgba(14,165,160,0.20)", margin: "0 6px" }} />

        {token ? (
          <button
            onClick={() => { localStorage.removeItem("token"); window.location.reload(); }}
            style={{
              padding: "6px 16px", fontSize: 13, borderRadius: 8,
              background: "rgba(239,68,68,0.08)",
              border: "1.5px solid rgba(239,68,68,0.28)",
              color: "#EF4444",
              boxShadow: "none",
            }}
          >
            Logout
          </button>
        ) : (
          <>
            <Link to="/login" className={pathname === "/login" ? "active" : ""}>Login</Link>
            <Link
              to="/signup"
              style={{
                background: "linear-gradient(135deg,#0EA5A0,#0B8580)",
                color: "white",
                padding: "6px 16px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                textDecoration: "none",
                boxShadow: "0 2px 8px rgba(14,165,160,0.30)",
                transition: "all 0.2s ease",
              }}
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
