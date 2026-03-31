import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import GlassCard from "../components/GlassCard";

const RISK_COLOR = {
  "Very Low":  "#10B981",
  "Low":       "#84CC16",
  "Medium":    "#F59E0B",
  "High":      "#F97316",
  "Very High": "#EF4444",
};

export default function History() {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("all");

  const load = () => {
    setLoading(true);
    axios.get("http://localhost:8000/history")
      .then((r) => setItems(r.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === "all" ? items : items.filter((i) => i.model_type === filter);

  const filterBtn = (f) => ({
    padding: "5px 16px",
    borderRadius: 20,
    fontSize: 13,
    cursor: "pointer",
    background: filter === f
      ? "linear-gradient(135deg,#0EA5A0,#0B8580)"
      : "rgba(14,165,160,0.07)",
    color:  filter === f ? "#fff" : "#334155",
    border: filter === f ? "none" : "1.5px solid rgba(14,165,160,0.18)",
    fontWeight: filter === f ? 600 : 500,
    boxShadow: filter === f ? "0 2px 8px rgba(14,165,160,0.25)" : "none",
    transition: "all 0.2s ease",
  });

  return (
    <GlassCard title="Prediction History">
      {/* Filter bar */}
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 20, flexWrap: "wrap" }}>
        <span style={{ color: "#64748B", fontSize: 13, fontWeight: 500 }}>Filter:</span>
        {["all", "classical", "quantum"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={filterBtn(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
        <button
          onClick={load}
          style={{
            marginLeft: "auto", padding: "5px 14px", borderRadius: 20, fontSize: 13,
            background: "rgba(14,165,160,0.07)", color: "#334155",
            border: "1.5px solid rgba(14,165,160,0.18)", boxShadow: "none",
          }}
        >
          ↻ Refresh
        </button>
        <span style={{ color: "#94A3B8", fontSize: 12 }}>
          {filtered.length} record{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {loading && (
        <p style={{ color: "#64748B", textAlign: "center", padding: 20 }}>Loading history…</p>
      )}

      {!loading && filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px 20px", color: "#94A3B8" }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>📋</div>
          <p>No prediction history yet. Run a prediction to see it here.</p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: "1.5px solid rgba(14,165,160,0.14)" }}>
                  {["#", "Model", "Prediction", "Confidence", "Risk Level", "File", "Timestamp"].map((h) => (
                    <th key={h} style={{
                      padding: "10px 12px", color: "#64748B",
                      textAlign: "left", fontWeight: 600, whiteSpace: "nowrap",
                      fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8,
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, i) => (
                  <tr
                    key={item._id || i}
                    style={{
                      borderBottom: "1px solid rgba(14,165,160,0.07)",
                      background: i % 2 === 0 ? "transparent" : "rgba(14,165,160,0.02)",
                      transition: "background 0.15s ease",
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "rgba(14,165,160,0.05)"}
                    onMouseLeave={(e) => e.currentTarget.style.background = i % 2 === 0 ? "transparent" : "rgba(14,165,160,0.02)"}
                  >
                    <td style={{ padding: "9px 12px", color: "#94A3B8" }}>{i + 1}</td>
                    <td style={{ padding: "9px 12px" }}>
                      <span style={{
                        padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 600,
                        background: item.model_type === "quantum" ? "rgba(99,102,241,0.10)" : "rgba(14,165,160,0.10)",
                        color:      item.model_type === "quantum" ? "#6366F1"               : "#0EA5A0",
                      }}>{item.model_type || "—"}</span>
                    </td>
                    <td style={{ padding: "9px 12px", color: "#0F172A", fontWeight: 500 }}>{item.prediction || "—"}</td>
                    <td style={{ padding: "9px 12px", color: "#334155" }}>
                      {item.confidence != null ? `${(item.confidence * 100).toFixed(1)}%` : "—"}
                    </td>
                    <td style={{ padding: "9px 12px" }}>
                      <span style={{ color: RISK_COLOR[item.risk_level] || "#64748B", fontWeight: 600 }}>
                        {item.risk_level || "—"}
                      </span>
                    </td>
                    <td style={{
                      padding: "9px 12px", color: "#94A3B8", fontSize: 11,
                      maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {item.filename || "—"}
                    </td>
                    <td style={{ padding: "9px 12px", color: "#94A3B8", fontSize: 11, whiteSpace: "nowrap" }}>
                      {item.created_at ? new Date(item.created_at).toLocaleString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </GlassCard>
  );
}
