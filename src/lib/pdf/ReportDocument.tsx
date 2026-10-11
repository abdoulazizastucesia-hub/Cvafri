import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { Analysis, CheckStatus } from "@/lib/scoring";

const C = { primary: "#6236E8", deep: "#4C2FAF", ink: "#0F1238", body: "#4B4E63", line: "#E6E2F0", ok: "#18A944", warn: "#F07206", fail: "#DC2626", chip: "#EFE9FD" };
const s = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10, color: C.ink, padding: 40, paddingBottom: 50 },
  h1: { fontFamily: "Helvetica-Bold", fontSize: 20, color: C.ink },
  sub: { color: C.body, marginTop: 4 },
  row: { flexDirection: "row", marginTop: 18 },
  card: { flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 14, alignItems: "center" },
  big: { fontFamily: "Helvetica-Bold", fontSize: 34 },
  label: { fontSize: 9, color: C.body, marginTop: 2 },
  h2: { fontFamily: "Helvetica-Bold", fontSize: 12, color: C.deep, marginTop: 20, marginBottom: 6 },
  check: { flexDirection: "row", paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: "#F1EEF7" },
  badge: { width: 52, fontFamily: "Helvetica-Bold", fontSize: 8.5 },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  chip: { fontSize: 8.5, paddingVertical: 3, paddingHorizontal: 6, borderRadius: 3, marginRight: 4, marginBottom: 4 },
  li: { flexDirection: "row", marginTop: 3 },
  footer: { position: "absolute", bottom: 20, left: 40, right: 40, fontSize: 7.5, color: "#9A9CAB", textAlign: "center" },
});
const STATUS: Record<CheckStatus, { t: string; c: string }> = { pass: { t: "OK", c: C.ok }, warn: { t: "À AMÉLIORER", c: C.warn }, fail: { t: "MANQUANT", c: C.fail } };
const tone = (n: number) => (n >= 75 ? C.ok : n >= 50 ? C.warn : C.fail);

export function ReportDocument({ analysis, cvTitle, offerTitle, mode, createdAt }: { analysis: Analysis; cvTitle: string; offerTitle: string; mode: "local" | "intl"; createdAt: Date }) {
  const { ats, match } = analysis;
  const date = createdAt.toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Ouagadougou" });
  return (
    <Document title={`Rapport ATS — ${cvTitle}`} author="CVafri" creator="CVafri" producer="CVafri">
      <Page size="A4" style={s.page}>
        <Text style={s.h1}>Rapport de scores CVafri</Text>
        <Text style={s.sub}>CV : {cvTitle} ({mode === "intl" ? "International ATS" : "Mode Local Afrique"}){offerTitle ? `  ·  Offre : ${offerTitle}` : ""}</Text>
        <Text style={[s.sub, { fontSize: 8.5 }]}>Analyse du {date}</Text>
        <View style={s.row}>
          <View style={[s.card, { marginRight: 10 }]}>
            <Text style={[s.big, { color: tone(ats.score) }]}>{ats.score}/100</Text>
            <Text style={{ fontFamily: "Helvetica-Bold", marginTop: 4 }}>Score ATS technique</Text>
            <Text style={s.label}>{ats.label}</Text>
          </View>
          <View style={[s.card, { marginRight: 10 }]}>
            <Text style={[s.big, { color: match ? tone(match.score) : C.body }]}>{match ? `${match.score}/100` : "—"}</Text>
            <Text style={{ fontFamily: "Helvetica-Bold", marginTop: 4 }}>Matching CV ↔ offre</Text>
            <Text style={s.label}>{match ? match.label : "Aucune offre fournie"}</Text>
          </View>
          <View style={s.card}>
            <Text style={[s.big, { color: C.primary }]}>{analysis.global}/100</Text>
            <Text style={{ fontFamily: "Helvetica-Bold", marginTop: 4 }}>Score global</Text>
            <Text style={s.label}>{match ? "40 % technique + 60 % matching" : "Score technique seul"}</Text>
          </View>
        </View>

        <Text style={s.h2}>Checklist technique ATS</Text>
        {ats.checks.map((c) => (
          <View key={c.id} style={s.check} wrap={false}>
            <Text style={[s.badge, { color: STATUS[c.status].c }]}>{STATUS[c.status].t}</Text>
            <Text style={{ width: 150, fontFamily: "Helvetica-Bold" }}>{c.title}</Text>
            <Text style={{ flex: 1, color: C.body }}>{c.detail}</Text>
          </View>
        ))}

        {match && (
          <>
            <Text style={s.h2}>Matching avec l&apos;offre</Text>
            {match.criteria.map((c) => (
              <View key={c.id} style={s.check} wrap={false}>
                <Text style={[s.badge, { color: tone(c.value * 100) }]}>{Math.round(c.value * 100)} %</Text>
                <Text style={{ width: 150, fontFamily: "Helvetica-Bold" }}>{c.title}</Text>
                <Text style={{ flex: 1, color: C.body }}>{c.detail}</Text>
              </View>
            ))}
            <Text style={[s.h2, { fontSize: 10.5 }]}>Mots-clés présents ({match.present.length})</Text>
            <View style={s.chips}>{match.present.map((k) => <Text key={k} style={[s.chip, { backgroundColor: C.chip, color: C.deep }]}>{k}</Text>)}</View>
            <Text style={[s.h2, { fontSize: 10.5 }]}>Mots-clés manquants ({match.missing.length})</Text>
            <View style={s.chips}>{match.missing.map((k) => <Text key={k} style={[s.chip, { backgroundColor: "#FEF1E2", color: "#B45309" }]}>{k}</Text>)}</View>
          </>
        )}

        <Text style={s.h2}>Améliorations recommandées</Text>
        {[...(match?.improvements ?? []), ...ats.improvements].slice(0, 12).map((t, i) => (
          <View key={i} style={s.li} wrap={false}><Text style={{ width: 14, color: C.primary }}>{i + 1}.</Text><Text style={{ flex: 1 }}>{t}</Text></View>
        ))}
        <Text style={s.footer} fixed>Scores indicatifs, basés sur les bonnes pratiques ATS courantes · CVafri</Text>
      </Page>
    </Document>
  );
}
