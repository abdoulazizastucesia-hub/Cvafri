// Couleurs du CV : préréglages + palette dérivée avec contraste garanti (partagé client / serveur / PDF / Word).

export const DEFAULT_CV_COLOR = "#6542DC";

export const CV_COLORS: { id: string; label: string; hex: string }[] = [
  { id: "violet", label: "Violet CVafri", hex: DEFAULT_CV_COLOR },
  { id: "marine", label: "Bleu marine", hex: "#1E3A5F" },
  { id: "bleu", label: "Bleu", hex: "#2563EB" },
  { id: "vert", label: "Vert", hex: "#2E7D32" },
  { id: "emeraude", label: "Vert émeraude", hex: "#059669" },
  { id: "bordeaux", label: "Rouge bordeaux", hex: "#8B1E3F" },
  { id: "orange", label: "Orange", hex: "#E8711A" },
  { id: "anthracite", label: "Gris anthracite", hex: "#374151" },
  { id: "noir", label: "Noir", hex: "#111111" },
  { id: "turquoise", label: "Turquoise", hex: "#14B8A6" },
];

export const isHexColor = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);
export const normalizeColor = (v: unknown) => (isHexColor(v) ? v.toUpperCase() : DEFAULT_CV_COLOR);
export const colorLabel = (hex: string) => CV_COLORS.find((c) => c.hex.toUpperCase() === hex.toUpperCase())?.label ?? `Personnalisée (${hex.toUpperCase()})`;

type RGB = [number, number, number];
const toRgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const toHex = (c: RGB) => "#" + c.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("").toUpperCase();
const mix = (a: string, b: string, t: number) => { const x = toRgb(a), y = toRgb(b); return toHex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t) as RGB); };

/** Luminance relative WCAG. */
export function luminance(hex: string) {
  const [r, g, b] = toRgb(hex).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

export const INK = "#0F1238";
const WHITE = "#FFFFFF";

/** Assombrit progressivement jusqu'à atteindre le contraste demandé sur fond blanc. */
function readableOnWhite(hex: string, min = 4.5) {
  let c = hex;
  for (let i = 0; i < 20 && contrast(c, WHITE) < min; i++) c = mix(c, "#000000", 0.08);
  return c;
}

export type CvPalette = {
  accent: string; header: string; headerEnd: string; headerText: string; headerTextSoft: string;
  heading: string; chip: string; chipText: string; dotOff: string; line: string;
};

/** Palette complète à partir d'une couleur : texte d'en-tête blanc ou foncé selon la luminance. */
export function cvPalette(input: unknown): CvPalette {
  const accent = normalizeColor(input);
  const headerText = contrast(accent, WHITE) >= contrast(accent, INK) ? WHITE : INK;
  const heading = readableOnWhite(accent);
  return {
    accent,
    header: accent,
    headerEnd: mix(accent, "#000000", 0.08),
    headerText,
    headerTextSoft: headerText === WHITE ? "rgba(255,255,255,0.9)" : "rgba(15,18,56,0.78)",
    heading,
    chip: mix(accent, WHITE, 0.88),
    chipText: readableOnWhite(heading, 6),
    dotOff: mix(accent, WHITE, 0.8),
    line: mix(accent, WHITE, 0.9),
  };
}

/** Hex sans « # » (docx). */
export const bare = (hex: string) => hex.replace("#", "").toUpperCase();
