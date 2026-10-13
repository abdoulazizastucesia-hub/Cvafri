import { Gift,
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
  ScanLine,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/dashboard/mes-cv", label: "Mon CV", icon: Clock3 },
  { href: "/dashboard/adapter", label: "Adapter", icon: Compass },
  { href: "/dashboard/scores", label: "Scores ATS", icon: LayoutGrid },
  { href: "/dashboard/lettres", label: "Lettres", icon: BookMarked },
  { href: "/dashboard/emails", label: "Mails", icon: CircleUserRound },
  { href: "/dashboard/suivi", label: "Tracker", icon: CircleDot },
  { href: "/dashboard/checklist", label: "Checklist", icon: BadgeCheck },
  { href: "/dashboard/scanner", label: "Scanner d'offre", icon: ScanLine },
  { href: "/dashboard/parrainage", label: "Parrainage", icon: Gift },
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
  { slug: "scanner", title: "Scanner d'offre", desc: "Photographie une offre : infos clés extraites, comparaison avec ton CV et suggestions.", icon: ScanLine, tag: "Premium" },
];

