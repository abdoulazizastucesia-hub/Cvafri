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
