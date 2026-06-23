import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLuxuryStore } from '../context/LuxuryStoreContext';
import { FiX, FiMinus, FiPlus, FiTrash2, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import './CartDrawer.css';

const CartDrawer = () => {
  const {
    cart,
    cartTotal,
    cartCount,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart
  } = useLuxuryStore();

  const navigate = useNavigate();

  const handleCheckout = () => {
    closeDrawer();
    navigate('/checkout');
  };

  const handleViewCart = () => {
    closeDrawer();
    navigate('/cart');
  };

  return (
    <div className={`cart-drawer-overlay ${isDrawerOpen ? 'open' : ''}`} onClick={closeDrawer}>
      <div className="cart-drawer-content" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer-header">
          <div className="cart-drawer-title">
            <FiShoppingBag className="bag-icon" />
            <span>Your Cart ({cartCount})</span>
          </div>
          <button className="cart-drawer-close-btn" onClick={closeDrawer} aria-label="Close cart">
            <FiX />
          </button>
        </div>

        <div className="cart-drawer-items">
          {cart.length === 0 ? (
            <div className="empty-cart-message">
              <p>Your shopping bag is empty.</p>
              <button className="continue-shopping-btn" onClick={closeDrawer}>
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={`${item.id}-${item.selectedSize}-${item.selectedColor}`} className="cart-drawer-item">
                <div className="cart-drawer-item-image">
                  <img src={item.image} alt={item.name} />
                </div>
                <div className="cart-drawer-item-details">
                  <h4 className="item-name">{item.name}</h4>
                  <div className="item-meta">
                    {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                    {item.selectedColor && <span>Color: {item.selectedColor}</span>}
                  </div>
                  <div className="item-price">₹{item.price.toLocaleString('en-IN')}</div>
                  <div className="cart-drawer-item-actions">
                    <div className="quantity-controls">
                      <button
                        onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                        className="qty-btn"
                        aria-label="Decrease quantity"
                      >
                        <FiMinus />
                      </button>
                      <span className="qty-val">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                        className="qty-btn"
                        aria-label="Increase quantity"
                      >
                        <FiPlus />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id, item.selectedSize, item.selectedColor)}
                      className="drawer-delete-btn"
                      title="Remove item"
                      aria-label="Remove item"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="subtotal-row">
              <span>Subtotal:</span>
              <span className="subtotal-amount">₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
            <p className="shipping-notice">Shipping and taxes calculated at checkout.</p>
            <div className="cart-drawer-buttons">
              <button className="btn-drawer btn-view-cart" onClick={handleViewCart}>
                View Cart
              </button>
              <button className="btn-drawer btn-checkout" onClick={handleCheckout}>
                Checkout <FiArrowRight />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
