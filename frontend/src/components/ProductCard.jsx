import React from 'react';
import { Link } from 'react-router-dom';
import { useLuxuryStore } from '../context/LuxuryStoreContext';
import { FiShoppingCart, FiHeart, FiStar } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useLuxuryStore();
  const isWish = isInWishlist(product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product, 'Standard', 'Default', 1);
    toast.success(`${product.name} added to cart!`);
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    toggleWishlist(product);
    toast.success(isWish ? 'Removed from wishlist' : 'Added to wishlist!');
  };

  const imageSrc = product.image.startsWith('http')
    ? product.image
    : `http://localhost:5000${product.image}`;

  return (
    <motion.div
      className="product-card"
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3 }}
    >
      <Link to={`/product/${product._id}`} className="card-link">
        <div className="img-container">
          <img src={imageSrc} alt={product.name} className="product-img" />
          <span className="product-category">{product.category}</span>
          <button 
            className={`wishlist-card-btn ${isWish ? 'active' : ''}`}
            onClick={handleWishlistToggle}
            title="Wishlist"
          >
            <FiHeart />
          </button>
        </div>
        <div className="product-info">
          <span className="product-brand">{product.brand}</span>
          <h3 className="product-name">{product.name}</h3>
          <div className="card-rating-row" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: '#666', margin: '4px 0' }}>
            <span style={{ color: '#ffb400', display: 'flex', alignItems: 'center' }}><FiStar fill="#ffb400" /></span>
            <span>{product.rating ? product.rating.toFixed(1) : 'New'}</span>
            {product.numReviews > 0 && <span>({product.numReviews})</span>}
          </div>
          <div className="card-price-row">
            <span className="product-price">₹{product.price.toLocaleString('en-IN')}</span>
            {product.originalPrice > product.price && (
              <>
                <span className="product-original-price">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                <span className="product-discount-badge" style={{ color: '#d32f2f', fontSize: '0.8rem', fontWeight: 'bold', marginLeft: '6px' }}>
                  {product.discountPercentage}% OFF
                </span>
              </>
            )}
          </div>
          {product.countInStock === 0 && (
            <div style={{ color: '#d32f2f', fontSize: '0.8rem', fontWeight: 'bold', margin: '4px 0' }}>Out of Stock</div>
          )}
          <div className="card-footer">
            <span className="view-details-btn">
              View Details
            </span>
            <button className="add-cart-btn" onClick={handleAddToCart}>
              <FiShoppingCart />
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;