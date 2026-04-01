export function ScoreBreakdown({
  score,
  label,
}: {
  score: number | null | undefined;
  label: string;
}) {
  const safeScore = score ?? 0;
  return (
    <div className="list-item">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span>{label}</span>
        <strong>{safeScore}</strong>
      </div>
      <div className="score-bar">
        <span style={{ width: `${safeScore * 10}%` }} />
      </div>
    </div>
  );
}
