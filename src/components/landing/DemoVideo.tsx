import { Reveal } from "@/components/ui/Reveal";

/**
 * Section démo filmée de l'accueil : lecteur HTML5 16:9 responsive.
 * Assets dans /public/demo/ (1080p + 720p + poster). Pas de numéro WhatsApp.
 */
export function DemoVideo() {
  return (
    <section id="demo" aria-labelledby="demo-heading" className="relative scroll-mt-24 bg-surface py-16 sm:py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Démo</p>
          <h2 id="demo-heading" className="mt-4 text-[clamp(28px,7.5vw,40px)] font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl md:text-5xl">
            CVafri en <span className="font-serif font-normal italic text-primary-soft">28 secondes.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-secondary sm:text-base">
            CV guidé en PDF compatible ATS, scores duals, lettres et e-mails — le parcours en un coup d&apos;œil.
          </p>
        </Reveal>

        <Reveal delay={0.08} className="mt-10 sm:mt-12">
          <div className="overflow-hidden rounded-2xl border border-line bg-dark shadow-card sm:rounded-3xl">
            {/* Ratio 16:9 réservé pour éviter le CLS */}
            <div className="relative aspect-video w-full bg-black">
              <video
                className="absolute inset-0 h-full w-full object-cover"
                controls
                playsInline
                muted
                preload="metadata"
                poster="/demo/poster.jpg"
                aria-label="Présentation CVafri en 28 secondes"
              >
                <source src="/demo/cvafri-demo-720p.mp4" type="video/mp4" media="(max-width: 900px)" />
                <source src="/demo/cvafri-demo-1080p.mp4" type="video/mp4" />
                Ton navigateur ne lit pas la vidéo HTML5.
              </video>
            </div>
          </div>
          <p className="mt-4 text-center text-[13px] text-ink-secondary">
            Son activable avec les commandes du lecteur · 16:9 · environ 1 à 2&nbsp;Mo
          </p>
        </Reveal>
      </div>
    </section>
  );
}
