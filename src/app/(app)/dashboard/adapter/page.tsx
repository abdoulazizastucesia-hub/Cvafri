import { ProBanner } from "@/components/pricing/ProBanner";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listCvs } from "@/lib/cvs";
import { Adapter } from "@/components/modules/Adapter";

export const metadata: Metadata = { title: "Adapter à une offre — CVafri" };
export const dynamic = "force-dynamic";

export default async function AdapterPage(props: { searchParams: Promise<{ cv?: string }> }) {
  const searchParams = await props.searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const cvs = await listCvs(user.id);
  return <><ProBanner feature="adapter" /><Adapter cvs={cvs.map((c) => ({ id: c.id, title: c.title, mode: c.mode }))} initialCv={searchParams.cv ?? null} /></>;
}
