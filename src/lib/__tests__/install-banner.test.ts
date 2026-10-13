import { describe, it, expect } from "vitest";
import { bannerAllowed, DISMISS_MS } from "@/components/pwa/InstallBanner";
describe("bannerAllowed", () => {
  const now = 1_800_000_000_000;
  it("nouveau visiteur", () => expect(bannerAllowed(now, null, null, "android-chrome")).toBe(true));
  it("installé (standalone)", () => expect(bannerAllowed(now, null, null, "installed")).toBe(false));
  it("installé (flag)", () => expect(bannerAllowed(now, null, "1", "prompt")).toBe(false));
  it("fermé il y a 1 jour", () => expect(bannerAllowed(now, String(now - 864e5), null, "ios-safari")).toBe(false));
  it("fermé il y a 8 jours", () => expect(bannerAllowed(now, String(now - DISMISS_MS - 864e5), null, "ios-safari")).toBe(true));
  it("valeur corrompue", () => expect(bannerAllowed(now, "abc", null, "desktop")).toBe(true));
});
