import { motion } from "framer-motion";
import GlassCard from "../components/GlassCard";
import SkinInfoSection from "../components/SkinInfoSection";

export default function Home() {
  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="intro-splash">
        <h1>SPECTRAQ</h1>
        <p>Hybrid Quantum-Classical Skin Intelligence</p>
      </motion.div>
      <GlassCard title="Educational Explorer">
        <p>Interactive skin lesion intelligence across seven cancer types.</p>
      </GlassCard>
      <SkinInfoSection />
    </div>
  );
}
