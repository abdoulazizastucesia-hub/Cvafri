import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { LetterDoc } from "@/lib/templates/letters";

const s = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10.5, color: "#0F1238", paddingTop: 48, paddingBottom: 56, paddingHorizontal: 56, lineHeight: 1.45 },
  band: { position: "absolute", top: 0, left: 0, right: 0, height: 6, backgroundColor: "#6236E8" },
  sender: { fontSize: 10 },
  senderName: { fontFamily: "Helvetica-Bold", fontSize: 12, color: "#4C2FAF", marginBottom: 2 },
  recipient: { marginTop: 18, marginLeft: "52%", fontSize: 10 },
  date: { marginTop: 14, marginLeft: "52%", fontSize: 10 },
  objet: { marginTop: 22, fontFamily: "Helvetica-Bold" },
  p: { marginTop: 9, textAlign: "justify" },
  sign: { marginTop: 26, marginLeft: "52%" },
  footer: { position: "absolute", bottom: 22, left: 56, right: 56, fontSize: 7.5, color: "#9A9CAB", textAlign: "center" },
});

export function LetterDocument({ doc, title }: { doc: LetterDoc; title: string }) {
  return (
    <Document title={title} author="CVafri" creator="CVafri" producer="CVafri">
      <Page size="A4" style={s.page}>
        <View style={s.band} fixed />
        <View style={s.sender}>
          {doc.sender.map((l, i) => <Text key={i} style={i === 0 ? s.senderName : undefined}>{l}</Text>)}
        </View>
        <View style={s.recipient}>{doc.recipient.map((l, i) => <Text key={i} style={i === 0 ? { fontFamily: "Helvetica-Bold" } : undefined}>{l}</Text>)}</View>
        <Text style={s.date}>{doc.placeDate}</Text>
        <Text style={s.objet}>Objet : {doc.objet}</Text>
        <Text style={{ marginTop: 16 }}>{doc.salutation}</Text>
        {doc.paragraphs.map((p, i) => <Text key={i} style={s.p}>{p}</Text>)}
        <Text style={s.p}>{doc.closing}</Text>
        <View style={s.sign}>{doc.signature.map((l, i) => <Text key={i} style={i === 0 ? { fontFamily: "Helvetica-Bold" } : { fontSize: 9.5, color: "#4B4E63" }}>{l}</Text>)}</View>
        <Text style={s.footer} fixed>Document généré avec CVafri</Text>
      </Page>
    </Document>
  );
}
