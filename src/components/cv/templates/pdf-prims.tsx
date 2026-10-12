// Primitives react-pdf (côté serveur uniquement).
import path from "node:path";
import { Font, Image, Path, Svg, Text, View } from "@react-pdf/renderer";
import { flat, type Prims, type VProps, type TProps, type ImgProps, type CurveProps } from "./prims";

let registered = false;
export function registerPdfFonts() {
  if (registered) return;
  registered = true;
  const dir = path.join(process.cwd(), "src/lib/pdf/fonts");
  const fam = (family: string, file: string) =>
    Font.register({ family, fonts: [
      { src: path.join(dir, `${file}-400.ttf`), fontWeight: 400 },
      { src: path.join(dir, `${file}-700.ttf`), fontWeight: 700 },
      { src: path.join(dir, `${file}-400i.ttf`), fontWeight: 400, fontStyle: "italic" },
      { src: path.join(dir, `${file}-400i.ttf`), fontWeight: 700, fontStyle: "italic" },
    ] });
  fam("Jakarta", "plus-jakarta-sans"); fam("Inter", "inter"); fam("Lora", "lora"); fam("Roboto", "roboto");
  Font.registerHyphenationCallback((w) => [w]);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const V = ({ style, children, fixed, wrap }: VProps) => <View style={flat(style) as any} fixed={fixed} wrap={wrap}>{children}</View>;
const T = ({ style, children, minPresenceAhead, fixed }: TProps) => <Text style={flat(style) as any} minPresenceAhead={minPresenceAhead} fixed={fixed}>{children}</Text>;
// eslint-disable-next-line jsx-a11y/alt-text
const Img = ({ src, style }: ImgProps) => <Image src={src} style={style as any} />;
const Curve = ({ color, height }: CurveProps) => (
  <Svg viewBox="0 0 400 40" preserveAspectRatio="none" style={{ position: "absolute", left: 0, right: 0, bottom: -1, width: "100%", height }}>
    <Path d="M0 40 L0 30 C 150 40, 300 30, 400 0 L400 40 Z" fill={color} />
  </Svg>
);
export const PdfPrims: Prims = { V, T, Img, Curve };
