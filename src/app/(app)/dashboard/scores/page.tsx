import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { listCvs } from "@/lib/cvs";
import { listReports } from "@/lib/applications";
import { ScoresView, type CurrentReport } from "@/components/hub/ScoresView";
import type { Analysis } from "@/lib/scoring";

export const metadata: Metadata = { title: "Tes scores — CVafri" };
export const dynamic = "force-dynamic";

export default async function ScoresPage(props: { searchParams: Promise<{ id?: string; nouvelle?: string }> }) {
  const searchParams = await props.searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const [cvs, reports] = await Promise.all([listCvs(user.id), listReports(user.id)]);
  const id = searchParams.id ?? reports[0]?.id;
  const rep = id ? await prisma.scoreReport.findFirst({ where: { id, userId: user.id } }) : null;
  const current: CurrentReport | null = rep
    ? { id: rep.id, cvId: rep.cvId, cvTitle: rep.cvTitle, offerTitle: rep.offerTitle, mode: rep.mode, createdAt: rep.createdAt.toISOString(), result: rep.result as unknown as Analysis }
    : null;
  return <ScoresView key={current?.id ?? "none"} cvs={cvs.map((c) => ({ id: c.id, title: c.title, mode: c.mode }))} reports={reports} current={current} openForm={searchParams.nouvelle === "1"} />;
}
