import type { Metadata } from "next";
import { ScoresView } from "@/components/hub/ScoresView";

export const metadata: Metadata = { title: "Tes scores — CVafri" };

export default function ScoresPage() {
  return <ScoresView />;
}
