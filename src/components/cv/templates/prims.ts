import type React from "react";
// Primitives de rendu communes : la même mise en page produit l'aperçu HTML et le PDF (react-pdf).
import type { ReactNode } from "react";

export type Style = Record<string, string | number | undefined>;
export type VProps = { style?: Style | Style[]; children?: ReactNode; fixed?: boolean; wrap?: boolean; testid?: string };
export type TProps = { style?: Style | Style[]; children?: ReactNode; minPresenceAhead?: number; fixed?: boolean; testid?: string };
export type ImgProps = { src: string; style?: Style };
export type CurveProps = { color: string; height: number };

export type Prims = {
  V: (p: VProps) => React.JSX.Element;
  T: (p: TProps) => React.JSX.Element;
  Img: (p: ImgProps) => React.JSX.Element;
  /** Bord inférieur courbe du bandeau « Moderne ». */
  Curve: (p: CurveProps) => React.JSX.Element;
};

export const flat = (s?: Style | Style[]): Style => (Array.isArray(s) ? Object.assign({}, ...s.filter(Boolean)) : s ?? {});

/** Page A4 en points (1 pt = 1 px dans l'aperçu, mis à l'échelle ensuite). */
export const PAGE_W = 595;
export const PAGE_H = 842;
