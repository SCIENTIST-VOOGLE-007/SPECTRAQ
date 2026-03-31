import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import GlassCard from "../components/GlassCard";
import HeatmapViewer from "../components/HeatmapViewer";
import RiskGauge from "../components/RiskGauge";

const CLASS_LABELS = {
  akiec: "Actinic Keratosis", bcc: "Basal Cell Carcinoma", bkl: "Benign Keratosis",
  df: "Dermatofibroma", mel: "Melanoma", nv: "Melanocytic Nevi", vasc: "Vascular Lesion",
};

// AnimatePresence is used below for results reveal

const VERDICT_META = {
  strong_agreement:    { icon: "checkmark", color: "#22C55E", bg: "rgba(34,197,94,0.08)",  label: "Strong Agreement" },
  weak_agreement:      { icon: "warning",   color: "#F59E0B", bg: "rgba(245,158,11,0.08)", label: "Weak Agreement" },
  classical_preferred: { icon: "classical", color: "#0EA5A0", bg: "rgba(14,165,160,0.08)", label: "Classical ML Preferred" },
  quantum_preferred:   { icon: "quantum",   color: "#5B6CF9", bg: "rgba(91,108,249,0.08)", label: "Quantum ML Preferred" },
};

function MetricRow({ label, value, tooltip, highlight }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: 8, background: hov ? "rgba(14,165,160,0.04)" : "transparent", transition: "background 0.2s", borderBottom: "1px solid rgba(14,165,160,0.08)" }}>
      <div>
        <span style={{ fontSize: 13, color: "#3D5166" }}>{label}</span>
        {tooltip && <span style={{ fontSize: 10, color: "#A8BCC8", marginLeft: 6 }}>{tooltip}</span>}
      </div>
      <span style={{ fontSize: 14, fontWeight: 700, color: highlight || "#1A2332" }}>{value}</span>
    </div>
  );
}

function ProbBar({ label, value, color }) {
  const pct = (value * 100).toFixed(1);
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
        <span style={{ color: "#3D5166" }}>{CLASS_LABELS[label] || label}</span>
        <span style={{ color, fontWeight: 600 }}>{pct}%</span>
      </div>
      <div className="prob-bar-track">
        <div className="prob-bar-fill" style={{ width: pct + "%", background: color }} />
      </div>
    </div>
  );
}

function ModelPanel({ title, data, classNames, color, topIdx }) {
  if (!data) return null;
  return (
    <div style={{ flex: 1, minWidth: 260 }}>
      <div style={{ background: color + "12", border: "1.5px solid " + color + "44", borderRadius: 16, padding: "14px 18px", marginBottom: 14 }}>
        <div style={{ fontSize: 11, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1.2 }}>{title}</div>
        <div style={{ fontSize: 22, fontWeight: 800, color: "#1A2332", marginTop: 6 }}>{data.prediction}</div>
        <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
          <div><div style={{ fontSize: 10, color: "#7A92A8" }}>CONFIDENCE</div><div style={{ fontSize: 17, fontWeight: 700, color }}>{(data.confidence * 100).toFixed(1)}%</div></div>
          {data.quantum_confidence > 0 && (
            <div><div style={{ fontSize: 10, color: "#7A92A8" }}>QUANTUM CONF.</div><div style={{ fontSize: 17, fontWeight: 700, color }}>{(data.quantum_confidence * 100).toFixed(1)}%</div></div>
          )}
          <div><div style={{ fontSize: 10, color: "#7A92A8" }}>MARGIN</div><div style={{ fontSize: 17, fontWeight: 700, color }}>{data.margin != null ? (data.margin * 100).toFixed(1) + "%" : "-"}</div></div>
          <div><div style={{ fontSize: 10, color: "#7A92A8" }}>ENTROPY</div><div style={{ fontSize: 17, fontWeight: 700, color }}>{data.entropy != null ? data.entropy.toFixed(3) : "-"}</div></div>
        </div>
      </div>
      <div style={{ background: "white", border: "1.5px solid rgba(14,165,160,0.12)", borderRadius: 14, padding: "12px 16px", marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Class Probabilities</div>
        {classNames.map((cls, i) => (
          <ProbBar key={cls} label={cls} value={data.probs[i] || 0} color={i === topIdx ? color : "rgba(14,165,160,0.25)"} />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
        <RiskGauge riskLevel={data.risk_level} />
      </div>
      {data.heatmap_url && (
        <div style={{ background: "white", border: "1.5px solid rgba(14,165,160,0.12)", borderRadius: 14, padding: "12px 16px" }}>
          <div style={{ fontSize: 11, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Grad-CAM</div>
          <HeatmapViewer url={data.heatmap_url} />
        </div>
      )}
    </div>
  );
}

export default function Comparison() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = (e) => {
    const f = e.target.files[0];
    setFile(f);
    if (f) setPreviewUrl(URL.createObjectURL(f));
  };

  const compare = async () => {
    if (!file) return;
    try {
      setLoading(true); setError(""); setRes(null);
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await axios.post("http://localhost:8000/comparison", fd);
      setRes(data);
    } catch (e) {
      setError(e?.response?.data?.detail || e?.message || "Comparison failed");
    } finally { setLoading(false); }
  };

  const classNames = res?.class_names || ["akiec","bcc","bkl","df","mel","nv","vasc"];
  const cTopIdx = res ? res.classical.probs.indexOf(Math.max(...res.classical.probs)) : -1;
  const qTopIdx = res ? res.quantum.probs.indexOf(Math.max(...res.quantum.probs)) : -1;
  const m = res?.metrics;
  const vm = m ? (VERDICT_META[m.verdict] || VERDICT_META.weak_agreement) : null;

  return (
    <GlassCard title="Quantum vs Classical Comparison">
      <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 24, flexWrap: "wrap" }}>
        {previewUrl && (
          <motion.img initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            src={previewUrl} alt="Preview" style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 12, border: "2px solid rgba(14,165,160,0.2)" }} />
        )}
        <div>
          <input type="file" accept="image/*" onChange={handleFile} style={{ marginBottom: 10, display: "block" }} />
          <button onClick={compare} disabled={!file || loading} style={{ padding: "11px 28px" }}>
            {loading ? "Comparing..." : "Run Comparison"}
          </button>
        </div>
        {loading && <p style={{ color: "#0EA5A0", fontSize: 13 }}>Running both models - quantum may take a moment...</p>}
        {error && <p style={{ color: "#EF4444", fontSize: 13 }}>{error}</p>}
      </div>

      <AnimatePresence>
        {res && m && (
          <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
              style={{ background: vm.bg, border: "2px solid " + vm.color + "55", borderRadius: 18, padding: "20px 24px", marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: vm.color + "22", border: "2px solid " + vm.color + "55", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                  {m.verdict === "strong_agreement" ? "✅" : m.verdict === "weak_agreement" ? "⚠️" : m.verdict === "classical_preferred" ? "🔬" : "⚛"}
                </div>
                <div>
                  <div style={{ fontSize: 11, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1.2 }}>Verdict</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: vm.color }}>{vm.label}</div>
                </div>
                {m.recommended_model !== "both" && (
                  <div style={{ marginLeft: "auto", background: vm.color + "18", border: "1.5px solid " + vm.color + "44", borderRadius: 12, padding: "8px 18px", textAlign: "center" }}>
                    <div style={{ fontSize: 10, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1 }}>Recommended</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: vm.color, textTransform: "capitalize" }}>{m.recommended_model} ML</div>
                  </div>
                )}
              </div>
              <p style={{ fontSize: 13, color: "#3D5166", lineHeight: 1.7, margin: 0 }}>{m.verdict_text}</p>
            </motion.div>

            <div style={{ background: "white", border: "1.5px solid rgba(14,165,160,0.15)", borderRadius: 16, padding: "16px 20px", marginBottom: 24 }}>
              <div style={{ fontSize: 12, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 6, fontWeight: 600 }}>Evaluation Metrics</div>
              <div style={{ fontSize: 11, color: "#A8BCC8", marginBottom: 14 }}>KL divergence, Jensen-Shannon divergence, Bhattacharyya coefficient, Shannon entropy</div>
              <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
                {[
                  { label: "Classical Score", value: m.classical_score.toFixed(4), color: "#0EA5A0" },
                  { label: "Quantum Score",   value: m.quantum_score.toFixed(4),   color: "#5B6CF9" },
                  { label: "Agreement",       value: (m.agreement_score * 100).toFixed(1) + "%", color: vm.color },
                ].map(({ label, value, color }) => (
                  <div key={label} className="metric-card hover-lift" style={{ flex: 1, minWidth: 100 }}>
                    <div style={{ fontSize: 10, color: "#7A92A8", textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color, marginTop: 4 }}>{value}</div>
                  </div>
                ))}
              </div>
              <MetricRow label="Jensen-Shannon Divergence" value={m.js_divergence.toFixed(4)} tooltip="(0=identical, 0.693=max)" highlight={m.js_divergence < 0.1 ? "#22C55E" : m.js_divergence < 0.3 ? "#F59E0B" : "#EF4444"} />
              <MetricRow label="Bhattacharyya Coefficient" value={m.bhattacharyya_coeff.toFixed(4)} tooltip="(1=identical)" highlight={m.bhattacharyya_coeff > 0.9 ? "#22C55E" : "#F59E0B"} />
              <MetricRow label="Top-3 Class Overlap" value={(m.top3_overlap * 100).toFixed(0) + "%"} tooltip="shared top-3 classes" highlight={m.top3_overlap >= 0.67 ? "#22C55E" : "#F59E0B"} />
              <MetricRow label="KL: Classical to Quantum" value={m.kl_classical_to_quantum.toFixed(4)} tooltip="asymmetric divergence" />
              <MetricRow label="KL: Quantum to Classical" value={m.kl_quantum_to_classical.toFixed(4)} tooltip="asymmetric divergence" />
              <MetricRow label="Entropy (Classical)" value={m.entropy_classical.toFixed(4) + " nats"} highlight={m.entropy_classical < 0.8 ? "#22C55E" : "#F59E0B"} />
              <MetricRow label="Entropy (Quantum)" value={m.entropy_quantum.toFixed(4) + " nats"} highlight={m.entropy_quantum < 0.8 ? "#22C55E" : "#F59E0B"} />
              <MetricRow label="Confidence Gap" value={(m.confidence_gap * 100).toFixed(1) + "%"} tooltip="| classical - quantum |" />
              <MetricRow label="Same Prediction" value={m.same_prediction ? "Yes" : "No"} highlight={m.same_prediction ? "#22C55E" : "#EF4444"} />
            </div>

            <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
              <ModelPanel title="Classical ML (MobileNetV2)" data={res.classical} classNames={classNames} color="#0EA5A0" topIdx={cTopIdx} />
              <ModelPanel title="Quantum ML (VQC + PCA)" data={res.quantum} classNames={classNames} color="#5B6CF9" topIdx={qTopIdx} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
