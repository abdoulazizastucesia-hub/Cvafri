import { Document, Image, Page, Path, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import { cvPalette, type CvPalette } from "@/lib/cv-colors";
import { formatPeriod, formationTitle, langueDots, langueLabel, missionsList, skillsList, sortFormations, type CvData, type CvMode } from "@/components/cv/types";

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
  row: { flexDirection: "row", alignItems: "flex-start" },
  period: { fontSize: 9, color: C.deep, marginLeft: 8 },
  lang: { width: "50%", flexDirection: "row", alignItems: "center", marginBottom: 5 },
  ldot: { width: 6, height: 6, borderRadius: 3, marginRight: 2.5 },
  footer: { position: "absolute", bottom: 16, left: 40, right: 40, fontSize: 7.5, color: "#9A9CAB", textAlign: "center" },
});

const or = (v: string, f: string) => (v && v.trim() ? v.trim() : f);

/** PDF texte sélectionnable, calqué sur l'aperçu en direct. */
export function CvDocument({ data, mode }: { data: CvData; mode: CvMode }) {
  const local = mode === "local";
  const fullName = [data.prenom, data.nom].filter((x) => x.trim()).join(" ");
  const skills = skillsList(data.competences);
  const formations = sortFormations(data.formations);
  const langues = data.langues.filter((l) => l.nom.trim());
  const pal = cvPalette(data.couleur);
  const period = [s.period, { color: pal.heading }];

  return (
    <Document title={`CV ${fullName || ""}`.trim()} author="CVafri" creator="CVafri" producer="CVafri">
      <Page size="A4" style={s.page}>
        <View style={[s.header, { backgroundColor: pal.header }]}>
          {/* Photo uniquement en mode Local Afrique — jamais en International ATS */}
          {local && data.photo ? <Image src={data.photo} style={[s.photo, { borderColor: pal.headerText }]} /> : null}
          <Text style={[s.name, { color: pal.headerText }]}>{or(fullName, "VOTRE PRÉNOM NOM").toUpperCase()}</Text>
          <Text style={[s.role, { color: pal.headerText }]}>{or(data.posteVise, "POSTE VISÉ").toUpperCase()}</Text>
          <View style={[s.rule, { backgroundColor: pal.headerText }]} />
          <Svg viewBox="0 0 400 40" preserveAspectRatio="none" style={{ position: "absolute", bottom: -1, left: 0, width: "100%", height: 30 }}>
            <Path d="M0 40 L0 30 C 150 40, 300 30, 400 0 L400 40 Z" fill="#FFFFFF" />
          </Svg>
        </View>

        <View style={s.body}>
          {formations.length > 0 && (
            <Section pal={pal} title="FORMATION">
              {formations.map((f, i) => (
                <View key={f.id} style={i ? { marginTop: 7 } : {}} wrap={false}>
                  <View style={s.row}>
                    <Text style={[s.bold, { flex: 1 }]}>{formationTitle(f)}</Text>
                    <Text style={period}>{formatPeriod(f)}</Text>
                  </View>
                  {f.etablissement || f.ville ? <Text style={s.muted}>{[f.etablissement, f.ville].filter(Boolean).join(", ")}</Text> : null}
                  {f.specialite || f.mention ? <Text style={s.muted}>{[f.specialite, f.mention && `Mention ${f.mention}`].filter(Boolean).join(" — ")}</Text> : null}
                </View>
              ))}
            </Section>
          )}
          {data.experiences.length > 0 && (
            <Section pal={pal} title="EXPÉRIENCES PROFESSIONNELLES">
              {data.experiences.map((e, i) => (
                <View key={e.id} style={i ? { marginTop: 8 } : {}} wrap={false}>
                  <View style={s.row}>
                    <Text style={[s.bold, { flex: 1 }]}>{e.poste}</Text>
                    <Text style={period}>{formatPeriod(e)}</Text>
                  </View>
                  {e.entreprise || e.lieu ? <Text style={s.muted}>{[e.entreprise, e.lieu].filter(Boolean).join(" — ")}</Text> : null}
                  {missionsList(e.missions).map((m, k) => (
                    <View key={k} style={s.bullet}>
                      <Text style={{ width: 10 }}>•</Text>
                      <Text style={{ flex: 1 }}>{m}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </Section>
          )}
          {skills.length > 0 && (
            <Section pal={pal} title="COMPÉTENCES CLÉS">
              <View style={s.chips}>
                {skills.map((k, i) => <Text key={i} style={[s.chip, { backgroundColor: pal.chip, color: pal.chipText }]}>{k}</Text>)}
              </View>
            </Section>
          )}
          {langues.length > 0 && (
            <Section pal={pal} title="LANGUES">
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {langues.map((l) => (
                  <View key={l.id} style={s.lang} wrap={false}>
                    <Text style={{ width: 92 }}><Text style={s.bold}>{l.nom}</Text></Text>
                    <View style={{ flexDirection: "row", marginRight: 8 }}>
                      {Array.from({ length: 5 }, (_, k) => (
                        <View key={k} style={[s.ldot, { backgroundColor: k < langueDots(l) ? pal.accent : pal.dotOff }]} />
                      ))}
                    </View>
                    <Text style={[s.muted, { fontSize: 8.5 }]}>{langueLabel(l)}</Text>
                  </View>
                ))}
              </View>
            </Section>
          )}
          <Section pal={pal} title="INFOS PERSONNELLES" last>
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

function Section({ title, children, last, pal }: { title: string; children: React.ReactNode; last?: boolean; pal: CvPalette }) {
  return (
    <View style={[s.section, { borderBottomColor: pal.line }, last ? { borderBottomWidth: 0 } : {}]}>
      <View style={[s.dot, { backgroundColor: pal.heading }]} />
      <View style={{ flex: 1 }}>
        <Text style={[s.sTitle, { color: pal.heading }]} minPresenceAhead={40}>{title}</Text>
        {children}
      </View>
    </View>
  );
}
