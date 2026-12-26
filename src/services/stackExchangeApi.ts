import type { PeriodKey, Question, QuestionPage, QuestionQuery } from "../types/stackoverflow";
import { decodeHtml } from "../utils/format";

export const SE_API_BASE = "https://api.stackexchange.com/2.3";
export const PAGE_SIZE = 30;

export class StackExchangeError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "StackExchangeError";
    this.status = status;
  }
}

export function periodStart(period: PeriodKey, nowMs = Date.now()): number | null {
  const day = 86_400;
  const now = Math.floor(nowMs / 1000);
  if (period === "week") return now - 7 * day;
  if (period === "month") return now - 30 * day;
  return null;
}

export function buildQuestionsUrl(query: QuestionQuery, nowMs = Date.now()): string {
  const params = new URLSearchParams({
    order: "desc",
    sort: query.sort,
    site: "stackoverflow",
    pagesize: String(PAGE_SIZE),
    page: String(Math.max(1, query.page)),
  });
  if (query.tag) params.set("tagged", query.tag);
  const from = periodStart(query.period, nowMs);
  if (from !== null) params.set("fromdate", String(from));
  return `${SE_API_BASE}/questions?${params.toString()}`;
}

interface RawQuestion {
  question_id?: number;
  title?: string;
  link?: string;
  tags?: string[];
  score?: number;
  answer_count?: number;
  view_count?: number;
  is_answered?: boolean;
  accepted_answer_id?: number;
  creation_date?: number;
  last_activity_date?: number;
  owner?: { display_name?: string; reputation?: number; profile_image?: string; link?: string };
}

export function normalizeQuestion(raw: RawQuestion): Question | null {
  if (typeof raw?.question_id !== "number" || !raw.title) return null;
  return {
    id: raw.question_id,
    title: decodeHtml(raw.title),
    link: raw.link ?? `https://stackoverflow.com/questions/${raw.question_id}`,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    score: raw.score ?? 0,
    answers: raw.answer_count ?? 0,
    views: raw.view_count ?? 0,
    isAnswered: Boolean(raw.is_answered),
    hasAccepted: typeof raw.accepted_answer_id === "number",
    createdAt: raw.creation_date ?? 0,
    lastActivityAt: raw.last_activity_date ?? raw.creation_date ?? 0,
    owner: {
      name: decodeHtml(raw.owner?.display_name ?? "usuário removido"),
      reputation: typeof raw.owner?.reputation === "number" ? raw.owner.reputation : null,
      avatar: raw.owner?.profile_image ?? "",
      link: raw.owner?.link ?? "",
    },
  };
}

export function normalizeQuestionPage(json: unknown): QuestionPage {
  const body = json as { items?: RawQuestion[]; has_more?: boolean; quota_remaining?: number } | null;
  const questions = Array.isArray(body?.items)
    ? body.items.map(normalizeQuestion).filter((q): q is Question => q !== null)
    : [];
  return {
    questions,
    hasMore: Boolean(body?.has_more),
    quotaRemaining: typeof body?.quota_remaining === "number" ? body.quota_remaining : null,
  };
}

export async function fetchQuestions(query: QuestionQuery, signal?: AbortSignal): Promise<QuestionPage> {
  let response: Response;
  try {
    response = await fetch(buildQuestionsUrl(query), { signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new StackExchangeError("Sem conexão com a Stack Exchange API. Verifique sua internet.", 0);
  }
  if (!response.ok) {
    let message: string;
    try {
      const body = (await response.json()) as { error_message?: string; error_name?: string };
      message = body?.error_message ?? body?.error_name ?? "";
    } catch {
      message = "";
    }
    if (response.status === 429 || response.status === 400) {
      if (/throttle|quota/i.test(message) || response.status === 429) {
        throw new StackExchangeError("Limite de requisições da Stack Exchange atingido. Tente novamente em alguns minutos.", response.status);
      }
    }
    throw new StackExchangeError(
      message ? `A Stack Exchange API respondeu: ${message}` : `A Stack Exchange API respondeu com erro (HTTP ${response.status}).`,
      response.status,
    );
  }
  const json = (await response.json()) as { backoff?: number };
  return normalizeQuestionPage(json);
}
