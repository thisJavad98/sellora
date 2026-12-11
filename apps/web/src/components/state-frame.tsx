export function StateFrame({
  message,
  status = "empty",
  children,
}: {
  message: string;
  status?: "empty" | "loading" | "error";
  children?: React.ReactNode;
}) {
  return (
    <div className={`state-panel state-panel--${status}`}>
      {status === "loading" ? (
        <div className="state-skeleton" aria-hidden="true">
          <span className="state-skeleton__line state-skeleton__line--lg" />
          <span className="state-skeleton__line" />
          <span className="state-skeleton__line state-skeleton__line--sm" />
        </div>
      ) : (
        <span className={`state-panel__icon${status === "error" ? " state-panel__icon--err" : ""}`} aria-hidden="true">
          {status === "error" ? "!" : <span className="mark" data-mark="arc" />}
        </span>
      )}
      <p className="shell__note" role={status === "loading" ? "status" : status === "error" ? "alert" : undefined}>{message}</p>
      {children}
    </div>
  );
}
