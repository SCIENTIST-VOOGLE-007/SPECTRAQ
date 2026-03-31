import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import GlassCard from "../components/GlassCard";
import HeatmapViewer from "../components/HeatmapViewer";
import RiskGauge from "../components/RiskGauge";

const CLASS_LABELS = {
  akiec: "Actinic Keratosis", bcc: "Basal Cell Carcinoma", bkl: "Benign Keratosis",
  df: "Dermatofibroma", mel: "Melanoma", nv: "Melanocytic Nevi", vasc: "Vascular Lesion",
};

function MetricCard({ label, value, sub, color = "#0EA5A0", delay = 0 }) {
  const [hov, setHov] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="metric-card" onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ flex: 1, minWidth: 100, borderColor: hov ? color : undefined }}>
      <div style={{ fontSize: 10, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1.2 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 800, color, marginTop: 5 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "#A8BCC8", marginTop: 3 }}>{sub}</div>}
    </motion.div>
  );
}

function ProbBar({ label, value, isTop, delay = 0 }) {
  const pct = (value * 100).toFixed(1);
  const [hov, setHov] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay }}
      style={{ marginBottom: 10, padding: "4px 6px", borderRadius: 8, background: hov ? "rgba(14,165,160,0.05)" : "transparent", transition: "background 0.2s" }}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
        <span style={{ color: isTop ? "#0B8580" : "#3D5166", fontWeight: isTop ? 700 : 400 }}>{CLASS_LABELS[label] || label}</span>
        <span style={{ color: isTop ? "#0EA5A0" : "#7A92A8", fontWeight: isTop ? 700 : 400 }}>{pct}%</span>
      </div>
      <div className="prob-bar-track">
        <div className="prob-bar-fill" style={{ width: pct + "%", background: isTop ? "linear-gradient(90deg,#0EA5A0,#5ECFCB)" : "rgba(14,165,160,0.25)" }} />
      </div>
    </motion.div>
  );
}

function EntropyBar({ value }) {
  const pct = Math.min(100, (value / 1.95) * 100);
  const color = value < 0.8 ? "#22C55E" : value < 1.4 ? "#F59E0B" : "#EF4444";
  const label = value < 0.8 ? "Low - decisive prediction" : value < 1.4 ? "Moderate - some uncertainty" : "High - uncertain, review recommended";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
        <span style={{ color: "#3D5166", fontWeight: 600 }}>Prediction Entropy</span>
        <span style={{ color, fontWeight: 700 }}>{value.toFixed(3)} nats</span>
      </div>
      <div className="prob-bar-track">
        <div className="prob-bar-fill" style={{ width: pct + "%", background: color }} />
      </div>
      <div style={{ fontSize: 11, color: "#7A92A8", marginTop: 4 }}>{label}</div>
    </div>
  );
}

export default function ClassicalDashboard() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreview] = useState(null);
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const upload = async () => {
    if (!file) return;
    try {
      setLoading(true); setError(""); setRes(null);
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await axios.post("http://localhost:8000/predict/classical", fd);
      setRes(data);
    } catch (e) {
      setError(e?.response?.data?.detail || e?.message || "Prediction failed");
    } finally { setLoading(false); }
  };

  const classNames = res?.class_names || ["akiec","bcc","bkl","df","mel","nv","vasc"];
  const topIdx = res ? res.probs.indexOf(Math.max(...res.probs)) : -1;

  return (
    <GlassCard title="Classical ML Prediction">
      <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ flex: "0 0 220px" }}>
          <div style={{ fontSize: 12, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8, fontWeight: 600 }}>Upload Image</div>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
          {previewUrl && (
            <motion.img key="preview" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              src={previewUrl} alt="Preview" className="upload-preview" style={{ marginTop: 12, maxHeight: 200 }} />
          )}
          <button onClick={upload} disabled={!file || loading} style={{ width: "100%", marginTop: 12, padding: "12px 0" }}>
            {loading ? "Analyzing..." : "Run Classical Prediction"}
          </button>
          {loading && <p style={{ color: "#0EA5A0", fontSize: 12, marginTop: 8, textAlign: "center" }}>Running MobileNetV2...</p>}
          {error && <p style={{ color: "#EF4444", marginTop: 8, fontSize: 13 }}>{error}</p>}
        </div>

        {res && (
          <motion.div key="results" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} style={{ flex: 1, minWidth: 300 }}>
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              style={{ background: "linear-gradient(135deg,rgba(14,165,160,0.1),rgba(94,207,203,0.08))", border: "1.5px solid rgba(14,165,160,0.25)", borderRadius: 16, padding: "16px 20px", marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1.2 }}>Predicted Diagnosis</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: "#0B8580", marginTop: 6 }}>{res.prediction}</div>
            </motion.div>

            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              <MetricCard label="Confidence" value={(res.confidence * 100).toFixed(1) + "%"} sub="Softmax probability" delay={0.05} />
              <MetricCard label="Margin" value={(res.margin * 100).toFixed(1) + "%"} sub="Top-2 gap" color="#5B6CF9" delay={0.1} />
              <MetricCard label="Risk Level" value={res.risk_level} color={res.risk_level === "Very High" ? "#EF4444" : res.risk_level === "High" ? "#F97316" : "#22C55E"} delay={0.15} />
            </div>

            <div style={{ background: "white", border: "1.5px solid rgba(14,165,160,0.15)", borderRadius: 16, padding: "12px 16px", marginBottom: 16, display: "flex", justifyContent: "center" }}>
              <RiskGauge riskLevel={res.risk_level} />
            </div>

            <div style={{ background: "white", border: "1.5px solid rgba(14,165,160,0.15)", borderRadius: 16, padding: "14px 18px", marginBottom: 16 }}>
              <EntropyBar value={res.entropy || 0} />
            </div>

            {res.top3_classes && (
              <div style={{ background: "white", border: "1.5px solid rgba(14,165,160,0.15)", borderRadius: 16, padding: "14px 18px", marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 12 }}>Top-3 Differential Diagnosis</div>
                {res.top3_classes.map((t, i) => (
                  <motion.div key={t.class} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < 2 ? "1px solid rgba(14,165,160,0.1)" : "none" }}>
                    <div>
                      <span style={{ fontSize: 11, color: "#A8BCC8", marginRight: 8 }}>#{i + 1}</span>
                      <span style={{ fontSize: 14, color: i === 0 ? "#0B8580" : "#3D5166", fontWeight: i === 0 ? 700 : 400 }}>{CLASS_LABELS[t.class] || t.class}</span>
                    </div>
                    <span style={{ fontSize: 15, fontWeight: 700, color: i === 0 ? "#0EA5A0" : "#7A92A8" }}>{(t.prob * 100).toFixed(1)}%</span>
                  </motion.div>
                ))}
              </div>
            )}

            <div style={{ background: "white", border: "1.5px solid rgba(14,165,160,0.15)", borderRadius: 16, padding: "14px 18px", marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 12 }}>Class Probability Distribution</div>
              {classNames.map((cls, i) => (
                <ProbBar key={cls} label={cls} value={res.probs[i] || 0} isTop={i === topIdx} delay={i * 0.04} />
              ))}
            </div>

            <div style={{ background: "rgba(14,165,160,0.04)", border: "1.5px solid rgba(14,165,160,0.15)", borderRadius: 16, padding: "14px 18px", marginBottom: 16, fontSize: 13, color: "#3D5166", lineHeight: 1.7 }}>
              <div style={{ fontSize: 11, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 8 }}>Clinical Explanation</div>
              {res.explanation}
            </div>

            <div style={{ background: "white", border: "1.5px solid rgba(14,165,160,0.15)", borderRadius: 16, padding: "14px 18px" }}>
              <div style={{ fontSize: 11, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 10 }}>Grad-CAM Heatmap</div>
              <HeatmapViewer url={res.heatmap_url} />
            </div>
          </motion.div>
        )}
      </div>
    </GlassCard>
  );
}
