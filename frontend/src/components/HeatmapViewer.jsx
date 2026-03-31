export default function HeatmapViewer({ url }) {
  if (!url) return <p>No heatmap generated yet.</p>;
  const finalUrl = url.startsWith("/") ? `http://localhost:8000${url}` : url;
  return <img src={finalUrl} alt="Grad-CAM Heatmap" className="heatmap" />;
}
