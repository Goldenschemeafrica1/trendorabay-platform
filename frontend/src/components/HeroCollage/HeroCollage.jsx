import React from 'react';
import './HeroCollage.css';

const HeroCollage = ({ className = '' }) => (
  <div className={`hero-collage ${className}`} aria-hidden="true">
    <div className="hero-collage__tile hero-collage__tile--a">
      <img src="/landing-hero-3.jpeg" alt="" />
    </div>
    <div className="hero-collage__tile hero-collage__tile--b">
      <img src="/landing-hero-1.jpeg" alt="" />
    </div>
    <div className="hero-collage__tile hero-collage__tile--c">
      <img src="/landing-hero-2.jpeg" alt="" />
    </div>
  </div>
);

export default HeroCollage;
