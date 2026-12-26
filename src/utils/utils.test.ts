import { describe, expect, it } from "vitest";
import { decodeHtml, formatCompact, formatInt, normalizeText, tagLabel, timeAgo } from "./format";
import { computeStats, exportFavoritesMarkdown, filterQuestions, isQuestionList, toggleFavorite } from "./stats";
import { normalizeQuestion } from "../services/stackExchangeApi";
import { rawQuestion, rawQuestions } from "../test/fixtures";
import type { Question } from "../types/stackoverflow";

const questions = rawQuestions.map((q) => normalizeQuestion(q) as Question);

describe("format", () => {
  it("decodifica entidades HTML", () => {
    expect(decodeHtml("generics &amp; hooks &#39;x&#39; &lt;T&gt; &#65;")).toBe("generics & hooks 'x' <T> A");
  });
  it("formata números compactos e inteiros em pt-BR", () => {
    expect(formatCompact(1143892)).toMatch(/mi/);
    expect(formatInt(1234567)).toBe("1.234.567");
  });
  it("calcula tempo relativo", () => {
    const now = Date.UTC(2026, 0, 10);
    const sec = now / 1000;
    expect(timeAgo(sec - 10, now)).toBe("agora mesmo");
    expect(timeAgo(sec - 5 * 60, now)).toContain("5 minutos");
    expect(timeAgo(sec - 3 * 3600, now)).toContain("3 horas");
    expect(timeAgo(sec - 2 * 86400, now)).toBe("anteontem");
    expect(timeAgo(sec - 60 * 86400, now)).toContain("meses");
    expect(timeAgo(sec - 800 * 86400, now)).toContain("anos");
  });
  it("normaliza texto e traduz tags", () => {
    expect(normalizeText("  Genéricos ")).toBe("genericos");
    expect(tagLabel("reactjs")).toBe("React");
    expect(tagLabel("rxjs")).toBe("rxjs");
  });
});

describe("stats", () => {
  it("calcula estatísticas do radar", () => {
    const s = computeStats(questions);
    expect(s.total).toBe(4);
    expect(s.unanswered).toBe(1);
    expect(s.answeredRate).toBe(75);
    expect(s.avgScore).toBeCloseTo((2813 + 1941 + 120 + 80) / 4);
    expect(s.topTags[0]).toEqual({ tag: "typescript", count: 3 });
  });
  it("retorna zeros sem perguntas", () => {
    expect(computeStats([])).toEqual({ total: 0, answeredRate: 0, avgScore: 0, totalViews: 0, unanswered: 0, topTags: [] });
  });
  it("filtra por texto e por respostas", () => {
    expect(filterQuestions(questions, "angular", "all", normalizeText)).toHaveLength(1);
    expect(filterQuestions(questions, "rxjs", "all", normalizeText)).toHaveLength(1);
    expect(filterQuestions(questions, "", "unanswered", normalizeText)).toHaveLength(1);
    expect(filterQuestions(questions, "", "answered", normalizeText)).toHaveLength(3);
    expect(filterQuestions(questions, "nada-aqui", "all", normalizeText)).toHaveLength(0);
  });
  it("alterna favoritos", () => {
    const q = normalizeQuestion(rawQuestion()) as Question;
    const added = toggleFavorite([], q);
    expect(added).toHaveLength(1);
    expect(toggleFavorite(added, q)).toHaveLength(0);
  });
  it("valida lista de favoritos", () => {
    expect(isQuestionList(questions)).toBe(true);
    expect(isQuestionList([])).toBe(true);
    expect(isQuestionList([{ id: "x" }])).toBe(false);
    expect(isQuestionList({})).toBe(false);
  });
  it("exporta favoritos em Markdown", () => {
    const md = exportFavoritesMarkdown(questions.slice(0, 1));
    expect(md).toContain("# Favoritos — SO Pulse");
    expect(md).toContain("[Interfaces vs Types in TypeScript](https://stackoverflow.com/questions/37233735/interfaces-vs-types-in-typescript) (▲ 2813)");
  });
});
