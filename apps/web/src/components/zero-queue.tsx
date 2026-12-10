export function ZeroQueue({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="queue">
      {items.map((item) => (
        <article key={item.label}>
          <strong>{item.value}</strong>
          <span>{item.label}</span>
        </article>
      ))}
    </div>
  );
}
