export function CardSkeletons({ n = 4 }) {
  return (
    <div className="sk-grid">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="sk-card">
          <div className="sk-img" />
          <div className="sk-body"><div className="sk-line" /><div className="sk-line s" /><div className="sk-line" /></div>
        </div>
      ))}
    </div>
  );
}
