import HeroSection from "../Components/Home/HeroSection";
import AboutSection from "../Components/Home/AboutSection";
import ExperienceSection from "../Components/Home/ExperienceSection";
import ProjectsSection from "../Components/Home/ProjectsSection";
import SkillsSection from "../Components/Home/SkillsSection";
import CreativeLabSection from "../Components/Home/CreativeLabSection";
import ContactSection from "../Components/Home/ContactSection";

export default function Home() {
  return (
    <div className="w-full flex flex-col">
      <HeroSection />
      <AboutSection />
      <ExperienceSection />
      <ProjectsSection />
      <SkillsSection />
      <CreativeLabSection />
      <ContactSection />
    </div>
  );
}
