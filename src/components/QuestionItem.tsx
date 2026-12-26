import type { Question } from "../types/stackoverflow";
import { formatCompact, formatInt, timeAgo } from "../utils/format";

interface Props {
  question: Question;
  favorite: boolean;
  onToggleFavorite: (q: Question) => void;
  onTagClick?: (tag: string) => void;
}

export function QuestionItem({ question, favorite, onToggleFavorite, onTagClick }: Props) {
  return (
    <article className="question" data-testid="question">
      <div className="q-stats">
        <div className={`q-stat ${question.score > 0 ? "positive" : ""}`}>
          <strong>{formatCompact(question.score)}</strong>
          <span>votos</span>
        </div>
        <div className={`q-stat answers ${question.hasAccepted ? "accepted" : question.isAnswered ? "answered" : ""}`}>
          <strong>{formatInt(question.answers)}</strong>
          <span>respostas</span>
        </div>
        <div className="q-stat views">
          <strong>{formatCompact(question.views)}</strong>
          <span>views</span>
        </div>
      </div>
      <div className="q-body">
        <h3>
          <a href={question.link} target="_blank" rel="noreferrer">{question.title}</a>
        </h3>
        <ul className="q-tags" aria-label="Tags">
          {question.tags.map((t) => (
            <li key={t}>
              {onTagClick ? (
                <button type="button" className="tag" onClick={() => onTagClick(t)} aria-label={`Filtrar por texto ${t}`}>{t}</button>
              ) : (
                <span className="tag">{t}</span>
              )}
            </li>
          ))}
        </ul>
        <div className="q-meta">
          {question.owner.avatar && <span className="avatar" aria-hidden="true">{question.owner.name.trim().charAt(0).toUpperCase() || "?"}</span>}
          <span>
            {question.owner.link ? (
              <a href={question.owner.link} target="_blank" rel="noreferrer">{question.owner.name}</a>
            ) : (
              question.owner.name
            )}
            {question.owner.reputation !== null && <small> · {formatCompact(question.owner.reputation)} rep.</small>}
          </span>
          <span className="muted">perguntou {timeAgo(question.createdAt)}</span>
          <span className="muted">· ativa {timeAgo(question.lastActivityAt)}</span>
          {question.hasAccepted && <span className="badge-accepted">✓ aceita</span>}
        </div>
      </div>
      <button
        type="button"
        className={`fav-btn ${favorite ? "is-fav" : ""}`}
        onClick={() => onToggleFavorite(question)}
        aria-pressed={favorite}
        aria-label={favorite ? `Remover ${question.title} dos favoritos` : `Salvar ${question.title} nos favoritos`}
        title={favorite ? "Remover dos favoritos" : "Salvar nos favoritos"}
      >
        {favorite ? "★" : "☆"}
      </button>
    </article>
  );
}
