import { LanguageProvider } from "./i18n/LanguageContext";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import {
  HowItWorks,
  Features,
  LanguagesSection,
  Partners,
  Contact,
  Footer,
} from "./components/Sections";

export default function App() {
  return (
    <LanguageProvider>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <Features />
        <LanguagesSection />
        <Partners />
        <Contact />
      </main>
      <Footer />
    </LanguageProvider>
  );
}
