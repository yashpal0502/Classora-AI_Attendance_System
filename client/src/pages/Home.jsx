import React from "react";
import Header from "../components/layout/Header";

import HeroSection from "../components/landing/HeroSection";
import FeaturesSection from "../components/landing/FeaturesSection";
import HowItWorks from "../components/landing/HowItWorks";

const Home = () => {
  return (
    <div className="min-h-screen">
      <Header />

      <main>
        <HeroSection />

        <FeaturesSection />

        <HowItWorks />
      </main>
    </div>
  );
};

export default Home;
