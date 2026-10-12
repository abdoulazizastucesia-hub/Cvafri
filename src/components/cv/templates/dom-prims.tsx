"use client";
// Primitives HTML : 1 pt du PDF = 1 px ici (page 595 × 842), mise à l'échelle par ScaledA4.
import { createContext, useContext, type CSSProperties } from "react";
import { flat, type Prims, type Style, type VProps, type TProps, type ImgProps, type CurveProps } from "./prims";

const InText = createContext(false);
/** Couleur d'accent exposée en data-color sur l'en-tête (tests). */
export const AccentCtx = createContext("");
/** Vignettes : pas d'identifiants de test (évite les doublons avec l'aperçu). */
export const QuietCtx = createContext(false);

function css(s: Style): CSSProperties {
  const o: Record<string, unknown> = { ...s };
  const bw = ["borderWidth", "borderTopWidth", "borderBottomWidth", "borderLeftWidth", "borderRightWidth"].some((k) => s[k] != null && s[k] !== 0);
  if (bw) o.borderStyle = "solid";
  if (s.borderWidth == null && bw) {
    for (const side of ["Top", "Bottom", "Left", "Right"]) if (s[`border${side}Width`] == null) o[`border${side}Width`] = 0;
  }
  return o as CSSProperties;
}

function V({ style, children, testid }: VProps) {
  const s = flat(style);
  const accent = useContext(AccentCtx);
  if (useContext(QuietCtx)) testid = undefined;
  return <div data-testid={testid} data-color={testid === "preview-header" ? accent : undefined} style={{ display: "flex", flexDirection: "column", minWidth: 0, ...css(s), ...(s.flexDirection ? { flexDirection: s.flexDirection as CSSProperties["flexDirection"] } : {}) }}>{children}</div>;
}
function T({ style, children, testid }: TProps) {
  const nested = useContext(InText);
  const s = css(flat(style));
  if (useContext(QuietCtx)) testid = undefined;
  if (nested) return <span style={s}>{children}</span>;
  const display = s.backgroundColor ? "inline-block" : "block";
  return <InText.Provider value={true}><p data-testid={testid} style={{ margin: 0, display, overflowWrap: "anywhere", ...s }}>{children}</p></InText.Provider>;
}
function Img({ src, style }: ImgProps) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="Photo" style={{ ...css(flat(style)), display: "block", flexShrink: 0 }} />;
}
function Curve({ color, height }: CurveProps) {
  return (
    <svg viewBox="0 0 400 40" preserveAspectRatio="none" style={{ position: "absolute", left: 0, right: 0, bottom: -1, width: "100%", height }}>
      <path d="M0 40 L0 30 C 150 40, 300 30, 400 0 L400 40 Z" fill={color} />
    </svg>
  );
}
export const DomPrims: Prims = { V, T, Img, Curve };
