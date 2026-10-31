import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { DemoVideo } from "@/components/landing/DemoVideo";
import { Features } from "@/components/landing/Features";
import { Manifesto } from "@/components/landing/Manifesto";
import { Protocol } from "@/components/landing/Protocol";
import { Pricing } from "@/components/landing/Pricing";
import { Footer } from "@/components/landing/Footer";
import { InstallApp } from "@/components/pwa/InstallApp";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <DemoVideo />
        <Features />
        <Manifesto />
        <Protocol />
        <Pricing />
        <section aria-label="Installer l'application" className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
          <InstallApp />
        </section>
      </main>
      <Footer />
    </>
  );
}
