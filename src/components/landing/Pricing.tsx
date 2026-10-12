import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { PricingPlans } from "@/components/pricing/PricingPlans";

export function Pricing() {
  return (
    <section id="tarifs" data-testid="landing-pricing" className="bg-white py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Tarifs</p>
          <h2 className="mt-4 text-[clamp(30px,8.4vw,36px)] font-extrabold leading-tight tracking-[-0.03em] sm:text-5xl">
            Un prix <span className="font-serif font-normal italic text-primary-soft">pensé pour ici.</span>
          </h2>
          <p className="mt-4 text-ink-secondary">Commence gratuitement. Passe à la vitesse supérieure quand une candidature compte.</p>
        </Reveal>
        <div className="mt-10">
          <PricingPlans variant="landing" />
        </div>
        <p className="mt-6 text-center">
          <Link href="/tarifs" className="focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-[15px] font-semibold text-primary hover:underline sm:text-sm">Comparer les offres en détail <ArrowRight size={15} /></Link>
        </p>
      </div>
    </section>
  );
}
