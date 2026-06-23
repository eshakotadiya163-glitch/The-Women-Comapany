import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { useLuxuryStore } from '../context/LuxuryStoreContext';
import { FiArrowLeft, FiShoppingCart, FiHeart, FiGift, FiStar } from 'react-icons/fi';
import { toast } from 'react-toastify';
import ProductCard from '../components/ProductCard';
import './ProductScreen.css';

// Fallback details if fields are empty
const getExtraProductDetails = (category) => {
  const details = {
    'Intimate Wash': {
      benefits: ['Maintains optimal vaginal pH (3.5 - 4.5)', 'Soothes itching and prevents odor', 'Gynecologist tested and approved', 'Free from harsh soaps and parabens'],
      ingredients: ['Water (Aqua)', 'Chamomilla Recutita (Chamomile) Extract', 'Lactic Acid', 'Coco-Glucoside', 'Glycerin', 'Aloe Barbadensis Leaf Juice']
    },
    'Sanitary Pads': {
      benefits: ['100% Certified Organic Cotton top sheet', 'Ultra-thin with wings for leak-proof comfort', 'Breathable sheets preventing moisture and rash', 'Fully biodegradable and plastic-free packaging'],
      ingredients: ['100% Organic Cotton Top Sheet', 'Sustainably sourced wood pulp absorbent core', 'Biodegradable PLA backing sheet', 'Non-toxic adhesive']
    },
    'Menstrual Cups': {
      benefits: ['12-hour leak-free protection', 'Reusable for up to 10 years, eco-friendly', 'Made from medical-grade silicone', 'Hypoallergenic and toxin-free'],
      ingredients: ['100% Medical-Grade Dow Corning Silicone']
    },
    'Serums': {
      benefits: ['Fades hyperpigmentation and dark spots', 'Stimulates collagen production for firm skin', 'Deeply hydrates and locks in skin moisture', 'Restores natural radiance and complexion glow'],
      ingredients: ['Water', 'Sodium Ascorbyl Phosphate (Vitamin C)', 'Hyaluronic Acid', 'Niacinamide (Vitamin B3)', 'Tocopherol (Vitamin E)', 'Phenoxyethanol']
    },
    'Moisturizers': {
      benefits: ['48-hour continuous hydration lock', 'Repairs and strengthens the skin protective barrier', 'Non-comedogenic (won’t clog pores)', 'Soothes redness and calms sensitive skin'],
      ingredients: ['Water', 'Glycerin', 'Caprylic/Capric Triglyceride', 'Ceramide NP', 'Ceramide AP', 'Ceramide EOP', 'Sodium Hyaluronate', 'Dimethicone']
    },
    'Sunscreen': {
      benefits: ['Broad spectrum SPF 50+ UVA/UVB shield', 'Lightweight, ultra-sheer fluid with no white cast', 'Water and sweat resistant (80 minutes)', 'Infused with antioxidants to prevent photoaging'],
      ingredients: ['Zinc Oxide (20%)', 'Water', 'Coco-Caprylate', 'Caprylic/Capric Triglyceride', 'Bisabolol', 'Green Tea Leaf Extract', 'Tocopheryl Acetate']
    },
    'Body Wash': {
      benefits: ['Gently cleanses skin without drying', 'Calming botanical scents promote aromatherapy', 'Nourishing oil blend restores skin hydration', 'Rich, creamy lather for luxurious showers'],
      ingredients: ['Water', 'Sodium Lauroyl Methyl Isethionate', 'Cocamidopropyl Betaine', 'Lavandula Angustifolia (Lavender) Oil', 'Shea Butter', 'Panthenol (Provitamin B5)']
    },
    'Face Wash': {
      benefits: ['Cleanses deep inside pores without stripping skin', 'Antioxidants protect against pollution damage', 'pH-balanced and soothing for daily use', 'Clears blemishes and calms active acne'],
      ingredients: ['Water', 'Camellia Sinensis (Green Tea) Leaf Extract', 'Aloe Barbadensis Leaf Extract', 'Coco-Betaine', 'Salicylic Acid (0.5%)', 'Tea Tree Essential Oil']
    },
    'Tampons': {
      benefits: ['100% organic cotton core and string', 'Expands widthwise for perfect anatomical fit', 'Cardboard applicator with rounded tip for smooth insertion', 'Free from chemical bleaches, dyes and chlorine'],
      ingredients: ['100% Certified Organic Cotton Fiber', 'Organic Cotton String', 'Biodegradable Cardboard Applicator']
    },
    'Panty Liners': {
      benefits: ['Ultra-thin and flexible for barely-there feel', 'Cotton top layer for all-day dry comfort', 'Ideal for daily discharge, ovulation, or light spotting', 'Individually wrapped in eco-friendly paper packaging'],
      ingredients: ['Organic Cotton Top Layer', 'Breathable backing film', 'Non-toxic adhesive']
    }
  };

  return details[category] || {
    benefits: ['Formulated with premium non-toxic ingredients', 'Gynecologist and dermatologist tested', 'Made for all skin types, including sensitive skin', 'Cruelty-free and eco-conscious production'],
    ingredients: ['Water', 'Glycerin', 'Organic Herbal Extracts', 'Natural Essential Oils']
  };
};

const ProductScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('description');

  // Multi-image state
  const [activeImage, setActiveImage] = useState('');

  // Hover zoom state
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [isZoomed, setIsZoomed] = useState(false);

  // Variant states
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedFragrance, setSelectedFragrance] = useState('');
  const [selectedPackSize, setSelectedPackSize] = useState('');

  // Related and Bundle Products
  const [allProducts, setAllProducts] = useState([]);

  // Contexts
  const { userInfo } = useContext(AuthContext);
  const { addToCart, toggleWishlist, isInWishlist } = useLuxuryStore();

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    const fetchProductAndAll = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
        setActiveImage(data.image);
        setSelectedSize(data.sizes?.[0] || 'Standard');
        setSelectedFragrance(data.fragrances?.[0] || 'Default');
        setSelectedPackSize(data.packSizes?.[0] || 'Default');

        // Fetch all products for related / bundle
        const allRes = await api.get('/products');
        setAllProducts(allRes.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
        setLoading(false);
      }
    };

    fetchProductAndAll();
  }, [id]);

  const handleAddToCart = () => {
    // We can concatenate selected options into description or sizes/colors
    const displaySize = selectedSize !== 'Standard' ? selectedSize : '';
    const displayFragrance = selectedFragrance !== 'Default' ? selectedFragrance : '';
    const displayPack = selectedPackSize !== 'Default' ? selectedPackSize : '';

    const labelOptions = [displaySize, displayFragrance, displayPack].filter(Boolean).join(' / ') || 'Standard';

    addToCart(product, selectedSize, selectedFragrance, qty);
    toast.success(`${product.name} (${labelOptions}) added to cart!`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!userInfo) {
      toast.warning('Please log in to leave a review');
      navigate(`/login?redirect=product/${id}`);
      return;
    }

    if (!comment) return;

    try {
      await api.post(`/products/${id}/reviews`, { rating, comment });
      toast.success('Thank you for your review!');
      setComment('');
      
      // Reload product info
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
  };

  // Image zoom handler
  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - left - window.scrollX) / width) * 100;
    const y = ((e.pageY - top - window.scrollY) / height) * 100;
    setZoomPos({ x, y });
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-screen-container">
        <Link to="/shop" className="back-btn">
          <FiArrowLeft /> Back to Shop
        </Link>
        <div className="error-message">{error || 'Product not found'}</div>
      </div>
    );
  }

  const isWish = isInWishlist(product._id);
  const extraDetails = getExtraProductDetails(product.category);

  // Resolve active image full url
  const resolvedActiveImg = activeImage.startsWith('http')
    ? activeImage
    : `http://localhost:5000${activeImage}`;

  // Filter related products (exclude current)
  const relatedProducts = allProducts
    .filter((p) => p.category === product.category && p._id !== product._id)
    .slice(0, 4);

  // Bundle Complementary Product (different ID, same category if possible, or any other)
  const bundleProduct = allProducts.find((p) => p.category === product.category && p._id !== product._id) || 
                        allProducts.find((p) => p._id !== product._id);

  const bundleOriginalTotal = product.price + (bundleProduct ? bundleProduct.price : 0);
  const bundleDiscountedTotal = Math.round(bundleOriginalTotal * 0.9); // 10% off bundle package

  const handleAddBundleToCart = () => {
    addToCart(product, selectedSize, selectedFragrance, 1);
    if (bundleProduct) {
      addToCart(bundleProduct, bundleProduct.sizes?.[0] || 'Standard', bundleProduct.fragrances?.[0] || 'Default', 1);
    }
    toast.success('Frequently Bought Together bundle added with 10% discount!');
  };

  return (
    <div className="product-screen-container">
      <Link to="/shop" className="back-btn">
        <FiArrowLeft /> Back to Shop
      </Link>

      <div className="product-detail-grid">
        {/* Gallery Section */}
        <div className="product-image-section">
          <div 
            className={`zoom-container ${isZoomed ? 'zoomed' : ''}`}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            style={{ 
              '--zoom-x': `${zoomPos.x}%`, 
              '--zoom-y': `${zoomPos.y}%` 
            }}
          >
            <img src={resolvedActiveImg} alt={product.name} className="product-detail-img" />
          </div>

          {/* Thumbnails row */}
          {product.images && product.images.length > 0 && (
            <div className="product-thumbnails-gallery">
              {product.images.map((imgUrl, index) => {
                const thumbUrl = imgUrl.startsWith('http') ? imgUrl : `http://localhost:5000${imgUrl}`;
                return (
                  <div 
                    key={index} 
                    className={`thumb-wrapper ${activeImage === imgUrl ? 'active' : ''}`}
                    onClick={() => setActiveImage(imgUrl)}
                  >
                    <img src={thumbUrl} alt={`${product.name} thumb ${index}`} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Info Section */}
        <div className="product-info-section">
          <span className="info-brand">{product.brand}</span>
          <h1 className="info-name">{product.name}</h1>

          {/* Stars */}
          <div className="info-ratings-row">
            <span className="stars-fill">
              {[...Array(5)].map((_, i) => (
                <FiStar key={i} className={i < Math.round(product.rating) ? 'star-active' : 'star-inactive'} />
              ))}
            </span>
            <span className="reviews-count">({product.numReviews} Verified Reviews)</span>
          </div>

          {/* Pricing */}
          <div className="info-price-row">
            {product.originalPrice > product.price ? (
              <>
                <span className="info-sale-price">₹{product.price.toLocaleString('en-IN')}</span>
                <span className="info-original-price">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                <span className="info-discount-badge">{product.discountPercentage}% OFF</span>
              </>
            ) : (
              <span className="info-sale-price">₹{product.price.toLocaleString('en-IN')}</span>
            )}
          </div>
          
          <div className="divider"></div>

          <div className="info-stock-status">
            Availability:{' '}
            <span className={product.countInStock > 0 ? 'in-stock' : 'out-of-stock'}>
              {product.countInStock > 0 ? `${product.countInStock} items in stock` : 'Out Of Stock'}
            </span>
          </div>

          {/* Dynamic Variant Selectors */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="variant-select-group">
              <label>Select Size:</label>
              <div className="variant-options-row">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    className={`variant-option-btn ${selectedSize === sz ? 'active' : ''}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.fragrances && product.fragrances.length > 0 && (
            <div className="variant-select-group">
              <label>Select Fragrance:</label>
              <div className="variant-options-row">
                {product.fragrances.map((fr) => (
                  <button
                    key={fr}
                    className={`variant-option-btn ${selectedFragrance === fr ? 'active' : ''}`}
                    onClick={() => setSelectedFragrance(fr)}
                  >
                    {fr}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.packSizes && product.packSizes.length > 0 && (
            <div className="variant-select-group">
              <label>Select Pack Size:</label>
              <div className="variant-options-row">
                {product.packSizes.map((pk) => (
                  <button
                    key={pk}
                    className={`variant-option-btn ${selectedPackSize === pk ? 'active' : ''}`}
                    onClick={() => setSelectedPackSize(pk)}
                  >
                    {pk}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="action-row">
            {product.countInStock > 0 && (
              <div className="quantity-section">
                <label htmlFor="qty-select">Quantity:</label>
                <select
                  id="qty-select"
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="qty-selector"
                >
                  {[...Array(Math.min(10, product.countInStock)).keys()].map((x) => (
                    <option key={x + 1} value={x + 1}>
                      {x + 1}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={() => { toggleWishlist(product); toast.success(isWish ? 'Removed from wishlist' : 'Added to wishlist!'); }}
              className={`wishlist-btn-toggle ${isWish ? 'active' : ''}`}
              aria-label="Toggle wishlist"
            >
              <FiHeart /> {isWish ? 'In Wishlist' : 'Add to Wishlist'}
            </button>
          </div>

          <div className="product-action-buttons">
            <button
              onClick={handleAddToCart}
              className="add-to-cart-action-btn"
              disabled={product.countInStock === 0}
            >
              <FiShoppingCart /> Add To Cart
            </button>
            <button
              onClick={() => { handleAddToCart(); navigate('/checkout'); }}
              className="buy-now-action-btn"
              disabled={product.countInStock === 0}
            >
              Buy Now
            </button>
          </div>

          {/* Delivery Information */}
          <div className="delivery-info-section">
            <h4>Delivery Information</h4>
            <ul className="delivery-info-list">
              <li>📦 Free shipping on orders above ₹500</li>
              <li>🚚 Estimated delivery: 3-5 business days</li>
              <li>🔄 Easy 7-day return & exchange policy</li>
              <li>✅ 100% genuine products guaranteed</li>
            </ul>
          </div>

          {/* Usage Instructions */}
          <div className="usage-instructions-section">
            <h4>How To Use</h4>
            <p className="usage-text">
              {product.category === 'Intimate Wash' && 'Apply a small amount to intimate area during shower. Gently lather and rinse thoroughly with water. Use daily for optimal freshness and pH balance.'}
              {product.category === 'Sanitary Pads' && 'Remove wrapper, peel off adhesive backing, and place on underwear. Change every 4-6 hours for hygiene. Dispose responsibly in designated waste bin.'}
              {product.category === 'Menstrual Cups' && 'Sterilize before first use. Fold and insert gently. Rotate to ensure seal. Empty every 8-12 hours. Wash with mild soap between uses.'}
              {product.category === 'Serums' && 'Cleanse face and pat dry. Apply 3-4 drops to fingertips. Gently massage onto face and neck in upward motions. Follow with moisturizer. Use morning and night.'}
              {product.category === 'Moisturizers' && 'After cleansing and toning, take a pea-sized amount. Apply evenly across face and neck. Gently massage in upward circular motions until fully absorbed.'}
              {product.category === 'Sunscreen' && 'Apply generously 15 minutes before sun exposure. Reapply every 2 hours or after swimming/sweating. Use as the last step of your morning skincare routine.'}
              {product.category === 'Body Wash' && 'Wet skin, squeeze desired amount onto loofah or hands. Lather across body with gentle circular motions. Rinse thoroughly with warm water.'}
              {product.category === 'Face Wash' && 'Wet face with lukewarm water. Squeeze a coin-sized amount and massage gently onto face. Rinse thoroughly and pat dry. Use twice daily.'}
              {!['Intimate Wash','Sanitary Pads','Menstrual Cups','Serums','Moisturizers','Sunscreen','Body Wash','Face Wash'].includes(product.category) && 'Please refer to the product packaging for detailed usage instructions. Follow as directed for best results.'}
            </p>
          </div>
        </div>
      </div>

      {/* Frequently Bought Together Section */}
      {bundleProduct && (
        <div className="frequently-bought-together">
          <h3>Frequently Bought Together</h3>
          <div className="bundle-container">
            <div className="bundle-item">
              <img src={resolvedActiveImg} alt={product.name} className="bundle-thumb" />
              <div>
                <h4>{product.name}</h4>
                <span>₹{product.price.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="bundle-plus">+</div>
            <div className="bundle-item">
              <img 
                src={bundleProduct.image.startsWith('http') ? bundleProduct.image : `http://localhost:5000${bundleProduct.image}`} 
                alt={bundleProduct.name} 
                className="bundle-thumb" 
              />
              <div>
                <h4>{bundleProduct.name}</h4>
                <span>₹{bundleProduct.price.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="bundle-equals">=</div>
            <div className="bundle-checkout-card">
              <div className="bundle-pricing">
                <span className="bundle-total-label">Total Bundle Price:</span>
                <span className="bundle-total-discount">₹{bundleDiscountedTotal.toLocaleString('en-IN')}</span>
                <span className="bundle-total-original">₹{bundleOriginalTotal.toLocaleString('en-IN')}</span>
              </div>
              <p className="bundle-save-tag"><FiGift /> Save 10% on this bundle package!</p>
              <button onClick={handleAddBundleToCart} className="add-bundle-btn">
                Add Both To Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs section for details, benefits, reviews */}
      <div className="product-tabs-section">
        <div className="tabs-bar">
          <button className={`tab-title-btn ${activeTab === 'description' ? 'active' : ''}`} onClick={() => setActiveTab('description')}>
            Description
          </button>
          <button className={`tab-title-btn ${activeTab === 'benefits' ? 'active' : ''}`} onClick={() => setActiveTab('benefits')}>
            Benefits & Ingredients
          </button>
          {product.specifications && product.specifications.length > 0 && (
            <button className={`tab-title-btn ${activeTab === 'specifications' ? 'active' : ''}`} onClick={() => setActiveTab('specifications')}>
              Specifications
            </button>
          )}
          <button className={`tab-title-btn ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>
            Reviews ({product.reviews?.length || 0})
          </button>
        </div>

        <div className="tabs-content">
          {activeTab === 'description' && (
            <div className="tab-pane-content">
              <p className="description-text">{product.description}</p>
            </div>
          )}

          {activeTab === 'benefits' && (
            <div className="tab-pane-content benefits-grid">
              <div>
                <h3>Key Benefits</h3>
                <ul className="details-benefits-list">
                  {(product.benefits && product.benefits.length > 0 ? product.benefits : extraDetails.benefits).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Ingredients</h3>
                <div className="ingredients-pills">
                  {(product.ingredients && product.ingredients.length > 0 ? product.ingredients : extraDetails.ingredients).map((ing, i) => (
                    <span key={i} className="ingredient-pill">{ing}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'specifications' && product.specifications && product.specifications.length > 0 && (
            <div className="tab-pane-content specifications-tab">
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
                <tbody>
                  {product.specifications.map((spec, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '12px 10px', fontWeight: '600', color: '#333', width: '30%' }}>{spec.name}</td>
                      <td style={{ padding: '12px 10px', color: '#555' }}>{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="tab-pane-content reviews-tab-pane">
              {/* Write review form */}
              <form onSubmit={handleReviewSubmit} className="write-review-form">
                <h3>Write a Customer Review</h3>
                <div className="form-group-rating">
                  <label htmlFor="rating-select">Rating: </label>
                  <select id="rating-select" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                    <option value="5">5 ★ (Excellent)</option>
                    <option value="4">4 ★ (Very Good)</option>
                    <option value="3">3 ★ (Good)</option>
                    <option value="2">2 ★ (Fair)</option>
                    <option value="1">1 ★ (Poor)</option>
                  </select>
                </div>
                <div className="form-group-comment">
                  <label htmlFor="comment-textarea">Your Review</label>
                  <textarea
                    id="comment-textarea"
                    rows="4"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with this product..."
                    required
                  ></textarea>
                </div>
                <button type="submit" className="submit-review-btn">Submit Review</button>
              </form>

              {/* Reviews listing */}
              <div className="reviews-timeline-list">
                {product.reviews && product.reviews.length > 0 ? (
                  product.reviews.map((rev) => (
                    <div key={rev._id} className="review-timeline-item">
                      <div className="review-meta">
                        <span className="author">{rev.name}</span>
                        <span className="rating">
                          {[...Array(5)].map((_, i) => (
                            <FiStar key={i} className={i < rev.rating ? 'star-active-small' : 'star-inactive-small'} />
                          ))}
                        </span>
                        <span className="date">{new Date(rev.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="comment">"{rev.comment}"</p>
                    </div>
                  ))
                ) : (
                  <p className="no-reviews-msg">No reviews yet. Be the first to write one!</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products Grid */}
      {relatedProducts.length > 0 && (
        <div className="related-products-section">
          <h2 className="related-title">Related Products</h2>
          <div className="related-grid">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductScreen;