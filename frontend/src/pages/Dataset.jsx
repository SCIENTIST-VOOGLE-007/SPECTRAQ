import { useEffect, useState } from "react";
import axios from "axios";
import GlassCard from "../components/GlassCard";

export default function Dataset() {
  const [summary, setSummary] = useState(null);
  useEffect(() => {
    axios.get("http://localhost:8000/dataset-summary").then((r) => setSummary(r.data));
  }, []);
  return (
    <GlassCard title="Dataset Summary">
      <pre>{JSON.stringify(summary, null, 2)}</pre>
    </GlassCard>
  );
}
