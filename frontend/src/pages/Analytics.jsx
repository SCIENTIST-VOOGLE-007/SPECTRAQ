import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import GlassCard from "../components/GlassCard";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer,
} from "recharts";

const RISK_COLORS = {
  "Very Low":  "#10B981",
  "Low":       "#84CC16",
  "Medium":    "#F59E0B",
  "High":      "#F97316",
  "Very High": "#EF4444",
};

const TOOLTIP_STYLE = {
  background: "#fff",
  border: "1.5px solid rgba(14,165,160,0.20)",
  borderRadius: 10,
  color: "#0F172A",
  boxShadow: "0 4px 16px rgba(15,23,42,0.10)",
};

function StatBox({ label, value, sub, color = "#0EA5A0", delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="metric-card hover-lift"
      style={{ flex: 1, minWidth: 130 }}
    >
      <div style={{ fontSize: 10, color: "#64748B", textTransform: "uppercase", letterSpacing: 1.2 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color, marginTop: 6 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 4 }}>{sub}</div>}
    </motion.div>
  );
}

const cardStyle = {
  background: "white",
  border: "1.5px solid rgba(14,165,160,0.12)",
  borderRadius: 14,
  padding: "16px 18px",
  marginBottom: 20,
};

const sectionLabel = {
  fontSize: 11,
  color: "#64748B",
  textTransform: "uppercase",
  letterSpacing: 1.2,
  marginBottom: 14,
  fontWeight: 600,
};

export default function Analytics() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("http://localhost:8000/analytics")
      .then(({ data }) => setData(data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <GlassCard title="Analytics Dashboard">
      <p style={{ color: "#64748B" }}>Loading analytics…</p>
    </GlassCard>
  );
  if (!data) return (
    <GlassCard title="Analytics Dashboard">
      <p style={{ color: "#EF4444" }}>Failed to load analytics.</p>
    </GlassCard>
  );

  const accuracyTrend = data.accuracy_trend.map((v, i) => ({
    epoch: `E${i + 1}`,
    Classical: +(v * 100).toFixed(1),
    Quantum:   +((data.quantum_accuracy_trend[i] || 0) * 100).toFixed(1),
  }));

  const lossTrend = data.loss_trend.map((v, i) => ({
    epoch: `E${i + 1}`,
    Loss: +v.toFixed(3),
  }));

  const riskDist  = Object.entries(data.risk_distribution || {}).map(([k, v]) => ({ name: k, value: v }));
  const hasRisk   = riskDist.some((r) => r.value > 0);
  const modelCounts = [
    { name: "Classical", value: data.model_counts?.classical || 0 },
    { name: "Quantum",   value: data.model_counts?.quantum   || 0 },
  ];

  return (
    <GlassCard title="Analytics Dashboard">
      {/* Summary stats */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
        <StatBox label="Total Predictions" value={data.total_predictions || 0} color="#0F172A" delay={0} />
        <StatBox label="Classical Avg Conf." value={`${((data.avg_confidence?.classical || 0) * 100).toFixed(1)}%`} color="#0EA5A0" delay={0.05} />
        <StatBox label="Quantum Avg Conf."   value={`${((data.avg_confidence?.quantum   || 0) * 100).toFixed(1)}%`} color="#6366F1" delay={0.10} />
        <StatBox label="Classical Runs" value={data.model_counts?.classical || 0} color="#0EA5A0" delay={0.15} />
        <StatBox label="Quantum Runs"   value={data.model_counts?.quantum   || 0} color="#6366F1" delay={0.20} />
      </div>

      {/* Accuracy trend */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={cardStyle}>
        <div style={sectionLabel}>Model Accuracy Trend (Training)</div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={accuracyTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(14,165,160,0.10)" />
            <XAxis dataKey="epoch" stroke="#94A3B8" tick={{ fontSize: 12 }} />
            <YAxis stroke="#94A3B8" domain={[50, 100]} unit="%" tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Legend />
            <Line type="monotone" dataKey="Classical" stroke="#0EA5A0" strokeWidth={2.5} dot={{ r: 4, fill: "#0EA5A0" }} />
            <Line type="monotone" dataKey="Quantum"   stroke="#6366F1" strokeWidth={2.5} dot={{ r: 4, fill: "#6366F1" }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Loss trend */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={cardStyle}>
        <div style={sectionLabel}>Training Loss Trend</div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={lossTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(14,165,160,0.10)" />
            <XAxis dataKey="epoch" stroke="#94A3B8" tick={{ fontSize: 12 }} />
            <YAxis stroke="#94A3B8" tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Line type="monotone" dataKey="Loss" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 4, fill: "#F59E0B" }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
        {/* Risk distribution */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ ...cardStyle, flex: 1, minWidth: 220, marginBottom: 0 }}>
          <div style={sectionLabel}>Risk Distribution</div>
          {hasRisk ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={riskDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}
                  label={({ name, value }) => value > 0 ? `${name}: ${value}` : ""}>
                  {riskDist.map((entry) => (
                    <Cell key={entry.name} fill={RISK_COLORS[entry.name] || "#94A3B8"} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: "#94A3B8", fontSize: 13, textAlign: "center", marginTop: 40 }}>No predictions yet</p>
          )}
        </motion.div>

        {/* Model usage */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          style={{ ...cardStyle, flex: 1, minWidth: 220, marginBottom: 0 }}>
          <div style={sectionLabel}>Model Usage</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={modelCounts}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(14,165,160,0.10)" />
              <XAxis dataKey="name" stroke="#94A3B8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94A3B8" allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                <Cell fill="#0EA5A0" />
                <Cell fill="#6366F1" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent predictions table */}
      {data.recent_predictions?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={cardStyle}>
          <div style={sectionLabel}>Recent Predictions</div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: "1.5px solid rgba(14,165,160,0.12)" }}>
                  {["Model", "Prediction", "Confidence", "Risk", "Time"].map((h) => (
                    <th key={h} style={{ padding: "8px 10px", color: "#64748B", textAlign: "left", fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.recent_predictions.map((p, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid rgba(14,165,160,0.07)", background: i % 2 === 0 ? "transparent" : "rgba(14,165,160,0.02)" }}>
                    <td style={{ padding: "8px 10px" }}>
                      <span style={{
                        padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 600,
                        background: p.model_type === "quantum" ? "rgba(99,102,241,0.10)" : "rgba(14,165,160,0.10)",
                        color:      p.model_type === "quantum" ? "#6366F1"               : "#0EA5A0",
                      }}>{p.model_type}</span>
                    </td>
                    <td style={{ padding: "8px 10px", color: "#0F172A", fontWeight: 500 }}>{p.prediction}</td>
                    <td style={{ padding: "8px 10px", color: "#334155" }}>{(p.confidence * 100).toFixed(1)}%</td>
                    <td style={{ padding: "8px 10px", color: RISK_COLORS[p.risk_level] || "#64748B", fontWeight: 600 }}>{p.risk_level}</td>
                    <td style={{ padding: "8px 10px", color: "#94A3B8", fontSize: 11 }}>
                      {p.created_at ? new Date(p.created_at).toLocaleString() : "—"}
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
