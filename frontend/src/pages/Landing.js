import React from 'react';
import LandingNav from '../components/landing/LandingNav';
import Hero from '../components/landing/Hero';
import Problem from '../components/landing/Problem';
import Features from '../components/landing/Features';
import Preview from '../components/landing/Preview';
import HowItWorks from '../components/landing/HowItWorks';
import Why from '../components/landing/Why';
import About from '../components/landing/About';
import { FinalCta, Footer } from '../components/landing/Closing';
import '../components/landing/landing.css';

const Landing = () => (
  <div className="overflow-x-clip bg-white">
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:shadow-float">
      Skip to content
    </a>
    <LandingNav />
    <main id="main">
      <Hero />
      <Problem />
      <Features />
      <Preview />
      <HowItWorks />
      <Why />
      <About />
      <FinalCta />
    </main>
    <Footer />
  </div>
);

export default Landing;
