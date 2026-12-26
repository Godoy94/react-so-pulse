export function LoadingList({ label = "Carregando perguntas…" }: { label?: string }) {
  return (
    <div className="question-list" role="status" aria-live="polite" aria-label={label}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="question skeleton" aria-hidden="true">
          <div className="skeleton-stats" />
          <div className="skeleton-body">
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="state-box state-error" role="alert">
      <span className="state-icon" aria-hidden="true">⚠️</span>
      <h2>Não foi possível carregar as perguntas</h2>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>↻ Tentar novamente</button>
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction }: { title: string; description: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <div className="state-box" role="status">
      <span className="state-icon" aria-hidden="true">🛰️</span>
      <h2>{title}</h2>
      <p>{description}</p>
      {onAction && actionLabel && (
        <button type="button" className="btn btn-ghost" onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  );
}
