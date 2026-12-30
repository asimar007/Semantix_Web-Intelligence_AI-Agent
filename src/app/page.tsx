import Features from "@/components/Features";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import FAQ from "@/components/FAQ";
import { Navbar } from "@/components/navbar";
import { ArchitectureSection } from "@/components/ArchitectureSection";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="pt-16 sm:pt-24">
        <Hero />
        <Features />
        <ArchitectureSection />
        <FAQ />
        <Footer />
      </main>
    </>
  );
}
