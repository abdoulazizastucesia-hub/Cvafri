// Installation de l'application (PWA) : détection de la plateforme et du bon parcours. Pur, testable.

export type InstallEnv = { ua: string; standalone: boolean; hasPrompt: boolean; maxTouchPoints?: number; platform?: string };
export type InstallMode =
  | "installed" // déjà ouverte comme application
  | "prompt" // invite native disponible (Chrome/Edge/Samsung sur Android, Chrome/Edge sur PC)
  | "android-chrome" // Android Chrome sans invite (pas encore déclenchée, refusée récemment…) : menu ⋮
  | "android-samsung" // Samsung Internet sans invite : menu ≡
  | "android-other" // Firefox, Opera, etc.
  | "ios-safari"
  | "ios-other" // Chrome / Firefox / Edge sur iPhone
  | "inapp-android" // navigateur intégré (WhatsApp, Facebook, Instagram…) : ouvrir dans Chrome
  | "inapp-ios" // navigateur intégré sur iPhone : ouvrir dans Safari
  | "desktop"; // PC sans invite

const INAPP = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|WhatsApp|Line\/|Snapchat|TikTok|musical_ly|Bytedance|Twitter|LinkedInApp|GSA\/|MicroMessenger|; wv\)/i;

export const isIos = (e: Pick<InstallEnv, "ua" | "maxTouchPoints" | "platform">) =>
  /iPhone|iPad|iPod/i.test(e.ua) || (e.platform === "MacIntel" && (e.maxTouchPoints ?? 0) > 1);
export const isAndroid = (ua: string) => /Android/i.test(ua);
export const isInApp = (ua: string) => INAPP.test(ua);

export function installMode(e: InstallEnv): InstallMode {
  if (e.standalone) return "installed";
  const ios = isIos(e);
  // Navigateurs intégrés : l'installation est impossible, même si une invite existait.
  if (isInApp(e.ua)) return ios ? "inapp-ios" : isAndroid(e.ua) ? "inapp-android" : "desktop";
  if (e.hasPrompt) return "prompt";
  if (ios) return /CriOS|FxiOS|EdgiOS|OPiOS/i.test(e.ua) ? "ios-other" : "ios-safari";
  if (isAndroid(e.ua)) {
    if (/SamsungBrowser/i.test(e.ua)) return "android-samsung";
    if (/Firefox|OPR|Opera|UCBrowser|MiuiBrowser|HeyTapBrowser/i.test(e.ua)) return "android-other";
    return "android-chrome";
  }
  return "desktop";
}

/** Lien qui ouvre la page courante dans Chrome depuis un navigateur intégré Android. */
export function chromeIntentUrl(href: string): string {
  const u = new URL(href);
  return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(href)};end`;
}

/** Étapes affichées quand l'invite native n'est pas disponible. */
export function installSteps(mode: InstallMode): { title: string; steps: string[] } {
  switch (mode) {
    case "android-chrome":
      return { title: "Installer CVafri sur ton téléphone", steps: ["Touche le menu ⋮ en haut à droite de Chrome.", "Choisis « Installer l'application » (ou « Ajouter à l'écran d'accueil »).", "Confirme avec « Installer » : l'icône CVafri apparaît avec tes applications."] };
    case "android-samsung":
      return { title: "Installer CVafri avec Samsung Internet", steps: ["Touche le menu ≡ en bas à droite.", "Choisis « Ajouter la page à », puis « Écran d'accueil ».", "Confirme avec « Ajouter ». Astuce : l'icône ⤓ dans la barre d'adresse installe aussi l'application."] };
    case "android-other":
      return { title: "Installer CVafri", steps: ["Ouvre le menu de ton navigateur (⋮ ou ≡).", "Choisis « Installer » ou « Ajouter à l'écran d'accueil ».", "Pour une installation complète, ouvre CVafri dans Google Chrome."] };
    case "ios-safari":
      return { title: "Ajouter à l'écran d'accueil", steps: ["Touche le bouton Partager (carré avec une flèche vers le haut) en bas de Safari.", "Fais défiler puis choisis « Sur l'écran d'accueil ».", "Touche « Ajouter » : l'icône CVafri apparaît sur ton écran d'accueil."] };
    case "ios-other":
      return { title: "Ajouter à l'écran d'accueil", steps: ["Touche le bouton Partager (dans la barre d'adresse ou le menu).", "Choisis « Sur l'écran d'accueil ».", "Si l'option n'apparaît pas, ouvre cvafri.vercel.app dans Safari."] };
    case "inapp-android":
      return { title: "Ouvre CVafri dans Chrome", steps: ["Tu es dans le navigateur d'une application (WhatsApp, Facebook…) : l'installation n'y est pas possible.", "Touche « Ouvrir dans Chrome » ci-dessous (ou le menu ⋮ → « Ouvrir dans Chrome »).", "Puis touche à nouveau « Installer l'application »."] };
    case "inapp-ios":
      return { title: "Ouvre CVafri dans Safari", steps: ["Tu es dans le navigateur d'une application (WhatsApp, Facebook…) : l'installation n'y est pas possible.", "Touche le menu ⋯ ou l'icône boussole, puis « Ouvrir dans Safari ».", "Dans Safari : Partager → « Sur l'écran d'accueil »."] };
    default:
      return { title: "Installer CVafri", steps: ["Dans Chrome ou Edge, clique sur l'icône d'installation à droite de la barre d'adresse.", "Ou ouvre le menu ⋮ → « Installer CVafri… »."] };
  }
}
