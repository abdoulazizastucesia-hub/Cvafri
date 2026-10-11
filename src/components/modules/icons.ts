import { Award, Handshake, HelpCircle, MailCheck, MailX, NotebookText, RotateCw, Send, Sparkles, ThumbsUp, type LucideIcon } from "lucide-react";

export const LETTER_ICONS: Record<string, LucideIcon> = { MOTIVATION: NotebookText, STAGE: Send, SPONTANEE: Sparkles, RECOMMANDATION: Award };
export const EMAIL_ICONS: Record<string, LucideIcon> = { CANDIDATURE: Send, RELANCE: RotateCw, REMERCIEMENT: Handshake, ACCEPTATION: ThumbsUp, REFUS: MailX, INFORMATION: HelpCircle };
export const MailIcon = MailCheck;
