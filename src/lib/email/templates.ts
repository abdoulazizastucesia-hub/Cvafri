// Modèles d'e-mails (HTML compatible clients mail : tableaux + styles en ligne).

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function verificationEmail({ name, code, minutes, appUrl }: { name: string; code: string; minutes: number; appUrl: string }) {
  const first = esc(name.trim().split(/\s+/)[0] || "");
  const digits = code.split("").map((d) => `<td style="width:44px;height:54px;border:2px solid #E4DEFA;border-radius:10px;background:#F7F4FF;font:700 26px/54px 'Segoe UI',Arial,sans-serif;color:#2D1B7A;text-align:center">${d}</td>`).join('<td style="width:8px"></td>');
  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ton code CVafri</title></head>
<body style="margin:0;padding:0;background:#F4F2FA">
<div style="display:none;max-height:0;overflow:hidden">Ton code de vérification CVafri : ${code} (valable ${minutes} min)</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F2FA;padding:32px 12px">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border-radius:18px;overflow:hidden;box-shadow:0 10px 40px -18px rgba(76,47,175,.45)">
    <tr><td style="background:#6236E8;background-image:linear-gradient(135deg,#6E4CE0,#4C2FAF);padding:26px 32px">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="width:36px;height:36px;background:#FFFFFF;border-radius:9px;text-align:center;font:800 20px/36px 'Segoe UI',Arial,sans-serif;color:#6236E8">C</td>
        <td style="padding-left:10px;font:800 24px 'Segoe UI',Arial,sans-serif;color:#FFFFFF;letter-spacing:-.5px">CVafri</td>
      </tr></table>
    </td></tr>
    <tr><td style="padding:32px 32px 8px;font:400 15px/1.6 'Segoe UI',Arial,sans-serif;color:#2B2E45">
      <p style="margin:0 0 6px;font:700 22px/1.3 'Segoe UI',Arial,sans-serif;color:#0F1238">Bienvenue${first ? `, ${first}` : ""} !</p>
      <p style="margin:0 0 22px">Voici ton code pour confirmer ton adresse e-mail et activer ton compte CVafri :</p>
      <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 22px"><tr>${digits}</tr></table>
      <p style="margin:0 0 6px;text-align:center;color:#6B6E85;font-size:13px">Ce code expire dans <b>${minutes} minutes</b>.</p>
      <p style="margin:22px 0 0;text-align:center"><a href="${appUrl}/verification" style="display:inline-block;background:#6236E8;color:#FFFFFF;text-decoration:none;font:600 15px 'Segoe UI',Arial,sans-serif;padding:12px 26px;border-radius:10px">Saisir mon code</a></p>
    </td></tr>
    <tr><td style="padding:24px 32px 28px;font:400 12.5px/1.6 'Segoe UI',Arial,sans-serif;color:#8A8CA0">
      <hr style="border:none;border-top:1px solid #EEEBF3;margin:0 0 16px">
      Tu n'as pas créé de compte CVafri ? Ignore simplement cet e-mail : aucun compte ne sera activé.<br>
      Ne partage jamais ce code, l'équipe CVafri ne te le demandera jamais.
    </td></tr>
  </table>
  <p style="margin:16px 0 0;font:400 12px 'Segoe UI',Arial,sans-serif;color:#9A9CAB">CVafri — CV, lettres et candidatures pour l'Afrique francophone</p>
</td></tr></table>
</body></html>`;
  const text = `Bienvenue${first ? `, ${first}` : ""} !\n\nTon code de vérification CVafri : ${code}\nIl expire dans ${minutes} minutes.\n\nSaisis-le sur ${appUrl}/verification\n\nTu n'as pas créé de compte CVafri ? Ignore cet e-mail.`;
  return { subject: `${code} est ton code de vérification CVafri`, html, text };
}

/** Gabarit commun (en-tête violet CVafri, carte 520 px, lisible sur téléphone). */
function shell({ title, preheader, body, footer }: { title: string; preheader: string; body: string; footer: string }) {
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#F4F2FA">
<div style="display:none;max-height:0;overflow:hidden">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F2FA;padding:32px 12px">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border-radius:18px;overflow:hidden;box-shadow:0 10px 40px -18px rgba(76,47,175,.45)">
    <tr><td style="background:#6236E8;background-image:linear-gradient(135deg,#6E4CE0,#4C2FAF);padding:26px 32px">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="width:36px;height:36px;background:#FFFFFF;border-radius:9px;text-align:center;font:800 20px/36px 'Segoe UI',Arial,sans-serif;color:#6236E8">C</td>
        <td style="padding-left:10px;font:800 24px 'Segoe UI',Arial,sans-serif;color:#FFFFFF;letter-spacing:-.5px">CVafri</td>
      </tr></table>
    </td></tr>
    <tr><td style="padding:32px 28px 8px;font:400 15px/1.6 'Segoe UI',Arial,sans-serif;color:#2B2E45">${body}</td></tr>
    <tr><td style="padding:24px 28px 28px;font:400 12.5px/1.6 'Segoe UI',Arial,sans-serif;color:#8A8CA0">
      <hr style="border:none;border-top:1px solid #EEEBF3;margin:0 0 16px">${footer}
    </td></tr>
  </table>
  <p style="margin:16px 0 0;font:400 12px 'Segoe UI',Arial,sans-serif;color:#9A9CAB">CVafri — CV, lettres et candidatures pour l'Afrique francophone</p>
</td></tr></table>
</body></html>`;
}

const button = (href: string, label: string) =>
  `<p style="margin:22px 0 0;text-align:center"><a href="${href}" style="display:inline-block;background:#6236E8;color:#FFFFFF;text-decoration:none;font:600 16px 'Segoe UI',Arial,sans-serif;padding:14px 28px;border-radius:10px">${label}</a></p>`;

/** Lien de réinitialisation du mot de passe (usage unique, expirant). */
export function passwordResetEmail({ name, link, minutes }: { name: string; link: string; minutes: number }) {
  const first = esc(name.trim().split(/\s+/)[0] || "");
  const href = esc(link);
  const html = shell({
    title: "Réinitialise ton mot de passe CVafri",
    preheader: `Choisis un nouveau mot de passe (lien valable ${minutes} min).`,
    body: `<p style="margin:0 0 6px;font:700 22px/1.3 'Segoe UI',Arial,sans-serif;color:#0F1238">Bonjour${first ? ` ${first}` : ""},</p>
      <p style="margin:0 0 4px">Tu as demandé à réinitialiser le mot de passe de ton compte CVafri. Touche le bouton ci-dessous pour en choisir un nouveau :</p>
      ${button(href, "Choisir un nouveau mot de passe")}
      <p style="margin:18px 0 0;text-align:center;color:#6B6E85;font-size:13px">Ce lien expire dans <b>${minutes} minutes</b> et ne fonctionne qu'une seule fois.</p>
      <p style="margin:18px 0 0;color:#6B6E85;font-size:12.5px">Si le bouton ne marche pas, copie ce lien dans ton navigateur :<br><a href="${href}" style="color:#6236E8;word-break:break-all">${href}</a></p>`,
    footer: `Tu n'as rien demandé ? Ignore cet e-mail : ton mot de passe actuel reste valable.<br>Après le changement, tu seras déconnecté de tous tes appareils par sécurité.`,
  });
  const text = `Bonjour${first ? ` ${first}` : ""},\n\nPour choisir un nouveau mot de passe CVafri, ouvre ce lien (valable ${minutes} minutes, une seule fois) :\n${link}\n\nTu n'as rien demandé ? Ignore cet e-mail : ton mot de passe actuel reste valable.`;
  return { subject: "Réinitialise ton mot de passe CVafri", html, text };
}

/** Quelqu'un a tenté de créer un compte avec une adresse déjà inscrite : on prévient le titulaire. */
export function existingAccountEmail({ name, appUrl, resetAvailable }: { name: string; appUrl: string; resetAvailable: boolean }) {
  const first = esc(name.trim().split(/\s+/)[0] || "");
  const target = resetAvailable ? `${appUrl}/mot-de-passe-oublie` : `${appUrl}/connexion`;
  const html = shell({
    title: "Tu as déjà un compte CVafri",
    preheader: "Une inscription a été tentée avec ton adresse e-mail.",
    body: `<p style="margin:0 0 6px;font:700 22px/1.3 'Segoe UI',Arial,sans-serif;color:#0F1238">Bonjour${first ? ` ${first}` : ""},</p>
      <p style="margin:0 0 4px">Quelqu'un (peut-être toi) a essayé de créer un compte CVafri avec cette adresse e-mail. Tu as <b>déjà un compte</b> : inutile d'en créer un nouveau.</p>
      ${button(esc(`${appUrl}/connexion`), "Me connecter")}
      ${resetAvailable ? `<p style="margin:16px 0 0;text-align:center;font-size:14px">Mot de passe oublié ? <a href="${esc(target)}" style="color:#6236E8;font-weight:600">Le réinitialiser</a></p>` : ""}`,
    footer: `Ce n'était pas toi ? Aucune action n'est nécessaire : personne ne peut accéder à ton compte sans ton mot de passe.`,
  });
  const text = `Bonjour${first ? ` ${first}` : ""},\n\nQuelqu'un a essayé de créer un compte CVafri avec cette adresse. Tu as déjà un compte : connecte-toi sur ${appUrl}/connexion${resetAvailable ? `\nMot de passe oublié ? ${target}` : ""}\n\nCe n'était pas toi ? Aucune action n'est nécessaire.`;
  return { subject: "Tu as déjà un compte CVafri", html, text };
}
