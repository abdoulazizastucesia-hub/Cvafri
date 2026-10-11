import {
  BadgeCheck,
  BookMarked,
  CircleDot,
  CircleUserRound,
  Clock3,
  Compass,
  LayoutGrid,
  LineChart,
  NotebookText,
  Briefcase,
  ClipboardCheck,
  FilePenLine,
  FileText,
  Gauge,
  Home,
  Mail,
  Send,
  Target,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const navItems: NavItem[] = [
  { href: "/hub", label: "Hub", icon: Home },
  { href: "/hub/mes-cv", label: "Mon CV", icon: Clock3 },
  { href: "/hub/adapter", label: "Adapter", icon: Compass },
  { href: "/hub/scores", label: "Scores ATS", icon: LayoutGrid },
  { href: "/hub/lettres", label: "Lettres", icon: BookMarked },
  { href: "/hub/emails", label: "Mails", icon: CircleUserRound },
  { href: "/hub/suivi", label: "Tracker", icon: CircleDot },
  { href: "/hub/checklist", label: "Checklist", icon: BadgeCheck },
];

export type Module = { slug: string; title: string; desc: string; icon: LucideIcon; tag?: string };

export const modules: Module[] = [
  { slug: "cv", title: "Créer un CV", desc: "Crée un CV moderne, professionnel et percutant en quelques minutes.", icon: FilePenLine },
  { slug: "adapter", title: "Adapter à une offre", desc: "Adapte ton CV à une offre d'emploi et augmente tes chances.", icon: Target },
  { slug: "scores", title: "Score ATS", desc: "Vérifie ton CV et obtiens un score ATS détaillé avec des conseils.", icon: LineChart },
  { slug: "lettres", title: "Lettre de motivation", desc: "Rédige une lettre de motivation personnalisée et convaincante.", icon: NotebookText },
  { slug: "stage", title: "Demande de stage", desc: "Crée une demande de stage claire, professionnelle et efficace.", icon: Send },
  { slug: "suivi", title: "Tracker candidatures", desc: "Suis tes candidatures, relances et prochains rendez-vous.", icon: Briefcase },
  { slug: "emails", title: "E-mails pro", desc: "Rédige tes e-mails de candidature, relance et remerciement.", icon: Mail },
  { slug: "checklist", title: "Checklist dossier", desc: "Vérifie que ton dossier de candidature est complet avant l'envoi.", icon: ClipboardCheck },
];

// Données de démonstration (V1 statique, remplacées par Prisma ensuite)
export const recentCvs = [
  { id: "1", title: "Développeur Full Stack", mode: "International", updated: "il y a 2 h", ats: 92, match: 81 },
  { id: "2", title: "Chargée de communication", mode: "Local Afrique", updated: "hier", ats: 86, match: 74 },
  { id: "3", title: "Stage — Analyste financier", mode: "Local Afrique", updated: "il y a 5 j", ats: 71, match: 58 },
];

export const chain = [
  { key: "profil", label: "Profil", done: true },
  { key: "docs", label: "Documents", done: true },
  { key: "scores", label: "Scores", done: false, current: true },
  { key: "pack", label: "Pack final", done: false },
];

export const applications = [
  { company: "Orange Côte d'Ivoire", role: "Dév. Full Stack", status: "Entretien", date: "14 oct." },
  { company: "Ecobank", role: "Analyste data", status: "Envoyée", date: "09 oct." },
  { company: "Wave Sénégal", role: "Product designer", status: "Relance", date: "16 oct." },
];
