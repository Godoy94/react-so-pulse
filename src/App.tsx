import { useCallback, useMemo, useState } from "react";
import { QuestionItem } from "./components/QuestionItem";
import { StatsPanel } from "./components/StatsPanel";
import { EmptyState, ErrorState, LoadingList } from "./components/StatusViews";
import { useAsyncData } from "./hooks/useAsyncData";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { fetchQuestions } from "./services/stackExchangeApi";
import type { AnsweredFilter, PeriodKey, Question, QuestionQuery, SortKey, ViewId } from "./types/stackoverflow";
import { PERIODS, SORTS, TAGS, normalizeText } from "./utils/format";
import { exportFavoritesMarkdown, filterQuestions, isQuestionList, toggleFavorite } from "./utils/stats";

export const FAVORITES_STORAGE_KEY = "so-pulse:favoritos";

const DEFAULT_QUERY: QuestionQuery = { tag: "typescript", sort: "votes", period: "all", page: 1 };

export function App() {
  const [view, setView] = useState<ViewId>("radar");
  const [query, setQuery] = useState<QuestionQuery>(DEFAULT_QUERY);
  const [text, setText] = useState("");
  const [answered, setAnswered] = useState<AnsweredFilter>("all");
  const [favorites, setFavorites] = useLocalStorage<Question[]>(FAVORITES_STORAGE_KEY, [], isQuestionList);
  const [copied, setCopied] = useState(false);

  const queryKey = JSON.stringify(query);
  const loader = useCallback((signal: AbortSignal) => fetchQuestions(JSON.parse(queryKey) as QuestionQuery, signal), [queryKey]);
  const { status, data, error, retry } = useAsyncData(loader, queryKey);

  const questions = useMemo(() => data?.questions ?? [], [data]);
  const visible = useMemo(() => filterQuestions(questions, text, answered, normalizeText), [questions, text, answered]);
  const visibleFavorites = useMemo(() => filterQuestions(favorites, text, answered, normalizeText), [favorites, text, answered]);

  const isFavorite = (id: number) => favorites.some((f) => f.id === id);
  const onToggleFavorite = useCallback((q: Question) => setFavorites((f) => toggleFavorite(f, q)), [setFavorites]);

  const resetLocalFilters = () => {
    setText("");
    setAnswered("all");
  };

  const copyFavorites = async () => {
    try {
      await navigator.clipboard.writeText(exportFavoritesMarkdown(favorites));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const list = view === "radar" ? visible : visibleFavorites;

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">📡</span>
            <div>
              <h1>SO Pulse</h1>
              <p>Radar de perguntas técnicas do Stack Overflow: acompanhe o que a comunidade está discutindo.</p>
            </div>
          </div>
          <nav className="view-switch" role="tablist" aria-label="Visualizações">
            <button type="button" role="tab" aria-selected={view === "radar"} className={view === "radar" ? "active" : ""} onClick={() => setView("radar")}>
              Radar
            </button>
            <button type="button" role="tab" aria-selected={view === "favoritos"} className={view === "favoritos" ? "active" : ""} onClick={() => setView("favoritos")}>
              ★ Favoritos <span className="count">{favorites.length}</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="content">
        {view === "radar" && (
          <div className="tag-bar" role="group" aria-label="Filtrar por tag">
            {TAGS.map((t) => (
              <button
                key={t.label}
                type="button"
                className={`chip ${query.tag === t.value ? "active" : ""}`}
                aria-pressed={query.tag === t.value}
                onClick={() => setQuery((q) => ({ ...q, tag: t.value, page: 1 }))}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        <div className="toolbar" role="search" aria-label="Filtros">
          <label className="field field-grow">
            <span>Filtrar nesta lista</span>
            <input type="search" placeholder="Título ou tag…" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          {view === "radar" && (
            <>
              <label className="field">
                <span>Ordenar por</span>
                <select value={query.sort} onChange={(e) => setQuery((q) => ({ ...q, sort: e.target.value as SortKey, page: 1 }))}>
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </label>
              <label className="field">
                <span>Período</span>
                <select value={query.period} onChange={(e) => setQuery((q) => ({ ...q, period: e.target.value as PeriodKey, page: 1 }))}>
                  {PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </label>
            </>
          )}
          <label className="field">
            <span>Respostas</span>
            <select value={answered} onChange={(e) => setAnswered(e.target.value as AnsweredFilter)}>
              <option value="all">Todas</option>
              <option value="answered">Respondidas</option>
              <option value="unanswered">Sem resposta</option>
            </select>
          </label>
          {view === "radar" && (
            <button type="button" className="btn btn-ghost" onClick={retry}>↻ Atualizar</button>
          )}
          {view === "favoritos" && (
            <button type="button" className="btn btn-ghost" onClick={copyFavorites} disabled={favorites.length === 0}>
              {copied ? "✓ Copiado" : "Copiar como Markdown"}
            </button>
          )}
        </div>

        <div className="layout">
          <section className="results" aria-live="polite">
            {view === "radar" && status === "loading" && <LoadingList />}
            {view === "radar" && status === "error" && <ErrorState message={error} onRetry={retry} />}
            {view === "radar" && status === "success" && questions.length === 0 && (
              <EmptyState
                title="Nenhuma pergunta encontrada"
                description="Não há perguntas para essa tag e período. Tente ampliar o período ou escolher outra tag."
                actionLabel="Ver todo o período"
                onAction={() => setQuery((q) => ({ ...q, period: "all", page: 1 }))}
              />
            )}
            {view === "radar" && status === "success" && questions.length > 0 && visible.length === 0 && (
              <EmptyState
                title="Nenhuma pergunta corresponde ao filtro"
                description="Ajuste o texto ou o filtro de respostas."
                actionLabel="Limpar filtros"
                onAction={resetLocalFilters}
              />
            )}
            {view === "favoritos" && favorites.length === 0 && (
              <EmptyState
                title="Você ainda não tem favoritos"
                description="Toque na estrela de uma pergunta no radar para salvá-la aqui. Os favoritos ficam guardados neste navegador."
                actionLabel="Ir para o radar"
                onAction={() => setView("radar")}
              />
            )}
            {view === "favoritos" && favorites.length > 0 && visibleFavorites.length === 0 && (
              <EmptyState title="Nenhum favorito corresponde ao filtro" description="Ajuste o texto ou o filtro de respostas." actionLabel="Limpar filtros" onAction={resetLocalFilters} />
            )}

            {(view === "favoritos" || status === "success") && list.length > 0 && (
              <>
                <p className="results-count">
                  <strong>{list.length}</strong> {view === "radar" ? "perguntas nesta página" : "favoritos"}
                  {view === "radar" && data?.quotaRemaining !== null && data?.quotaRemaining !== undefined && (
                    <span className="muted"> · cota da API restante: {data.quotaRemaining}</span>
                  )}
                </p>
                <div className="question-list">
                  {list.map((q) => (
                    <QuestionItem
                      key={q.id}
                      question={q}
                      favorite={isFavorite(q.id)}
                      onToggleFavorite={onToggleFavorite}
                      onTagClick={setText}
                    />
                  ))}
                </div>
              </>
            )}

            {view === "radar" && status === "success" && questions.length > 0 && (
              <nav className="pagination" aria-label="Paginação">
                <button type="button" className="btn btn-ghost btn-sm" disabled={query.page <= 1} onClick={() => setQuery((q) => ({ ...q, page: q.page - 1 }))}>
                  ‹ Anterior
                </button>
                <span>Página <strong>{query.page}</strong></span>
                <button type="button" className="btn btn-ghost btn-sm" disabled={!data?.hasMore} onClick={() => setQuery((q) => ({ ...q, page: q.page + 1 }))}>
                  Próxima ›
                </button>
              </nav>
            )}
          </section>

          <StatsPanel questions={view === "radar" ? questions : favorites} favoritesCount={favorites.length} />
        </div>
      </main>

      <footer className="footer">
        <p>
          Dados fornecidos pela <a href="https://api.stackexchange.com" target="_blank" rel="noreferrer">Stack Exchange API</a>.
          Conteúdo das perguntas sob licença CC BY-SA, de autoria dos usuários do{" "}
          <a href="https://stackoverflow.com" target="_blank" rel="noreferrer">Stack Overflow</a>. Este site não é afiliado à Stack Exchange.
        </p>
      </footer>
    </div>
  );
}
