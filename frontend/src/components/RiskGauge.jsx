import { useState } from "react";

const LEVELS = ["Very Low", "Low", "Medium", "High", "Very High"];

const LEVEL_META = {
  "Very Low":  { angle: -80, color: "#10B981", desc: "Benign — routine monitoring" },
  "Low":       { angle: -40, color: "#84CC16", desc: "Low concern — annual check" },
  "Medium":    { angle:   0, color: "#F59E0B", desc: "Moderate — dermatologist review" },
  "High":      { angle:  40, color: "#F97316", desc: "High risk — prompt evaluation" },
  "Very High": { angle:  80, color: "#EF4444", desc: "Critical — urgent biopsy" },
};

const ARC_COLORS = ["#10B981", "#84CC16", "#F59E0B", "#F97316", "#EF4444"];

function polarXY(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcD(cx, cy, r, startDeg, endDeg) {
  const s = polarXY(cx, cy, r, startDeg);
  const e = polarXY(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

export default function RiskGauge({ riskLevel }) {
  const [hovered, setHovered] = useState(false);

  const level = LEVELS.includes(riskLevel) ? riskLevel : "Low";
  const meta  = LEVEL_META[level];

  const W = 220, H = 130, cx = 110, cy = 118, R = 88;
  const needleLen = 70;
  const rad = (meta.angle * Math.PI) / 180;
  const nx  = cx + needleLen * Math.sin(rad);
  const ny  = cy - needleLen * Math.cos(rad);
  const segSpan = 180 / 5;

  return (
    <div
      className="risk-gauge-wrap"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <svg
        className="risk-gauge-svg"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        aria-label={`Risk level: ${level}`}
        role="img"
        style={{
          transform: hovered ? "scale(1.04)" : "scale(1)",
          transition: "transform 0.3s ease",
        }}
      >
        <defs>
          <filter id="rg-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background track */}
        <path
          d={arcD(cx, cy, R, 180, 360)}
          fill="none"
          stroke="rgba(0,0,0,0.07)"
          strokeWidth={24}
          strokeLinecap="butt"
        />

        {/* Coloured arc segments */}
        {ARC_COLORS.map((col, i) => {
          const start    = 180 + i * segSpan;
          const end      = start + segSpan - 2;
          const isActive = i === LEVELS.indexOf(level);
          return (
            <path
              key={i}
              d={arcD(cx, cy, R, start, end)}
              fill="none"
              stroke={col}
              strokeWidth={isActive ? 28 : 22}
              strokeLinecap="butt"
              opacity={isActive ? 1 : 0.30}
              style={{ transition: "all 0.4s ease" }}
              filter={isActive ? "url(#rg-glow)" : undefined}
            />
          );
        })}

        {/* Needle */}
        <line
          x1={cx} y1={cy}
          x2={nx} y2={ny}
          stroke={meta.color}
          strokeWidth={3}
          strokeLinecap="round"
          filter="url(#rg-glow)"
          style={{ transition: "all 0.6s cubic-bezier(0.34,1.56,0.64,1)" }}
        />

        {/* Pivot */}
        <circle cx={cx} cy={cy} r={8}   fill={meta.color} opacity={0.9} filter="url(#rg-glow)" />
        <circle cx={cx} cy={cy} r={3.5} fill="white" />

        {/* Level text */}
        <text x={cx} y={cy - 18} textAnchor="middle" fontSize="13" fontWeight="800" fill={meta.color}>
          {level}
        </text>

        {/* Edge labels */}
        <text x={12}    y={H - 2} fontSize="9" fill="rgba(0,0,0,0.28)" textAnchor="middle">Low</text>
        <text x={W - 12} y={H - 2} fontSize="9" fill="rgba(0,0,0,0.28)" textAnchor="middle">High</text>
      </svg>

      <div className="risk-gauge-label" style={{ color: meta.color }}>{level} Risk</div>

      {/* Hover tooltip */}
      {hovered && (
        <div style={{
          position: "absolute",
          bottom: "calc(100% + 8px)",
          left: "50%",
          transform: "translateX(-50%)",
          background: "white",
          border: `1.5px solid ${meta.color}`,
          borderRadius: 10,
          padding: "8px 14px",
          fontSize: 12,
          color: "#0F172A",
          whiteSpace: "nowrap",
          boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
          zIndex: 20,
          animation: "fadeInUp 0.18s ease both",
          pointerEvents: "none",
        }}>
          <span style={{ fontWeight: 700, color: meta.color }}>{level}</span>
          {" — "}
          {meta.desc}
        </div>
      )}
    </div>
  );
}
