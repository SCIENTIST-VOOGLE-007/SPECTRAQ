const types = ["akiec", "bcc", "bkl", "df", "mel", "nv", "vasc"];

export default function SkinInfoSection() {
  return (
    <div className="grid">
      {types.map((t) => (
        <article key={t} className="glass-card">
          <h4>{t.toUpperCase()}</h4>
          <p>Interactive educational card for {t} with visual guidance.</p>
        </article>
      ))}
    </div>
  );
}
