// Les 6 modèles de CV, écrits une seule fois avec des primitives neutres (aperçu HTML = PDF).
import type { CvView } from "@/lib/cv-view";
import type { SectionId } from "@/lib/cv-templates";
import { PAGE_H, PAGE_W, type Prims, type Style } from "./prims";

const INK = "#0F1238";
const BODY = "#4B4E63";
const MUTED = "#6B6E80";
const PH = "#A3A6B8"; // textes d'exemple de l'aperçu
const RULE = "#DCDCE6";

type Ctx = { P: Prims; v: CvView };
type Tone = { text: string; muted: string; accent: string; chipBg: string; chipText: string; dotOn: string; dotOff: string };

const sampleExp = { title: "Intitulé du poste", org: "Entreprise — Ville", period: "20XX – 20XX", missions: ["Réalisation de missions et responsabilités clés", "Résultats et impacts obtenus"] };
const sampleForm = { title: "Diplôme / Titre du diplôme", place: "Établissement, Ville", extra: "", period: "20XX – 20XX" };
const sampleSkills = ["Compétence 1", "Compétence 2", "Compétence 3", "Compétence 4"];

/* ------------------------------------------------------------------ */
/* Contenus de sections (réutilisés par tous les modèles)               */
/* ------------------------------------------------------------------ */

function Entry({ P, title, sub, extra, period, missions, tone, ph, periodAbove }: {
  P: Prims; title: string; sub: string; extra?: string; period: string; missions?: string[]; tone: Tone; ph?: boolean; periodAbove?: boolean;
}) {
  const c = ph ? PH : tone.text;
  return (
    <P.V wrap={false} style={{ marginBottom: 7 }}>
      {periodAbove && period ? <P.T style={{ fontSize: 8, fontWeight: 700, color: ph ? PH : tone.accent, letterSpacing: 0.4, marginBottom: 1 }}>{period.toUpperCase()}</P.T> : null}
      <P.V style={{ flexDirection: "row", alignItems: "flex-start" }}>
        <P.T style={{ flex: 1, fontWeight: 700, color: c }}>{title}</P.T>
        {!periodAbove && period ? <P.T style={{ fontSize: 8.5, color: ph ? PH : tone.accent, marginLeft: 8 }}>{period}</P.T> : null}
      </P.V>
      {sub ? <P.T style={{ color: ph ? PH : tone.muted }}>{sub}</P.T> : null}
      {extra ? <P.T style={{ color: ph ? PH : tone.muted }}>{extra}</P.T> : null}
      {(missions ?? []).map((m, i) => (
        <P.V key={i} style={{ flexDirection: "row", marginTop: 1.5 }}>
          <P.T style={{ width: 9, color: ph ? PH : tone.accent }}>•</P.T>
          <P.T style={{ flex: 1, color: ph ? PH : tone.text }}>{m}</P.T>
        </P.V>
      ))}
    </P.V>
  );
}

function Experiences({ P, v, tone, periodAbove }: Ctx & { tone: Tone; periodAbove?: boolean }) {
  if (!v.experiences.length) return <Entry P={P} tone={tone} ph sub={sampleExp.org} {...sampleExp} periodAbove={periodAbove} />;
  return <>{v.experiences.map((e) => <Entry key={e.id} P={P} tone={tone} title={e.title || "Poste"} sub={e.org} period={e.period} missions={e.missions} periodAbove={periodAbove} />)}</>;
}
function Formations({ P, v, tone, periodAbove }: Ctx & { tone: Tone; periodAbove?: boolean }) {
  if (!v.formations.length) return <Entry P={P} tone={tone} ph title={sampleForm.title} sub={sampleForm.place} period={sampleForm.period} periodAbove={periodAbove} />;
  return <>{v.formations.map((f) => <Entry key={f.id} P={P} tone={tone} title={f.title || "Diplôme"} sub={f.place} extra={f.extra} period={f.period} periodAbove={periodAbove} />)}</>;
}

/** Frise chronologique (Créatif). */
function Timeline({ P, items, tone }: { P: Prims; items: { id: string; title: string; sub: string; extra?: string; period: string; missions?: string[]; ph?: boolean }[]; tone: Tone }) {
  return (
    <P.V>
      {items.map((it, i) => (
        <P.V key={it.id} wrap={false} style={{ flexDirection: "row" }}>
          <P.V style={{ width: 16, alignItems: "center" }}>
            <P.V style={{ width: 9, height: 9, borderRadius: 5, borderWidth: 2, borderColor: tone.accent, backgroundColor: "#FFFFFF", marginTop: 2 }} />
            {i < items.length - 1 ? <P.V style={{ width: 1.5, flexGrow: 1, backgroundColor: tone.dotOff, marginTop: 1 }} /> : null}
          </P.V>
          <P.V style={{ flex: 1, paddingLeft: 6 }}>
            <Entry P={P} tone={tone} ph={it.ph} title={it.title} sub={it.sub} extra={it.extra} period={it.period} missions={it.missions} periodAbove />
          </P.V>
        </P.V>
      ))}
    </P.V>
  );
}

function Chips({ P, items, tone, ph }: { P: Prims; items: string[]; tone: Tone; ph?: boolean }) {
  return (
    <P.V style={{ flexDirection: "row", flexWrap: "wrap" }}>
      {items.map((k, i) => (
        <P.T key={i} style={{ fontSize: 8.5, backgroundColor: ph ? "#F1F1F5" : tone.chipBg, color: ph ? PH : tone.chipText, paddingTop: 2.5, paddingBottom: 2.5, paddingLeft: 6, paddingRight: 6, borderRadius: 3, marginRight: 4, marginBottom: 4 }}>{k}</P.T>
      ))}
    </P.V>
  );
}
const Inline = ({ P, items, tone, ph }: { P: Prims; items: string[]; tone: Tone; ph?: boolean }) => <P.T style={{ color: ph ? PH : tone.text }}>{items.join("  ·  ")}</P.T>;
function List({ P, items, tone, ph }: { P: Prims; items: string[]; tone: Tone; ph?: boolean }) {
  return <P.V>{items.map((k, i) => <P.V key={i} style={{ flexDirection: "row", marginBottom: 2 }}><P.T style={{ width: 9, color: ph ? PH : tone.accent }}>•</P.T><P.T style={{ flex: 1, color: ph ? PH : tone.text }}>{k}</P.T></P.V>)}</P.V>;
}

function Dots({ P, n, tone }: { P: Prims; n: number; tone: Tone }) {
  return <P.V style={{ flexDirection: "row" }}>{[0, 1, 2, 3, 4].map((k) => <P.V key={k} testid={k < n ? "dot-on" : undefined} style={{ width: 5.5, height: 5.5, borderRadius: 3, marginRight: 2, backgroundColor: k < n ? tone.dotOn : tone.dotOff }} />)}</P.V>;
}
function Langues({ P, v, tone, variant }: Ctx & { tone: Tone; variant: "grid" | "text" | "stack" }) {
  if (variant === "text") return <P.V>{v.langues.map((l) => <P.T key={l.id} testid="preview-langue" style={{ color: tone.text, marginBottom: 1.5 }}><P.T style={{ fontWeight: 700 }}>{l.nom}</P.T> — {l.label}</P.T>)}</P.V>;
  if (variant === "stack") return (
    <P.V>{v.langues.map((l) => (
      <P.V key={l.id} testid="preview-langue" wrap={false} style={{ marginBottom: 5 }}>
        <P.V style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><P.T style={{ fontWeight: 700, color: tone.text }}>{l.nom}</P.T><Dots P={P} n={l.dots} tone={tone} /></P.V>
        <P.T style={{ fontSize: 8, color: tone.muted }}>{l.label}</P.T>
      </P.V>
    ))}</P.V>
  );
  return (
    <P.V style={{ flexDirection: "row", flexWrap: "wrap" }}>
      {v.langues.map((l) => (
        <P.V key={l.id} testid="preview-langue" wrap={false} style={{ width: "50%", flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
          <P.T style={{ width: 78, fontWeight: 700, color: tone.text }}>{l.nom}</P.T>
          <Dots P={P} n={l.dots} tone={tone} />
          <P.T style={{ fontSize: 8, color: tone.muted, marginLeft: 6, flex: 1 }}>{l.label}</P.T>
        </P.V>
      ))}
    </P.V>
  );
}
function Infos({ P, v, tone, compact }: Ctx & { tone: Tone; compact?: boolean }) {
  if (!v.infos.length) return <P.T style={{ color: PH }}>Ville, Pays · votre.email@exemple.com</P.T>;
  return (
    <P.V>
      {v.infos.map((i) => compact ? (
        <P.V key={i.kind} style={{ marginBottom: 4 }}><P.T style={{ fontSize: 7.5, color: tone.muted, letterSpacing: 0.5 }}>{i.label.toUpperCase()}</P.T><P.T style={{ color: tone.text }}>{i.value}</P.T></P.V>
      ) : (
        <P.T key={i.kind} style={{ color: tone.text, marginBottom: 1.5 }}><P.T style={{ fontWeight: 700 }}>{i.label} : </P.T>{i.value}</P.T>
      ))}
    </P.V>
  );
}

/** Contenu d'une section, selon le style du modèle. */
function Content({ id, P, v, tone, skills = "chips", langs = "grid", ints = "chips", timeline, periodAbove, compactInfos }: Ctx & {
  id: SectionId; tone: Tone; skills?: "chips" | "inline" | "list"; langs?: "grid" | "text" | "stack"; ints?: "chips" | "inline" | "list"; timeline?: boolean; periodAbove?: boolean; compactInfos?: boolean;
}) {
  const ph = v.placeholders;
  switch (id) {
    case "experiences":
      if (timeline) return <Timeline P={P} tone={tone} items={v.experiences.length ? v.experiences.map((e) => ({ id: e.id, title: e.title || "Poste", sub: e.org, period: e.period, missions: e.missions })) : [{ id: "x", ph: true, ...sampleExp, sub: sampleExp.org }]} />;
      return <Experiences P={P} v={v} tone={tone} periodAbove={periodAbove} />;
    case "formations":
      if (timeline) return <Timeline P={P} tone={tone} items={v.formations.length ? v.formations.map((f) => ({ id: f.id, title: f.title || "Diplôme", sub: f.place, extra: f.extra, period: f.period })) : [{ id: "f", ph: true, title: sampleForm.title, sub: sampleForm.place, period: sampleForm.period }]} />;
      return <Formations P={P} v={v} tone={tone} periodAbove={periodAbove} />;
    case "competences": {
      const items = v.skills.length ? v.skills : sampleSkills;
      const isPh = !v.skills.length && ph;
      return skills === "inline" ? <Inline P={P} items={items} tone={tone} ph={isPh} /> : skills === "list" ? <List P={P} items={items} tone={tone} ph={isPh} /> : <Chips P={P} items={items} tone={tone} ph={isPh} />;
    }
    case "langues":
      return <Langues P={P} v={v} tone={tone} variant={langs} />;
    case "interets":
      return ints === "inline" ? <Inline P={P} items={v.interets} tone={tone} /> : ints === "list" ? <List P={P} items={v.interets} tone={tone} /> : <Chips P={P} items={v.interets} tone={tone} />;
    case "infos":
      return <Infos P={P} v={v} tone={tone} compact={compactInfos} />;
  }
}

/* ------------------------------------------------------------------ */
/* Éléments communs                                                     */
/* ------------------------------------------------------------------ */

const toneOnWhite = (v: CvView): Tone => ({ text: INK, muted: BODY, accent: v.pal.heading, chipBg: v.pal.chip, chipText: v.pal.chipText, dotOn: v.pal.accent, dotOff: v.pal.dotOff });
const or = (s: string, f: string, ph: boolean) => s || (ph ? f : "");

function Photo({ P, v, size, border }: Ctx & { size: number; border?: string }) {
  if (!v.local) return null;
  const st: Style = { width: size, height: size, borderRadius: v.photoRound ? size / 2 : 6, objectFit: "cover", ...(border ? { borderWidth: 2.5, borderColor: border } : {}) };
  if (v.photo) return <P.Img src={v.photo} style={st} />;
  if (!v.placeholders) return null;
  return <P.V style={{ ...st, backgroundColor: "#E9E6F2", alignItems: "center", justifyContent: "center" }}><P.T style={{ fontSize: 8, color: "#8C88A3" }}>Photo</P.T></P.V>;
}
const hasPhoto = (v: CvView) => v.local && (!!v.photo || v.placeholders);
const profilText = (v: CvView) => v.profil || (v.placeholders ? "Votre présentation en 3 à 4 phrases : votre métier, vos années d'expérience, vos points forts et le poste que vous visez." : "");

function Footer({ P, v }: Ctx) {
  return <P.T fixed style={{ position: "absolute", bottom: 14, left: 40, right: 40, fontSize: 7, color: "#A0A2B1", textAlign: "center" }}>CV généré avec CVafri · {v.local ? "Mode Local Afrique" : "International ATS"}</P.T>;
}

/* ------------------------------------------------------------------ */
/* 1. Moderne : bandeau coloré à bord courbe                            */
/* ------------------------------------------------------------------ */

function Moderne({ P, v }: Ctx) {
  const tone = toneOnWhite(v);
  const ph = v.placeholders;
  const side = hasPhoto(v);
  const prof = profilText(v);
  const head = { color: v.pal.headerText };
  const soft = { color: v.pal.headerTextSoft };
  return (
    <P.V>
      <P.V testid="preview-header" style={{ backgroundColor: v.pal.header, color: v.pal.headerText, paddingTop: 24, paddingBottom: 40, paddingLeft: 40, paddingRight: 40, marginTop: -28, position: "relative" }}>
        {side ? (
          <P.V style={{ flexDirection: "row", alignItems: "center" }}>
            <Photo P={P} v={v} size={88} border={v.pal.headerText} />
            <P.V style={{ flex: 1, marginLeft: 20 }}>
              <P.T style={{ ...head, fontSize: 21, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase" }}>{or(v.name, "Votre prénom nom", ph)}</P.T>
              <P.T style={{ ...soft, fontSize: 10, letterSpacing: 0.5, textTransform: "uppercase", marginTop: 2 }}>{or(v.role, "Poste visé", ph)}</P.T>
              {prof ? <P.T testid="preview-profil" style={{ ...soft, fontSize: 9, lineHeight: 1.45, marginTop: 7 }}>{prof}</P.T> : null}
            </P.V>
          </P.V>
        ) : (
          <P.V style={{ alignItems: "center" }}>
            <P.T style={{ ...head, fontSize: 22, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", textAlign: "center" }}>{or(v.name, "Votre prénom nom", ph)}</P.T>
            <P.T style={{ ...soft, fontSize: 10, letterSpacing: 0.5, textTransform: "uppercase", marginTop: 2, textAlign: "center" }}>{or(v.role, "Poste visé", ph)}</P.T>
            <P.V style={{ width: 36, height: 2, backgroundColor: v.pal.headerText, marginTop: 7 }} />
            {prof ? <P.T testid="preview-profil" style={{ ...soft, fontSize: 9, lineHeight: 1.45, marginTop: 8, textAlign: "center" }}>{prof}</P.T> : null}
          </P.V>
        )}
        <P.Curve color="#FFFFFF" height={26} />
      </P.V>
      <P.V style={{ paddingLeft: 40, paddingRight: 40 }}>
        {v.sections.map((id, i) => (
          <P.V key={id} testid={`sec-${id}`} style={{ flexDirection: "row", paddingTop: 10, paddingBottom: 10, borderBottomWidth: i < v.sections.length - 1 ? 1 : 0, borderBottomColor: v.pal.line }}>
            <P.V style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: v.pal.heading, marginTop: 2, marginRight: 12 }} />
            <P.V style={{ flex: 1 }}>
              <P.T minPresenceAhead={40} style={{ fontSize: 10, fontWeight: 700, color: v.pal.heading, letterSpacing: 0.5, marginBottom: 5, textTransform: "uppercase" }}>{v.titles[id]}</P.T>
              <Content id={id} P={P} v={v} tone={tone} />
            </P.V>
          </P.V>
        ))}
      </P.V>
    </P.V>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Minimal ATS : une colonne, aucune couleur de fond                 */
/* ------------------------------------------------------------------ */

function Minimal({ P, v }: Ctx) {
  const tone: Tone = { ...toneOnWhite(v), accent: INK, chipBg: "#F2F2F5", chipText: INK, dotOn: INK, dotOff: "#D5D5DE" };
  const ph = v.placeholders;
  const prof = profilText(v);
  const contact = v.infos.filter((i) => i.kind !== "nationalite").map((i) => i.value);
  return (
    <P.V style={{ paddingLeft: 48, paddingRight: 48, paddingTop: 10 }}>
      <P.V testid="preview-header" style={{ flexDirection: "row", alignItems: "flex-start" }}>
        <P.V style={{ flex: 1 }}>
          <P.T style={{ fontSize: 22, fontWeight: 700, color: INK }}>{or(v.name, "Votre prénom nom", ph)}</P.T>
          <P.T style={{ fontSize: 11, color: v.pal.heading, marginTop: 2 }}>{or(v.role, "Poste visé", ph)}</P.T>
          <P.T style={{ fontSize: 8.5, color: BODY, marginTop: 5 }}>{contact.length ? contact.join("  |  ") : ph ? "Ville, Pays  |  votre.email@exemple.com  |  +000 00 00 00" : ""}</P.T>
        </P.V>
        <Photo P={P} v={v} size={66} />
      </P.V>
      {prof ? <P.T testid="preview-profil" style={{ fontSize: 9, lineHeight: 1.5, color: ph && !v.profil ? PH : BODY, marginTop: 10 }}>{prof}</P.T> : null}
      {v.sections.filter((s) => s !== "infos" || v.local).map((id) => (
        <P.V key={id} testid={`sec-${id}`} style={{ marginTop: 13 }}>
          <P.T minPresenceAhead={40} style={{ fontSize: 10, fontWeight: 700, color: INK, letterSpacing: 0.5, textTransform: "uppercase", paddingBottom: 3, borderBottomWidth: 0.8, borderBottomColor: RULE, marginBottom: 6 }}>{v.titles[id]}</P.T>
          <Content id={id} P={P} v={v} tone={tone} skills="inline" langs="text" ints="inline" />
        </P.V>
      ))}
    </P.V>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Classique : en-tête centré, filets fins                           */
/* ------------------------------------------------------------------ */

function Classique({ P, v }: Ctx) {
  const tone = toneOnWhite(v);
  const ph = v.placeholders;
  const prof = profilText(v);
  const contact = v.infos.filter((i) => i.kind !== "nationalite").map((i) => i.value);
  const photo = hasPhoto(v);
  return (
    <P.V style={{ paddingLeft: 50, paddingRight: 50, paddingTop: 6 }}>
      <P.V testid="preview-header" style={{ borderTopWidth: 3, borderTopColor: v.pal.heading, paddingTop: 14, alignItems: "center" }}>
        {photo ? <P.V style={{ marginBottom: 8 }}><Photo P={P} v={v} size={70} /></P.V> : null}
        <P.T style={{ fontSize: 23, fontWeight: 700, color: INK, letterSpacing: 0.5, textAlign: "center", textTransform: "uppercase" }}>{or(v.name, "Votre prénom nom", ph)}</P.T>
        <P.T style={{ fontSize: 10.5, color: v.pal.heading, letterSpacing: 0.5, marginTop: 3, textAlign: "center" }}>{or(v.role, "Poste visé", ph)}</P.T>
        <P.T style={{ fontSize: 8.5, color: BODY, marginTop: 5, textAlign: "center" }}>{contact.length ? contact.join("  ·  ") : ph ? "Ville, Pays  ·  votre.email@exemple.com" : ""}</P.T>
        {prof ? <P.T testid="preview-profil" style={{ fontSize: 9, lineHeight: 1.5, color: ph && !v.profil ? PH : BODY, fontStyle: "italic", marginTop: 9, textAlign: "center" }}>{prof}</P.T> : null}
        <P.V style={{ height: 0.8, backgroundColor: RULE, marginTop: 12, width: "100%" }} />
      </P.V>
      {v.sections.filter((s) => s !== "infos" || v.local).map((id) => (
        <P.V key={id} testid={`sec-${id}`} style={{ marginTop: 12 }}>
          <P.V style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
            <P.V style={{ flex: 1, height: 0.8, backgroundColor: v.pal.dotOff }} />
            <P.T minPresenceAhead={40} style={{ fontSize: 10, fontWeight: 700, color: v.pal.heading, letterSpacing: 0.5, textTransform: "uppercase", marginLeft: 10, marginRight: 10 }}>{v.titles[id]}</P.T>
            <P.V style={{ flex: 1, height: 0.8, backgroundColor: v.pal.dotOff }} />
          </P.V>
          <Content id={id} P={P} v={v} tone={tone} skills="inline" langs="grid" ints="inline" />
        </P.V>
      ))}
    </P.V>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Élégant : barre latérale colorée                                  */
/* ------------------------------------------------------------------ */

const SIDE_W = 190;
function Elegant({ P, v }: Ctx) {
  const tone = toneOnWhite(v);
  const sideTone: Tone = { text: v.pal.headerText, muted: v.pal.headerTextSoft, accent: v.pal.headerText, chipBg: "rgba(255,255,255,0.18)", chipText: v.pal.headerText, dotOn: v.pal.headerText, dotOff: v.pal.headerText === "#FFFFFF" ? "rgba(255,255,255,0.35)" : "rgba(15,18,56,0.25)" };
  const ph = v.placeholders;
  const prof = profilText(v);
  return (
    <>
    <P.V fixed style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: SIDE_W, backgroundColor: v.pal.header }} />
    <P.V style={{ flexDirection: "row", marginTop: -28, position: "relative" }}>
      <P.V testid="preview-side" style={{ width: SIDE_W, paddingTop: 30, paddingLeft: 20, paddingRight: 18, paddingBottom: 20 }}>
        {hasPhoto(v) ? <P.V style={{ alignItems: "center", marginBottom: 16 }}><Photo P={P} v={v} size={104} border={v.pal.headerText} /></P.V> : null}
        {v.side.map((id) => (
          <P.V key={id} testid={`sec-${id}`} style={{ marginBottom: 14 }}>
            <P.T minPresenceAhead={30} style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.5, color: v.pal.headerText, textTransform: "uppercase", paddingBottom: 3, borderBottomWidth: 0.8, borderBottomColor: sideTone.dotOff, marginBottom: 6 }}>{v.titles[id]}</P.T>
            <P.V style={{ fontSize: 8.5 }}><Content id={id} P={P} v={v} tone={sideTone} skills="list" langs="stack" ints="list" compactInfos /></P.V>
          </P.V>
        ))}
      </P.V>
      <P.V style={{ flex: 1, paddingTop: 34, paddingLeft: 26, paddingRight: 34 }}>
        <P.V testid="preview-header">
          <P.T style={{ fontSize: 24, fontWeight: 700, color: v.pal.heading, lineHeight: 1.1 }}>{or(v.name, "Votre prénom nom", ph)}</P.T>
          <P.T style={{ fontSize: 10.5, color: BODY, letterSpacing: 0.5, textTransform: "uppercase", marginTop: 4 }}>{or(v.role, "Poste visé", ph)}</P.T>
          {prof ? <P.T testid="preview-profil" style={{ fontSize: 9, lineHeight: 1.5, color: ph && !v.profil ? PH : BODY, marginTop: 10 }}>{prof}</P.T> : null}
        </P.V>
        {v.main.map((id) => (
          <P.V key={id} testid={`sec-${id}`} style={{ marginTop: 15 }}>
            <P.T minPresenceAhead={40} style={{ fontSize: 10.5, fontWeight: 700, color: v.pal.heading, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 2 }}>{v.titles[id]}</P.T>
            <P.V style={{ width: 28, height: 2, backgroundColor: v.pal.accent, marginBottom: 7 }} />
            <Content id={id} P={P} v={v} tone={tone} />
          </P.V>
        ))}
      </P.V>
    </P.V>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Créatif : deux colonnes, frise chronologique                      */
/* ------------------------------------------------------------------ */

function Creatif({ P, v }: Ctx) {
  const tone = toneOnWhite(v);
  const ph = v.placeholders;
  const prof = profilText(v);
  return (
    <P.V style={{ paddingLeft: 34, paddingRight: 34 }}>
      <P.V testid="preview-header" style={{ flexDirection: "row", alignItems: "center", paddingTop: 4, paddingBottom: 14 }}>
        <P.V style={{ width: 6, alignSelf: "stretch", backgroundColor: v.pal.accent, borderRadius: 3, marginRight: 14 }} />
        <P.V style={{ flex: 1 }}>
          <P.T style={{ fontSize: 25, fontWeight: 700, color: INK, lineHeight: 1.1 }}>{or(v.name, "Votre prénom nom", ph)}</P.T>
          <P.T style={{ fontSize: 11, fontWeight: 700, color: v.pal.heading, marginTop: 3 }}>{or(v.role, "Poste visé", ph)}</P.T>
          {prof ? <P.T testid="preview-profil" style={{ fontSize: 9, lineHeight: 1.5, color: ph && !v.profil ? PH : BODY, marginTop: 7 }}>{prof}</P.T> : null}
        </P.V>
        {hasPhoto(v) ? <P.V style={{ marginLeft: 16 }}><Photo P={P} v={v} size={92} border={v.pal.accent} /></P.V> : null}
      </P.V>
      <P.V style={{ flexDirection: "row" }}>
        <P.V testid="preview-side" style={{ width: 170, backgroundColor: v.pal.chip, borderRadius: 10, paddingTop: 14, paddingBottom: 6, paddingLeft: 14, paddingRight: 12, marginRight: 18, alignSelf: "flex-start" }}>
          {v.side.map((id) => (
            <P.V key={id} testid={`sec-${id}`} style={{ marginBottom: 12 }}>
              <P.T minPresenceAhead={30} style={{ fontSize: 9.5, fontWeight: 700, color: v.pal.heading, marginBottom: 5 }}>{v.titles[id]}</P.T>
              <P.V style={{ fontSize: 8.5 }}><Content id={id} P={P} v={v} tone={{ ...tone, chipBg: "#FFFFFF" }} langs="stack" compactInfos /></P.V>
            </P.V>
          ))}
        </P.V>
        <P.V style={{ flex: 1 }}>
          {v.main.map((id) => (
            <P.V key={id} testid={`sec-${id}`} style={{ marginBottom: 10 }}>
              <P.V style={{ flexDirection: "row", alignItems: "center", marginBottom: 7 }}>
                <P.T minPresenceAhead={40} style={{ fontSize: 11, fontWeight: 700, color: "#FFFFFF", backgroundColor: v.pal.heading, paddingTop: 3, paddingBottom: 3, paddingLeft: 9, paddingRight: 9, borderRadius: 10 }}>{v.titles[id]}</P.T>
              </P.V>
              <Content id={id} P={P} v={v} tone={tone} timeline />
            </P.V>
          ))}
        </P.V>
      </P.V>
    </P.V>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Exécutif : typographie forte, filets fins, titres en marge        */
/* ------------------------------------------------------------------ */

function Executif({ P, v }: Ctx) {
  const tone: Tone = { ...toneOnWhite(v), accent: v.pal.heading };
  const ph = v.placeholders;
  const prof = profilText(v);
  const contact = v.infos.filter((i) => i.kind !== "nationalite");
  return (
    <P.V style={{ paddingLeft: 44, paddingRight: 44, paddingTop: 8 }}>
      <P.V testid="preview-header" style={{ flexDirection: "row", alignItems: "flex-end", paddingBottom: 10, borderBottomWidth: 1.5, borderBottomColor: INK }}>
        {hasPhoto(v) ? <P.V style={{ marginRight: 14 }}><Photo P={P} v={v} size={70} /></P.V> : null}
        <P.V style={{ flex: 1 }}>
          <P.T style={{ fontSize: 30, fontWeight: 700, color: INK, lineHeight: 1.05, letterSpacing: 0 }}>{or(v.name, "Votre prénom nom", ph)}</P.T>
          <P.T style={{ fontSize: 10, color: v.pal.heading, letterSpacing: 0.5, textTransform: "uppercase", marginTop: 5 }}>{or(v.role, "Poste visé", ph)}</P.T>
        </P.V>
        <P.V style={{ alignItems: "flex-end", marginLeft: 12 }}>
          {(contact.length ? contact.map((c) => c.value) : ph ? ["Ville, Pays", "votre.email@exemple.com"] : []).map((c, i) => <P.T key={i} style={{ fontSize: 8.5, color: BODY, textAlign: "right" }}>{c}</P.T>)}
        </P.V>
      </P.V>
      {prof ? <P.T testid="preview-profil" style={{ fontSize: 9.5, lineHeight: 1.55, color: ph && !v.profil ? PH : INK, marginTop: 10, paddingBottom: 10, borderBottomWidth: 0.5, borderBottomColor: RULE }}>{prof}</P.T> : null}
      {v.sections.filter((s) => s !== "infos" || v.local).map((id) => (
        <P.V key={id} testid={`sec-${id}`} style={{ flexDirection: "row", paddingTop: 10, paddingBottom: 6, borderBottomWidth: 0.5, borderBottomColor: RULE }}>
          <P.T minPresenceAhead={40} style={{ width: 128, fontSize: 8, fontWeight: 700, color: v.pal.heading, letterSpacing: 0.5, textTransform: "uppercase", paddingRight: 10 }}>{v.titles[id]}</P.T>
          <P.V style={{ flex: 1 }}><Content id={id} P={P} v={v} tone={tone} skills="inline" langs="grid" ints="inline" /></P.V>
        </P.V>
      ))}
    </P.V>
  );
}

const LAYOUTS = { moderne: Moderne, minimal: Minimal, classique: Classique, elegant: Elegant, creatif: Creatif, executif: Executif };

/** Corps de page A4 (sans le conteneur Page / Document). */
export function CvLayout({ P, v }: Ctx) {
  const L = LAYOUTS[v.template];
  return (
    <>
      <L P={P} v={v} />
      <Footer P={P} v={v} />
    </>
  );
}

/** Style de la page (identique aperçu / PDF). */
export const pageStyle = (v: CvView): Style => ({ paddingTop: 28, paddingBottom: 40, fontSize: 9.5, lineHeight: 1.4, color: INK, backgroundColor: "#FFFFFF" });
export { PAGE_W, PAGE_H, MUTED };
