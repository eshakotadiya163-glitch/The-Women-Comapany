import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useLuxuryStore } from '../context/LuxuryStoreContext';
import { FiTrash2, FiShoppingBag, FiArrowLeft } from 'react-icons/fi';
import { toast } from 'react-toastify';
import './CartScreen.css';

const CartScreen = () => {
  const { userInfo } = useContext(AuthContext);
  const { cart, updateQuantity, removeFromCart, cartCount, cartTotal } = useLuxuryStore();
  const navigate = useNavigate();

  const handleQtyChange = (item, qty) => {
    updateQuantity(item.id, item.selectedSize, item.selectedColor, qty);
  };

  const handleRemove = (item) => {
    removeFromCart(item.id, item.selectedSize, item.selectedColor);
    toast.info('Item removed from cart');
  };

  const handleCheckout = () => {
    if (!userInfo) {
      toast.warning('Please log in to proceed to checkout');
      navigate('/login?redirect=checkout');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div className="cart-screen-container">
      <Link to="/shop" className="back-btn">
        <FiArrowLeft /> Continue Shopping
      </Link>

      <h1 className="cart-title">Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="empty-cart-message">
          <FiShoppingBag className="empty-cart-icon" />
          <p>Your cart is currently empty</p>
          <Link to="/shop" className="shop-now-btn">
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="cart-grid">
          {/* Items List */}
          <div className="cart-items-list">
            {cart.map((item) => {
              const imageSrc = item.image.startsWith('http')
                ? item.image
                : `http://localhost:5000${item.image}`;
              return (
                <div key={`${item.id}-${item.selectedSize}-${item.selectedColor}`} className="cart-item-card">
                  <img src={imageSrc} alt={item.name} className="cart-item-img" />
                  
                  <div className="cart-item-details">
                    <Link to={`/product/${item.id}`} className="cart-item-name">
                      {item.name}
                    </Link>
                    <span className="cart-item-meta">
                      Size: {item.selectedSize} | Color: {item.selectedColor}
                    </span>
                  </div>

                  <div className="cart-item-price">₹{item.price.toLocaleString('en-IN')}</div>

                  <div className="cart-item-qty">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleQtyChange(item, Number(e.target.value))}
                      className="qty-input-box"
                    />
                  </div>

                  <button
                    onClick={() => handleRemove(item)}
                    className="delete-item-btn"
                    title="Remove"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Cart Summary */}
          <div className="cart-summary-section">
            <div className="summary-card">
              <h2>Order Summary</h2>
              <div className="summary-row">
                <span>Subtotal ({cartCount} items):</span>
                <span className="summary-price">₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span className="summary-price free">FREE</span>
              </div>
              <div className="divider"></div>
              <div className="summary-row total">
                <span>Total:</span>
                <span className="summary-price total">₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>

              <button onClick={handleCheckout} className="checkout-btn">
                Proceed To Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartScreen;