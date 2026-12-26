export const TAGS: { value: string; label: string }[] = [
  { value: "", label: "Todas" },
  { value: "typescript", label: "TypeScript" },
  { value: "reactjs", label: "React" },
  { value: "angular", label: "Angular" },
  { value: "vue.js", label: "Vue" },
  { value: "node.js", label: "Node.js" },
  { value: "python", label: "Python" },
];

export const SORTS: { value: string; label: string }[] = [
  { value: "votes", label: "Mais votadas" },
  { value: "activity", label: "Atividade recente" },
  { value: "creation", label: "Mais recentes" },
  { value: "hot", label: "Em alta" },
];

export const PERIODS: { value: string; label: string }[] = [
  { value: "all", label: "Todo o período" },
  { value: "month", label: "Últimos 30 dias" },
  { value: "week", label: "Últimos 7 dias" },
];

export function tagLabel(tag: string): string {
  return TAGS.find((t) => t.value === tag)?.label ?? tag;
}

export function formatCompact(value: number): string {
  return value.toLocaleString("pt-BR", { notation: "compact", maximumFractionDigits: 1 });
}

export function formatInt(value: number): string {
  return value.toLocaleString("pt-BR");
}

/** Tempo relativo em pt-BR a partir de timestamp Unix em segundos. */
export function timeAgo(timestampSec: number, nowMs = Date.now()): string {
  const diffSec = Math.max(0, Math.round(nowMs / 1000 - timestampSec));
  const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  if (diffSec < 60) return "agora mesmo";
  const minutes = Math.floor(diffSec / 60);
  if (minutes < 60) return rtf.format(-minutes, "minute");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return rtf.format(-hours, "hour");
  const days = Math.floor(hours / 24);
  if (days < 30) return rtf.format(-days, "day");
  const months = Math.floor(days / 30);
  if (months < 12) return rtf.format(-months, "month");
  return rtf.format(-Math.floor(days / 365), "year");
}

export function decodeHtml(text: string): string {
  const entities: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
    "&#x27;": "'",
    "&nbsp;": " ",
  };
  return text
    .replace(/&(amp|lt|gt|quot|nbsp|#39|#x27);/g, (m) => entities[m] ?? m)
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)));
}

export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
