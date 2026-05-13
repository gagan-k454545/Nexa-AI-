import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import HeroSection from "@/components/sections/HeroSection";
import CategoriesOverview from "@/components/sections/CategoriesOverview";
import WhyChooseUs from "@/components/sections/WhyChooseUs";
import PricingTeaser from "@/components/sections/PricingTeaser";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <CategoriesOverview />
        <WhyChooseUs />
        <PricingTeaser />
      </main>
      <Footer />
    </>
  );
}