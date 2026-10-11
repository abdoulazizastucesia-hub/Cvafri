import { describe, expect, it } from "vitest";
import { mailerAvailable, verificationEnabled } from "../email/config";
import { verificationEmail } from "../email/templates";
import { getMailer } from "../email/mailer";

describe("vérification d'e-mail : activation sûre", () => {
  it("désactivée sans drapeau", () => {
    expect(verificationEnabled({ NODE_ENV: "production", RESEND_API_KEY: "re_x", EMAIL_FROM: "a@b.c" })).toBe(false);
  });
  it("production sans clé Resend : jamais active (l'inscription reste fonctionnelle)", () => {
    expect(verificationEnabled({ NODE_ENV: "production", EMAIL_VERIFICATION_ENABLED: "true" })).toBe(false);
    expect(mailerAvailable({ NODE_ENV: "production" })).toBe(false);
    expect(getMailer({ NODE_ENV: "production" })).toBeNull();
  });
  it("production avec clé + expéditeur : active, envoi via Resend", () => {
    const env = { NODE_ENV: "production", EMAIL_VERIFICATION_ENABLED: "true", RESEND_API_KEY: "re_x", EMAIL_FROM: "CVafri <noreply@cvafri.app>" };
    expect(verificationEnabled(env)).toBe(true);
    expect(getMailer(env)?.name).toBe("resend");
  });
  it("développement : codes affichés dans les logs", () => {
    expect(verificationEnabled({ NODE_ENV: "development", EMAIL_VERIFICATION_ENABLED: "true" })).toBe(true);
    expect(getMailer({ NODE_ENV: "development" })?.name).toBe("console");
  });
});

describe("e-mail de vérification", () => {
  it("français, code visible, nom échappé", () => {
    const m = verificationEmail({ name: "Awa <script>", code: "042917", minutes: 10, appUrl: "https://cvafri.vercel.app" });
    expect(m.subject).toBe("042917 est ton code de vérification CVafri");
    expect(m.html).toContain(">0<");
    expect(m.html).toContain("10 minutes");
    expect(m.html).toContain("https://cvafri.vercel.app/verification");
    expect(m.html).not.toContain("<script>");
    expect(m.text).toContain("042917");
  });
});
