"use client";

import { useState } from "react";
import { Wand2 } from "lucide-react";
import { normalizeCvData, type CvData } from "@/components/cv/types";
import { prefillFromCv } from "@/lib/templates/prefill";
import type { Fields } from "@/lib/templates/common";
import { Btn, api, useToast } from "./ui";

export type CvOption = { id: string; title: string };

/** Sélecteur de CV + bouton « Pré-remplir » : complète les champs vides. */
export function CvPrefill({ cvs, cvId, onCvId, onFill, keys }: { cvs: CvOption[]; cvId: string; onCvId: (id: string) => void; onFill: (f: Fields) => void; keys: string[] }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const fill = async () => {
    if (!cvId) return toast("err", "Choisis d'abord un CV.");
    setBusy(true);
    const r = await api<{ cv: { data: CvData } }>(`/api/cvs/${cvId}`);
    setBusy(false);
    if (!r.ok) return toast("err", r.error);
    const all = prefillFromCv({ ...normalizeCvData(r.data.cv.data), photo: "" });
    onFill(Object.fromEntries(Object.entries(all).filter(([k, v]) => keys.includes(k) && v)));
    toast("ok", "Champs vides pré-remplis depuis ton CV.");
  };
  return (
    <div className="flex flex-wrap items-end gap-2 rounded-xl border border-[#E6E0F7] bg-primary-tile/60 p-3">
      <div className="min-w-[200px] flex-1">
        <label htmlFor="prefill-cv" className="text-[12.5px] font-semibold text-primary-deep">Pré-remplir depuis un CV</label>
        <select id="prefill-cv" value={cvId} onChange={(e) => onCvId(e.target.value)} className="input mt-1 h-12 sm:h-[38px] py-0">
          <option value="">{cvs.length ? "Choisir un CV…" : "Aucun CV enregistré"}</option>
          {cvs.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </div>
      <Btn type="button" variant="soft" onClick={fill} loading={busy} disabled={!cvs.length} data-testid="prefill"><Wand2 size={16} /> Pré-remplir</Btn>
    </div>
  );
}
