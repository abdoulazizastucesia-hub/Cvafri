import { Document, Image, Page, Path, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import type { CvData, CvMode } from "@/components/cv/types";

const C = { primary: "#6236E8", header: "#6542DC", deep: "#4C2FAF", ink: "#0F1238", body: "#4B4E63", line: "#E6E2F0", chip: "#EFE9FD" };

const s = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10, color: C.ink, paddingBottom: 36 },
  header: { backgroundColor: C.header, paddingTop: 22, paddingBottom: 44, alignItems: "center", position: "relative" },
  photo: { width: 84, height: 84, borderRadius: 42, borderWidth: 3, borderColor: "#FFFFFF", marginBottom: 10, objectFit: "cover" },
  name: { color: "#FFFFFF", fontFamily: "Helvetica-Bold", fontSize: 22, letterSpacing: 1 },
  role: { color: "#FFFFFF", fontSize: 10.5, letterSpacing: 0.8, marginTop: 4 },
  rule: { width: 40, height: 2, backgroundColor: "#FFFFFF", marginTop: 8 },
  body: { paddingHorizontal: 40, marginTop: 4 },
  section: { flexDirection: "row", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  dot: { width: 8, height: 8, borderRadius: 2, backgroundColor: C.deep, marginTop: 2, marginRight: 12 },
  sTitle: { fontFamily: "Helvetica-Bold", fontSize: 10.5, color: C.deep, letterSpacing: 0.6, marginBottom: 6 },
  bold: { fontFamily: "Helvetica-Bold" },
  muted: { color: C.body },
  bullet: { flexDirection: "row", marginTop: 2 },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  chip: { backgroundColor: C.chip, color: C.deep, fontSize: 9, paddingVertical: 3, paddingHorizontal: 7, borderRadius: 3, marginRight: 5, marginBottom: 5 },
  footer: { position: "absolute", bottom: 16, left: 40, right: 40, fontSize: 7.5, color: "#9A9CAB", textAlign: "center" },
});

const or = (v: string, f: string) => (v && v.trim() ? v.trim() : f);

/** PDF texte sélectionnable, calqué sur l'aperçu en direct. */
export function CvDocument({ data, mode }: { data: CvData; mode: CvMode }) {
  const local = mode === "local";
  const fullName = [data.prenom, data.nom].filter((x) => x.trim()).join(" ");
  const missions = data.missions.split("\n").map((m) => m.trim()).filter(Boolean);
  const skills = data.competences.split(",").map((x) => x.trim()).filter(Boolean);

  return (
    <Document title={`CV ${fullName || ""}`.trim()} author="CVafri" creator="CVafri" producer="CVafri">
      <Page size="A4" style={s.page}>
        <View style={s.header}>
          {/* Photo uniquement en mode Local Afrique — jamais en International ATS */}
          {local && data.photo ? <Image src={data.photo} style={s.photo} /> : null}
          <Text style={s.name}>{or(fullName, "VOTRE PRÉNOM NOM").toUpperCase()}</Text>
          <Text style={s.role}>{or(data.posteVise, "POSTE VISÉ").toUpperCase()}</Text>
          <View style={s.rule} />
          <Svg viewBox="0 0 400 40" preserveAspectRatio="none" style={{ position: "absolute", bottom: -1, left: 0, width: "100%", height: 30 }}>
            <Path d="M0 40 L0 30 C 150 40, 300 30, 400 0 L400 40 Z" fill="#FFFFFF" />
          </Svg>
        </View>

        <View style={s.body}>
          {(data.diplome || data.etablissement || data.specialite) && (
            <Section title="FORMATION">
              <Text style={s.bold}>{data.diplome}</Text>
              {data.etablissement ? <Text style={s.muted}>{data.etablissement}</Text> : null}
              {data.specialite ? <Text style={[s.bold, { marginTop: 4 }]}>{data.specialite}</Text> : null}
              <Text style={{ marginTop: 4 }}>{[data.periodeFormation, data.ville].filter(Boolean).join("  |  ")}</Text>
            </Section>
          )}
          {(data.poste || data.entreprise || missions.length > 0) && (
            <Section title="EXPÉRIENCES PROFESSIONNELLES">
              <Text style={s.bold}>{data.poste}</Text>
              {data.entreprise ? <Text style={s.muted}>{data.entreprise}</Text> : null}
              {missions.map((m, i) => (
                <View key={i} style={s.bullet}>
                  <Text style={{ width: 10 }}>•</Text>
                  <Text style={{ flex: 1 }}>{m}</Text>
                </View>
              ))}
              <Text style={{ marginTop: 4 }}>{[data.periodeExperience, data.lieuExperience].filter(Boolean).join("  |  ")}</Text>
            </Section>
          )}
          {skills.length > 0 && (
            <Section title="COMPÉTENCES CLÉS">
              <View style={s.chips}>
                {skills.map((k, i) => <Text key={i} style={s.chip}>{k}</Text>)}
              </View>
            </Section>
          )}
          <Section title="INFOS PERSONNELLES" last>
            {local && data.nationalite ? <Text><Text style={s.bold}>Nationalité : </Text>{data.nationalite}</Text> : null}
            {data.ville ? <Text>{data.ville}</Text> : null}
            {data.email ? <Text><Text style={s.bold}>Email : </Text>{data.email}</Text> : null}
            {data.telephone ? <Text><Text style={s.bold}>Téléphone : </Text>{data.telephone}</Text> : null}
          </Section>
        </View>
        <Text style={s.footer} fixed>CV généré avec CVafri · {local ? "Mode Local Afrique" : "International ATS"}</Text>
      </Page>
    </Document>
  );
}

function Section({ title, children, last }: { title: string; children: React.ReactNode; last?: boolean }) {
  return (
    <View style={[s.section, last ? { borderBottomWidth: 0 } : {}]} wrap={false}>
      <View style={s.dot} />
      <View style={{ flex: 1 }}>
        <Text style={s.sTitle}>{title}</Text>
        {children}
      </View>
    </View>
  );
}
