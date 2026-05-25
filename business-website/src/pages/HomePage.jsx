import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import HowItWorks from "../components/HowItWorks";
import RestaurantPartner from "../components/RestaurantPartner";
import Testimonials from "../components/Testimonials";
import { Features, LanguagesSection, Contact, Footer } from "../components/Sections";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <RestaurantPartner />
        <Testimonials />
        <Features />
        <LanguagesSection />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
