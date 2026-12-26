import type { Question } from "../types/stackoverflow";
import { formatCompact, formatInt } from "../utils/format";
import { computeStats } from "../utils/stats";

export function StatsPanel({ questions, favoritesCount }: { questions: Question[]; favoritesCount: number }) {
  const stats = computeStats(questions);
  const max = stats.topTags[0]?.count ?? 1;
  return (
    <aside className="stats-panel" aria-labelledby="stats-heading">
      <h2 id="stats-heading">Estatísticas do radar</h2>
      <div className="stat-cards">
        <div><span>Perguntas</span><strong data-testid="stat-total">{formatInt(stats.total)}</strong></div>
        <div><span>Respondidas</span><strong>{stats.answeredRate.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%</strong></div>
        <div><span>Sem resposta</span><strong>{formatInt(stats.unanswered)}</strong></div>
        <div><span>Média de votos</span><strong>{stats.avgScore.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</strong></div>
        <div><span>Visualizações</span><strong>{formatCompact(stats.totalViews)}</strong></div>
        <div><span>Favoritos</span><strong>{formatInt(favoritesCount)}</strong></div>
      </div>
      <h3 className="section-label">Tags mais frequentes</h3>
      {stats.topTags.length === 0 ? (
        <p className="muted small">Sem dados para exibir.</p>
      ) : (
        <ul className="tag-bars">
          {stats.topTags.map(({ tag, count }) => (
            <li key={tag}>
              <span className="tag">{tag}</span>
              <div className="bar" aria-hidden="true"><span style={{ width: `${(count / max) * 100}%` }} /></div>
              <strong>{count}</strong>
            </li>
          ))}
        </ul>
      )}
      <p className="muted small">As estatísticas consideram as perguntas carregadas nesta página de resultados.</p>
    </aside>
  );
}
