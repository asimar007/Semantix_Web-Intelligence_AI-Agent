import Features from "@/components/Features";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import FAQ from "@/components/FAQ";
import { ArchitectureSection } from "@/components/ArchitectureSection";

export default function Home() {
  return (
    <div className="mx-auto max-w-[900px] px-4 sm:px-8">
      <Hero />
      <Features />
      <ArchitectureSection />
      <FAQ />
      <Footer />
    </div>
  );
}
