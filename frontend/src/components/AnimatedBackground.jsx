import { motion } from "framer-motion";

export default function AnimatedBackground() {
  return (
    <div className="bg-layer">
      <motion.div className="particle p1"
        animate={{ y: [0, -40, 0], x: [0, 30, 0], scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 12, ease: "easeInOut" }}
      />
      <motion.div className="particle p2"
        animate={{ y: [0, 50, 0], x: [0, -25, 0], scale: [1, 0.9, 1] }}
        transition={{ repeat: Infinity, duration: 15, ease: "easeInOut" }}
      />
      <motion.div className="particle p3"
        animate={{ y: [0, -30, 0], x: [0, 40, 0], scale: [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
      />
      <motion.div className="particle p4"
        animate={{ y: [0, 35, 0], x: [0, -20, 0] }}
        transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}
      />
    </div>
  );
}
