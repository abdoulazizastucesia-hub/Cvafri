import { redirect } from "next/navigation";

// La carte « Demande de stage » du hub ouvre directement le modèle de lettre correspondant.
export default function StagePage() {
  redirect("/hub/lettres/editer?type=STAGE");
}
