import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import { motion } from 'framer-motion';
import { FiArrowRight, FiShield, FiHeart, FiGlobe, FiSmile, FiMail } from 'react-icons/fi';
import { toast } from 'react-toastify';
import './HomeScreen.css';

const categories = [
  { name: 'Intimate Wash', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=400&q=80' },
  { name: 'Body Wash', image: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=400&q=80' },
  { name: 'Sanitary Pads', image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=400&q=80' },
  { name: 'Menstrual Cups', image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80' },
  { name: 'Tampons', image: 'https://images.unsplash.com/photo-1563132337-f159f484226c?auto=format&fit=crop&w=400&q=80' },
  { name: 'Panty Liners', image: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=400&q=80' },
  { name: 'Face Wash', image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80' },
  { name: 'Serums', image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=400&q=80' },
  { name: 'Moisturizers', image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=400&q=80' },
  { name: 'Sunscreen', image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=400&q=80' },
];

import { testimonials } from '../config/testimonials';

const HomeScreen = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products');
        setProducts(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      toast.success('Thank you for subscribing to our wellness newsletter!');
      setEmail('');
    }
  };

  // Sections data
  const bestSellers = products.slice(0, 3);
  const newArrivals = products.slice(3, 6);
  const featuredProducts = products.slice(6, 10);

  return (
    <div className="home-screen">
      {/* 1. Hero Banner */}
      <section className="hero-banner">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="hero-tagline">wellness & hygiene redefined</span>
          <h1 className="hero-title">Care Designed for Every Woman</h1>
          <p className="hero-description">
            Premium hygiene, skincare and wellness products made for modern women.
          </p>
          <Link to="/shop" className="hero-cta">
            Shop The Collection <FiArrowRight />
          </Link>
        </motion.div>
        <div className="hero-circle-accent"></div>
      </section>

      {/* 2. Shop By Category */}
      <section className="home-section categories-section">
        <div className="section-header">
          <h2>Shop By Category</h2>
          <p>Curated solutions for your daily hygiene and beauty routine.</p>
        </div>
        <div className="categories-grid">
          {categories.map((cat) => (
            <Link to={`/shop?category=${cat.name}`} key={cat.name} className="category-card">
              <div className="cat-img-wrapper">
                <img src={cat.image} alt={cat.name} />
              </div>
              <h3>{cat.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Best Sellers */}
      <section className="home-section light-bg">
        <div className="section-header">
          <h2>Best Sellers</h2>
          <p>The self-care items our community loves most.</p>
        </div>
        {loading ? (
          <div className="loader-container"><div className="loader"></div></div>
        ) : (
          <div className="products-grid">
            {bestSellers.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        )}
      </section>

      {/* 4. New Arrivals */}
      <section className="home-section">
        <div className="section-header">
          <h2>New Arrivals</h2>
          <p>Discover our latest formulations and organic innovations.</p>
        </div>
        {loading ? (
          <div className="loader-container"><div className="loader"></div></div>
        ) : (
          <div className="products-grid">
            {newArrivals.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Featured Products */}
      <section className="home-section light-bg">
        <div className="section-header">
          <h2>Featured Products</h2>
          <p>Gynecologist and dermatologist approved wellness collections.</p>
        </div>
        {loading ? (
          <div className="loader-container"><div className="loader"></div></div>
        ) : (
          <div className="products-grid">
            {featuredProducts.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        )}
      </section>

      {/* 6. Customer Reviews */}
      <section className="home-section reviews-section">
        <div className="section-header">
          <h2>Loved by Women</h2>
          <p>Real reviews from verified buyers and health practitioners.</p>
        </div>
        <div className="reviews-grid">
          {testimonials.map((rev, idx) => (
            <div key={idx} className="review-card">
              <div className="review-rating">
                {[...Array(rev.rating)].map((_, i) => <span key={i}>★</span>)}
              </div>
              <p className="review-text">"{rev.text}"</p>
              <h4 className="review-author">{rev.name}</h4>
              <p className="review-role">{rev.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Women's Wellness Section */}
      <section className="home-section wellness-section">
        <div className="wellness-content-box">
          <div className="wellness-header">
            <h2>Your Body, Your Health</h2>
            <p>Our commitment to clean, non-toxic, and transparent care.</p>
          </div>
          <div className="wellness-pillars">
            <div className="pillar-card">
              <FiShield className="pillar-icon" />
              <h3>pH-Balanced Care</h3>
              <p>Formulas made to respect and protect your body's natural vaginal microbiome.</p>
            </div>
            <div className="pillar-card">
              <FiHeart className="pillar-icon" />
              <h3>100% Organic Cotton</h3>
              <p>Chlorine-free, plastic-free pads and tampons reducing irritation risk.</p>
            </div>
            <div className="pillar-card">
              <FiGlobe className="pillar-icon" />
              <h3>Clean Skincare</h3>
              <p>Dermatologist tested face washes and serums free from parabens and sulfates.</p>
            </div>
            <div className="pillar-card">
              <FiSmile className="pillar-icon" />
              <h3>Sustainability</h3>
              <p>Eco-friendly menstrual products lowering carbon footprints and plastics.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Newsletter Subscription */}
      <section className="newsletter-section">
        <div className="newsletter-card">
          <FiMail className="mail-icon" />
          <h2>Join the Sisterhood</h2>
          <p>Subscribe for wellness tips, period tracking resources, and 15% off your first purchase.</p>
          <form onSubmit={handleSubscribe} className="newsletter-form">
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default HomeScreen;