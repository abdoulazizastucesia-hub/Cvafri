import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

/** Charge public/sw.js dans un bac à sable avec self/caches/fetch simulés. */
function loadSw(fetchImpl: (req: unknown) => Promise<unknown>) {
  const handlers: Record<string, (e: unknown) => void> = {};
  const store = new Map<string, unknown>();
  const cache = { addAll: async (xs: string[]) => xs.forEach((x) => store.set(x, `cached:${x}`)), put: async (r: { url: string }, v: unknown) => void store.set(new URL(r.url).pathname, v) };
  const sandbox = {
    self: { location: { origin: "https://cvafri.vercel.app" }, addEventListener: (t: string, h: (e: unknown) => void) => (handlers[t] = h), skipWaiting: () => {}, clients: { claim: () => {} } },
    caches: { open: async () => cache, keys: async () => [], delete: async () => true, match: async (r: string | { url: string }) => store.get(typeof r === "string" ? r : new URL(r.url).pathname) },
    fetch: fetchImpl,
    URL,
    Promise,
  };
  vm.runInNewContext(readFileSync(join(process.cwd(), "public/sw.js"), "utf8"), sandbox);
  return { handlers, store };
}
const event = (url: string, mode = "cors", method = "GET") => {
  let responded: Promise<unknown> | null = null;
  return { e: { request: { url, mode, method }, respondWith: (p: Promise<unknown>) => (responded = p) }, get: () => responded };
};

describe("service worker", () => {
  it("navigation hors ligne → page /offline.html (pré-cachée)", async () => {
    const { handlers } = loadSw(() => Promise.reject(new Error("offline")));
    let wait: Promise<unknown> = Promise.resolve();
    handlers.install({ waitUntil: (p: Promise<unknown>) => (wait = p) });
    await wait;
    const ev = event("https://cvafri.vercel.app/dashboard/scores", "navigate");
    handlers.fetch(ev.e);
    expect(await ev.get()).toBe("cached:/offline.html");
  });
  it("navigation en ligne → réseau, rien n'est mis en cache", async () => {
    const { handlers, store } = loadSw(async () => "network-page");
    const ev = event("https://cvafri.vercel.app/dashboard", "navigate");
    handlers.fetch(ev.e);
    expect(await ev.get()).toBe("network-page");
    expect(store.has("/dashboard")).toBe(false);
  });
  it("API, CV partagés, parrainage, POST et autres domaines : jamais interceptés", () => {
    const { handlers } = loadSw(async () => "x");
    for (const [u, m, meth] of [
      ["https://cvafri.vercel.app/api/cvs", "cors", "GET"],
      ["https://cvafri.vercel.app/api/notifications", "navigate", "GET"],
      ["https://cvafri.vercel.app/p/abc", "navigate", "GET"],
      ["https://cvafri.vercel.app/r/ABCDEFGH", "navigate", "GET"],
      ["https://cvafri.vercel.app/dashboard", "navigate", "POST"],
      ["https://cdn.jsdelivr.net/x.js", "cors", "GET"],
    ]) {
      const ev = event(u, m, meth);
      handlers.fetch(ev.e);
      expect(ev.get(), u).toBeNull();
    }
  });
});
