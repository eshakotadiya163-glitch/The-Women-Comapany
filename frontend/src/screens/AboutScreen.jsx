import React from 'react';
import { motion } from 'framer-motion';
import './AboutScreen.css';

const AboutScreen = () => {
  return (
    <div className="about-screen">
      {/* Banner */}
      <section className="about-hero">
        <motion.div 
          className="about-hero-content"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1>Our Story</h1>
          <p>Redefining women’s health, beauty, and wellness with care that empowers.</p>
        </motion.div>
      </section>

      {/* Brand Story & Mission */}
      <section className="about-details">
        <div className="about-grid">
          <div className="about-text-card">
            <h2>The Mission</h2>
            <p>
              At **The Women Company**, we believe that self-care and hygiene should never be a compromise. 
              Our mission is to provide premium, organic, and dermatologist-approved products designed specifically 
              for the unique physiological needs of women.
            </p>
            <p>
              We are committed to tabo-free conversations around intimate health, wellness, and self-care. 
              From organic sanitary pads to vitamin-rich skincare, each product is crafted to support you through every stage of life.
            </p>
          </div>

          <div className="about-text-card highlights">
            <h2>Why Choose Us</h2>
            <ul className="highlight-list">
              <li>
                <strong>100% Organic & Clean:</strong> Free from parabens, synthetic fragrances, and chlorine.
              </li>
              <li>
                <strong>Designed by Experts:</strong> Formulated in collaboration with gynecologists and dermatologists.
              </li>
              <li>
                <strong>Empowerment First:</strong> 2% of all sales go to funding menstrual health education in underserved communities.
              </li>
              <li>
                <strong>Eco-Conscious Packaging:</strong> Biodegradable materials that care for the earth.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Empowerment section */}
      <section className="about-empowerment">
        <div className="empowerment-content">
          <h2>Empowering Every Woman</h2>
          <p>
            We believe that education is the ultimate catalyst for change. By providing free workshops, resources, 
            and donation kits, we help women and young girls claim ownership of their health and hygiene with pride.
          </p>
          <div className="empowerment-stats">
            <div className="stat-item">
              <h3>50K+</h3>
              <p>Hygiene Kits Donated</p>
            </div>
            <div className="stat-item">
              <h3>100+</h3>
              <p>Wellness Workshops Held</p>
            </div>
            <div className="stat-item">
              <h3>100%</h3>
              <p>Committed to Your Care</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutScreen;
