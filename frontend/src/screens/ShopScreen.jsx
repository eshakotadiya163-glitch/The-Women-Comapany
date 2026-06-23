import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import { FiSearch, FiSliders, FiX } from 'react-icons/fi';
import './ShopScreen.css';

const categoriesList = [
  'All',
  'Body Care',
  'Skincare',
  'Hair Care',
  'Feminine Hygiene',
  'Sanitary Pads',
  'Makeup',
  'Fragrance',
  'Wellness',
  'Beauty Accessories'
];

// Static hardcoded lists are replaced with dynamic database lists below to be future-proof

const ShopScreen = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Dynamically generate Brand List from database products
  const brandsList = ['All', ...new Set(products.map((p) => p.brand).filter(Boolean))].sort((a, b) => {
    if (a === 'All') return -1;
    if (b === 'All') return 1;
    return a.localeCompare(b);
  });

  // Hardcoded lists from requirements to prevent needing to download all products
  const skinTypesList = [
    'All', 'Dry Skin', 'Oily Skin', 'Normal Skin', 'Combination Skin', 
    'Sensitive Skin', 'Acne Prone Skin', 'Mature Skin'
  ];

  const hairTypesList = [
    'All', 'Dry Hair', 'Oily Hair', 'Normal Hair', 'Curly Hair', 
    'Frizzy Hair', 'Damaged Hair', 'Hair Fall', 'Dandruff'
  ];

  const location = useLocation();

  // Helper to read category from URL params
  const getCategoryFromQuery = () => {
    const queryCat = new URLSearchParams(location.search).get('category');
    return queryCat && categoriesList.includes(queryCat) ? queryCat : 'All';
  };

  // Filtering & Sorting State
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(getCategoryFromQuery());
  const [maxPrice, setMaxPrice] = useState(2000);
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedSkinType, setSelectedSkinType] = useState('All');
  const [selectedHairType, setSelectedHairType] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 24; // Increased to 24 to show more products at once

  // Update category if query parameter changes
  useEffect(() => {
    setCategory(getCategoryFromQuery());
    setCurrentPage(1);
  }, [location.search]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const query = new URLSearchParams();
        if (category && category !== 'All') query.append('category', category);
        if (selectedBrand && selectedBrand !== 'All') query.append('brand', selectedBrand);
        if (selectedHairType && selectedHairType !== 'All') query.append('hairType', selectedHairType);
        if (selectedSkinType && selectedSkinType !== 'All') query.append('skinType', selectedSkinType);
        if (search) query.append('search', search);

        console.log(`[Frontend Debug] Fetching from URL: /products?${query.toString()}`);
        const { data } = await api.get(`/products?${query.toString()}`);
        console.log(`[Frontend Debug] Received ${data.length} products successfully.`);
        setProducts(data);
        setLoading(false);
      } catch (err) {
        console.error('[Frontend Debug] API Error:', err);
        setError(err.response?.data?.message || err.message);
        setLoading(false);
      }
    };

    // Debounce search slightly
    const timeoutId = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [category, selectedBrand, selectedHairType, selectedSkinType, search]);

  // Backend handles search, category, brand, skinType, hairType. 
  // We only handle price filter and sorting on frontend now.
  const filteredProducts = products
    .filter((product) => product.price <= maxPrice)
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'discount') return b.discountPercentage - a.discountPercentage;
      // Popularity default sort
      return b.rating - a.rating;
    });

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setMaxPrice(2000);
    setSelectedBrand('All');
    setSelectedSkinType('All');
    setSelectedHairType('All');
    setSortBy('popular');
    setCurrentPage(1);
  };

  return (
    <div className="shop-screen-container">
      {/* 1. Offers / Sale Header Promo */}
      <div className="shop-promo-banner">
        <div className="promo-text-content">
          <span className="promo-badge">WEEKEND BEAUTY FESTIVAL</span>
          <h2>Beauty Sale: Up to 50% OFF</h2>
          <p>Treat yourself to premium skincare, organic hygiene pads, and luxury aromatherapy oils.</p>
        </div>
      </div>

      <div className="shop-layout">
        {/* Sidebar Filters */}
        <aside className={`shop-sidebar ${showMobileFilters ? 'active' : ''}`}>
          <div className="sidebar-header">
            <h3>Filters</h3>
            <button className="close-filters-btn" onClick={() => setShowMobileFilters(false)}>
              <FiX />
            </button>
          </div>

          {/* Search */}
          <div className="filter-group">
            <label>Search Products</label>
            <div className="search-input-wrapper">
              <FiSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search name, brand, notes..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>

          {/* Categories */}
          <div className="filter-group">
            <label>Category</label>
            <div className="category-links">
              {categoriesList.map((cat) => (
                <button
                  key={cat}
                  className={`category-link-btn ${category === cat ? 'active' : ''}`}
                  onClick={() => {
                    setCategory(cat);
                    setCurrentPage(1);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Brand */}
          <div className="filter-group">
            <label>Brand</label>
            <select
              value={selectedBrand}
              onChange={(e) => {
                setSelectedBrand(e.target.value);
                setCurrentPage(1);
              }}
              className="filter-select-dropdown"
            >
              {brandsList.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Skin Type compatibility */}
          <div className="filter-group">
            <label>Skin Compatibility</label>
            <select
              value={selectedSkinType}
              onChange={(e) => {
                setSelectedSkinType(e.target.value);
                setCurrentPage(1);
              }}
              className="filter-select-dropdown"
            >
              {skinTypesList.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Hair Type compatibility */}
          <div className="filter-group">
            <label>Hair Compatibility</label>
            <select
              value={selectedHairType}
              onChange={(e) => {
                setSelectedHairType(e.target.value);
                setCurrentPage(1);
              }}
              className="filter-select-dropdown"
            >
              {hairTypesList.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div className="filter-group">
            <div className="price-label-row">
              <label>Max Price</label>
              <span>₹{maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="100"
              max="2000"
              step="50"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="price-slider"
            />
          </div>

          <button onClick={resetFilters} className="reset-filters-btn">
            Reset All Filters
          </button>
        </aside>

        {/* Main Catalog */}
        <main className="shop-main-catalog">
          <div className="catalog-header">
            <p className="results-count">
              Showing {filteredProducts.length} products
            </p>

            <div className="catalog-controls">
              <button className="mobile-filter-toggle" onClick={() => setShowMobileFilters(true)}>
                <FiSliders /> Filters
              </button>

              <div className="sort-wrapper">
                <label htmlFor="sort-select">Sort By:</label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-select-dropdown"
                >
                  <option value="popular">Best Customer Ratings</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="discount">Biggest Discounts</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="loader-container">
              <div className="loader"></div>
            </div>
          ) : error ? (
            <div className="error-message">{error}</div>
          ) : currentProducts.length === 0 ? (
            <div className="empty-catalog">
              <h3>No products found for selected compatibility.</h3>
              <p>Try resetting filters or adjusting search parameters.</p>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {currentProducts.map((prod) => (
                  <ProductCard key={prod._id} product={prod} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination-wrapper">
                  {[...Array(totalPages)].map((_, num) => (
                    <button
                      key={num}
                      className={`page-num-btn ${currentPage === num + 1 ? 'active' : ''}`}
                      onClick={() => handlePageChange(num + 1)}
                    >
                      {num + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default ShopScreen;
