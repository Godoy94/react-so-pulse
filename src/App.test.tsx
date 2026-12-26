import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App, FAVORITES_STORAGE_KEY } from "./App";
import { jsonResponse, mockSeFetch } from "./test/mockFetch";
import { questionsResponse, rawQuestion, rawQuestions } from "./test/fixtures";
import { normalizeQuestion } from "./services/stackExchangeApi";

beforeEach(() => {
  mockSeFetch();
});

async function renderLoaded() {
  render(<App />);
  await screen.findByText("Interfaces vs Types in TypeScript");
}

describe("App — radar", () => {
  it("carrega perguntas e estatísticas", async () => {
    await renderLoaded();
    expect(screen.getByRole("heading", { level: 1, name: "SO Pulse" })).toBeInTheDocument();
    expect(screen.getAllByTestId("question")).toHaveLength(4);
    expect(screen.getByTestId("stat-total")).toHaveTextContent("4");
    expect(screen.getByText("How to type a React component with generics & hooks?")).toBeInTheDocument();
  });

  it("mostra carregamento", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    render(<App />);
    expect(screen.getByRole("status", { name: "Carregando perguntas…" })).toBeInTheDocument();
  });

  it("filtra por tag", async () => {
    const user = userEvent.setup();
    const fn = mockSeFetch();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "React" }));
    await waitFor(() => expect(fn.mock.calls.some((c) => String(c[0]).includes("tagged=reactjs"))).toBe(true));
    expect(screen.getByRole("button", { name: "React" })).toHaveAttribute("aria-pressed", "true");
  });

  it("consulta todas as tags", async () => {
    const user = userEvent.setup();
    const fn = mockSeFetch();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Todas" }));
    await waitFor(() => expect(fn.mock.calls.some((c) => !String(c[0]).includes("tagged="))).toBe(true));
  });

  it("ordena por atividade e filtra por período", async () => {
    const user = userEvent.setup();
    const fn = mockSeFetch();
    await renderLoaded();
    await user.selectOptions(screen.getByLabelText("Ordenar por"), "activity");
    await waitFor(() => expect(fn.mock.calls.some((c) => String(c[0]).includes("sort=activity"))).toBe(true));
    await user.selectOptions(screen.getByLabelText("Período"), "week");
    await waitFor(() => expect(fn.mock.calls.some((c) => String(c[0]).includes("fromdate="))).toBe(true));
  });

  it("filtra por texto na lista", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.type(screen.getByPlaceholderText("Título ou tag…"), "angular");
    expect(screen.getAllByTestId("question")).toHaveLength(1);
    expect(screen.getByText("Angular signals vs RxJS")).toBeInTheDocument();
  });

  it("filtra por tag ao clicar nela", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getAllByRole("button", { name: "Filtrar por texto rxjs" })[0]);
    expect(screen.getAllByTestId("question")).toHaveLength(1);
  });

  it("filtra por perguntas sem resposta", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.selectOptions(screen.getByLabelText("Respostas"), "unanswered");
    expect(screen.getAllByTestId("question")).toHaveLength(1);
  });

  it("mostra vazio do filtro local e limpa", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.type(screen.getByPlaceholderText("Título ou tag…"), "zzzzz");
    expect(screen.getByText("Nenhuma pergunta corresponde ao filtro")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getAllByTestId("question")).toHaveLength(4);
  });

  it("mostra vazio quando a API não retorna perguntas", async () => {
    mockSeFetch(() => jsonResponse(questionsResponse([], false)));
    render(<App />);
    expect(await screen.findByText("Nenhuma pergunta encontrada")).toBeInTheDocument();
  });

  it("mostra erro e tenta novamente", async () => {
    const user = userEvent.setup();
    let fail = true;
    mockSeFetch(() => (fail ? jsonResponse({ error_message: "internal" }, 500) : jsonResponse(questionsResponse())));
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("internal");
    fail = false;
    await user.click(screen.getByRole("button", { name: /Tentar novamente/ }));
    expect(await screen.findByText("Interfaces vs Types in TypeScript")).toBeInTheDocument();
  });

  it("pagina resultados", async () => {
    const user = userEvent.setup();
    const fn = mockSeFetch();
    await renderLoaded();
    expect(screen.getByRole("button", { name: "‹ Anterior" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Próxima ›" }));
    await waitFor(() => expect(fn.mock.calls.some((c) => String(c[0]).includes("page=2"))).toBe(true));
  });

  it("desabilita próxima página quando não há mais resultados", async () => {
    mockSeFetch(() => jsonResponse(questionsResponse(rawQuestions, false)));
    await renderLoaded();
    expect(screen.getByRole("button", { name: "Próxima ›" })).toBeDisabled();
  });
});

describe("App — favoritos", () => {
  it("salva e remove favoritos no localStorage", async () => {
    const user = userEvent.setup();
    await renderLoaded();
    await user.click(screen.getByRole("button", { name: "Salvar Interfaces vs Types in TypeScript nos favoritos" }));
    await waitFor(() => expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "[]")).toHaveLength(1));
    await user.click(screen.getByRole("tab", { name: /Favoritos/ }));
    expect(screen.getAllByTestId("question")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Remover Interfaces vs Types in TypeScript dos favoritos" }));
    expect(screen.getByText("Você ainda não tem favoritos")).toBeInTheDocument();
  });

  it("restaura favoritos salvos", async () => {
    const user = userEvent.setup();
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([normalizeQuestion(rawQuestion({ question_id: 1, title: "Pergunta salva" }))]));
    render(<App />);
    await user.click(screen.getByRole("tab", { name: /Favoritos/ }));
    const favTab = screen.getByRole("tab", { name: /Favoritos/ });
    expect(within(favTab).getByText("1")).toBeInTheDocument();
    expect(screen.getByText("Pergunta salva")).toBeInTheDocument();
  });

  it("ignora favoritos corrompidos", async () => {
    const user = userEvent.setup();
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify({ nope: true }));
    render(<App />);
    await user.click(screen.getByRole("tab", { name: /Favoritos/ }));
    expect(screen.getByText("Você ainda não tem favoritos")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ir para o radar" }));
    expect(await screen.findByText("Interfaces vs Types in TypeScript")).toBeInTheDocument();
  });
});
