import type { AnsweredFilter, Question } from "../types/stackoverflow";

export interface RadarStats {
  total: number;
  answeredRate: number;
  avgScore: number;
  totalViews: number;
  unanswered: number;
  topTags: { tag: string; count: number }[];
}

export function computeStats(questions: Question[], topN = 6): RadarStats {
  const total = questions.length;
  if (total === 0) return { total: 0, answeredRate: 0, avgScore: 0, totalViews: 0, unanswered: 0, topTags: [] };
  const answered = questions.filter((q) => q.isAnswered).length;
  const counts = new Map<string, number>();
  for (const q of questions) for (const t of q.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  const topTags = [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, topN);
  return {
    total,
    answeredRate: (answered / total) * 100,
    avgScore: questions.reduce((s, q) => s + q.score, 0) / total,
    totalViews: questions.reduce((s, q) => s + q.views, 0),
    unanswered: total - answered,
    topTags,
  };
}

export function filterQuestions(questions: Question[], text: string, answered: AnsweredFilter, normalize: (s: string) => string): Question[] {
  const q = normalize(text);
  return questions.filter((item) => {
    if (answered === "answered" && !item.isAnswered) return false;
    if (answered === "unanswered" && item.isAnswered) return false;
    if (!q) return true;
    return normalize(item.title).includes(q) || item.tags.some((t) => normalize(t).includes(q));
  });
}

export function toggleFavorite(favorites: Question[], question: Question): Question[] {
  return favorites.some((f) => f.id === question.id)
    ? favorites.filter((f) => f.id !== question.id)
    : [question, ...favorites];
}

export function isQuestionList(value: unknown): value is Question[] {
  return (
    Array.isArray(value) &&
    value.every(
      (q) => typeof q === "object" && q !== null && typeof (q as Question).id === "number" && typeof (q as Question).title === "string",
    )
  );
}

export function exportFavoritesMarkdown(favorites: Question[]): string {
  return ["# Favoritos — SO Pulse", "", ...favorites.map((f) => `- [${f.title}](${f.link}) (▲ ${f.score})`)].join("\n");
}
