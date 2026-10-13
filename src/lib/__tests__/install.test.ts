import { describe, it, expect } from "vitest";
import { chromeIntentUrl, installMode, installSteps } from "../install-core";

const UA = {
  pixelChrome: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Mobile Safari/537.36",
  samsung: "Mozilla/5.0 (Linux; Android 13; SAMSUNG SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36",
  androidWebview: "Mozilla/5.0 (Linux; Android 12; TECNO KG5; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/119.0 Mobile Safari/537.36",
  facebookAndroid: "Mozilla/5.0 (Linux; Android 13; SM-A135F Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/440.0.0.0;]",
  iphoneSafari: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  iphoneChrome: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/129.0 Mobile/15E148 Safari/604.1",
  iphoneInstagram: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 340.0",
  ipadDesktop: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
  pcChrome: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36",
};
const m = (ua: string, o: Partial<{ standalone: boolean; hasPrompt: boolean; maxTouchPoints: number; platform: string }> = {}) => installMode({ ua, standalone: false, hasPrompt: false, ...o });

describe("installation : détection mobile", () => {
  it("Android Chrome : invite native si disponible, sinon instructions ⋮ (bouton jamais masqué)", () => {
    expect(m(UA.pixelChrome, { hasPrompt: true })).toBe("prompt");
    expect(m(UA.pixelChrome)).toBe("android-chrome");
  });
  it("Samsung Internet sans invite → menu ≡", () => expect(m(UA.samsung)).toBe("android-samsung"));
  it("WebView / Facebook / WhatsApp Android → ouvrir dans Chrome (même avec une invite)", () => {
    expect(m(UA.androidWebview)).toBe("inapp-android");
    expect(m(UA.facebookAndroid, { hasPrompt: true })).toBe("inapp-android");
  });
  it("iPhone Safari / Chrome iOS / Instagram iOS", () => {
    expect(m(UA.iphoneSafari)).toBe("ios-safari");
    expect(m(UA.iphoneChrome)).toBe("ios-other");
    expect(m(UA.iphoneInstagram)).toBe("inapp-ios");
  });
  it("iPad en mode bureau détecté comme iOS", () => expect(m(UA.ipadDesktop, { platform: "MacIntel", maxTouchPoints: 5 })).toBe("ios-safari"));
  it("déjà installée → masqué", () => expect(m(UA.pixelChrome, { standalone: true, hasPrompt: true })).toBe("installed"));
  it("PC", () => {
    expect(m(UA.pcChrome, { hasPrompt: true })).toBe("prompt");
    expect(m(UA.pcChrome)).toBe("desktop");
  });
  it("lien intent Chrome avec retour de secours", () => {
    const u = chromeIntentUrl("https://cvafri.vercel.app/dashboard?x=1");
    expect(u).toBe("intent://cvafri.vercel.app/dashboard?x=1#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=https%3A%2F%2Fcvafri.vercel.app%2Fdashboard%3Fx%3D1;end");
  });
  it("instructions en français pour chaque cas", () => {
    expect(installSteps("android-chrome").steps.join(" ")).toMatch(/⋮.*Installer l'application/);
    expect(installSteps("ios-safari").steps.join(" ")).toMatch(/Sur l'écran d'accueil/);
    expect(installSteps("inapp-android").title).toBe("Ouvre CVafri dans Chrome");
  });
});
