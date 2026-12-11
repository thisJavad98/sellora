export function ZeroQueue({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="queue">
      {items.map((item) => (
        <article key={item.label} className="kpi-card">
          <span className="kpi-card__label">{item.label}</span>
          <strong className="kpi-card__value">{item.value}</strong>
        </article>
      ))}
    </div>
  );
}
