import { vi } from "vitest";
import { questionsResponse } from "./fixtures";

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

type Handler = (url: string) => Response | Promise<Response>;

export function mockSeFetch(handler?: Handler) {
  const fn = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    return handler ? handler(url) : jsonResponse(questionsResponse());
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}
