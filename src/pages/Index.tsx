import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import WhyNowSection from "@/components/WhyNowSection";
import ThemesSection from "@/components/ThemesSection";
import HostsSection from "@/components/HostsSection";
import GuestsSection from "@/components/GuestsSection";
import FooterSection from "@/components/FooterSection";

const Index = () => {
  return (
    <main className="bg-background text-foreground min-h-screen">
      <HeroSection />
      <AboutSection />
      <WhyNowSection />
      <ThemesSection />
      <HostsSection />
      <GuestsSection />
      <FooterSection />
    </main>
  );
};

export default Index;
