import { describe, expect, it, vi } from "vitest";
import {
  StackExchangeError,
  buildQuestionsUrl,
  fetchQuestions,
  normalizeQuestion,
  normalizeQuestionPage,
  periodStart,
} from "./stackExchangeApi";
import { questionsResponse, rawQuestion } from "../test/fixtures";
import { jsonResponse } from "../test/mockFetch";

const base = { tag: "typescript", sort: "votes", period: "all", page: 1 } as const;

describe("buildQuestionsUrl", () => {
  it("monta URL padrão", () => {
    const url = new URL(buildQuestionsUrl({ ...base }));
    expect(url.origin + url.pathname).toBe("https://api.stackexchange.com/2.3/questions");
    expect(url.searchParams.get("site")).toBe("stackoverflow");
    expect(url.searchParams.get("sort")).toBe("votes");
    expect(url.searchParams.get("tagged")).toBe("typescript");
    expect(url.searchParams.get("pagesize")).toBe("30");
    expect(url.searchParams.has("fromdate")).toBe(false);
  });
  it("omite tag quando todas e aplica período e página", () => {
    const now = 1_800_000_000_000;
    const url = new URL(buildQuestionsUrl({ tag: "", sort: "activity", period: "week", page: 3 }, now));
    expect(url.searchParams.has("tagged")).toBe(false);
    expect(url.searchParams.get("sort")).toBe("activity");
    expect(url.searchParams.get("page")).toBe("3");
    expect(url.searchParams.get("fromdate")).toBe(String(now / 1000 - 7 * 86400));
  });
  it("calcula início do período", () => {
    const now = 1_800_000_000_000;
    expect(periodStart("all", now)).toBeNull();
    expect(periodStart("month", now)).toBe(now / 1000 - 30 * 86400);
  });
});

describe("normalização", () => {
  it("normaliza pergunta e decodifica título", () => {
    const q = normalizeQuestion(rawQuestion({ title: "A &amp; B" }));
    expect(q).toMatchObject({ id: 37233735, title: "A & B", score: 2813, answers: 25, hasAccepted: true });
    expect(q?.owner.reputation).toBe(21719);
  });
  it("lida com autor removido", () => {
    const q = normalizeQuestion(rawQuestion({ owner: undefined }));
    expect(q?.owner.name).toBe("usuário removido");
    expect(q?.owner.reputation).toBeNull();
  });
  it("descarta itens inválidos", () => {
    expect(normalizeQuestion({})).toBeNull();
    expect(normalizeQuestionPage(null).questions).toEqual([]);
  });
  it("normaliza página", () => {
    const page = normalizeQuestionPage(questionsResponse());
    expect(page.questions).toHaveLength(4);
    expect(page.hasMore).toBe(true);
    expect(page.quotaRemaining).toBe(287);
  });
});

describe("fetchQuestions", () => {
  it("busca perguntas", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse(questionsResponse())));
    const page = await fetchQuestions({ ...base });
    expect(page.questions[0].title).toBe("Interfaces vs Types in TypeScript");
  });
  it("trata limite de requisições", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ error_message: "too many requests" }, 429)));
    await expect(fetchQuestions({ ...base })).rejects.toBeInstanceOf(StackExchangeError);
  });
  it("trata throttle retornado como 400", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ error_name: "throttle_violation", error_message: "throttled" }, 400)));
    await expect(fetchQuestions({ ...base })).rejects.toThrow("Limite de requisições");
  });
  it("propaga mensagem de erro da API", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ error_message: "sort" }, 400)));
    await expect(fetchQuestions({ ...base })).rejects.toThrow("respondeu: sort");
  });
  it("trata falha de rede", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("offline"); }));
    await expect(fetchQuestions({ ...base })).rejects.toThrow("Sem conexão");
  });
});
