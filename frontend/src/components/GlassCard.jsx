export default function GlassCard({ title, children }) {
  return (
    <section className="glass-card neon-border">
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}
