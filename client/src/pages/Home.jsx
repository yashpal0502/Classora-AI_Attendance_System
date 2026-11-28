import React from "react";
import Header from "../components/layout/Header";

import HeroSection from "../components/landing/HeroSection";
import FeaturesSection from "../components/landing/FeaturesSection";
import HowItWorks from "../components/landing/HowItWorks";
import TechnologySection from "../components/landing/TechnologySection";
import Footer from "../components/landing/Footer";

const Home = () => {
  return (
    <div className="min-h-screen">
      <Header />

      <main>
        <HeroSection />

        <FeaturesSection />

        <HowItWorks />

        <TechnologySection />
      </main>

      <Footer />
    </div>
  );
};

export default Home;
