import { describe, expect, it } from "vitest";
import { passwordResetEmail, existingAccountEmail } from "../email/templates";
import { passwordResetEnabled } from "../email/config";

describe("e-mails mot de passe / compte existant", () => {
  it("lien de réinitialisation échappé, durée affichée", () => {
    const m = passwordResetEmail({ name: "Awa <b>", link: "https://cvafri.tech/mot-de-passe/nouveau?t=abc&x=1", minutes: 30 });
    expect(m.html).toContain("https://cvafri.tech/mot-de-passe/nouveau?t=abc&amp;x=1");
    expect(m.html).not.toContain("<b>,");
    expect(m.text).toContain("30 minutes");
  });
  it("avis compte existant sans révéler de données", () => {
    const m = existingAccountEmail({ name: "Awa", appUrl: "https://cvafri.tech", resetAvailable: true });
    expect(m.html).toContain("https://cvafri.tech/mot-de-passe-oublie");
    expect(existingAccountEmail({ name: "Awa", appUrl: "https://cvafri.tech", resetAvailable: false }).html).not.toContain("mot-de-passe-oublie");
  });
  it("drapeau + envoi possible requis", () => {
    expect(passwordResetEnabled({ NODE_ENV: "production", PASSWORD_RESET_ENABLED: "true" })).toBe(false);
    expect(passwordResetEnabled({ NODE_ENV: "production", PASSWORD_RESET_ENABLED: "true", RESEND_API_KEY: "k", EMAIL_FROM: "a@b.c" })).toBe(true);
    expect(passwordResetEnabled({ NODE_ENV: "production", RESEND_API_KEY: "k", EMAIL_FROM: "a@b.c" })).toBe(false);
  });
});
