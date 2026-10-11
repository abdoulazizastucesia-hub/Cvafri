import { redirect } from "next/navigation";

// La carte « Demande de stage » du dashboard ouvre directement le modèle de lettre correspondant.
export default function StagePage() {
  redirect("/dashboard/lettres/editer?type=STAGE");
}
