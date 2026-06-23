import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useLuxuryStore } from '../context/LuxuryStoreContext';
import api from '../utils/api';
import { FiUser, FiShoppingBag, FiHeart, FiMapPin, FiPhone, FiMail } from 'react-icons/fi';
import { toast } from 'react-toastify';
import './DashboardScreen.css';

const DashboardScreen = () => {
  const { userInfo, login, logout } = useContext(AuthContext);
  const { wishlist, toggleWishlist } = useLuxuryStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Address edit state stubs
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [phone, setPhone] = useState(userInfo?.phone || '');
  const [street, setStreet] = useState(userInfo?.address?.street || '');
  const [city, setCity] = useState(userInfo?.address?.city || '');
  const [zipCode, setZipCode] = useState(userInfo?.address?.zipCode || '');
  const [country, setCountry] = useState(userInfo?.address?.country || '');

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
      return;
    }
    fetchMyOrders();
  }, [userInfo, navigate]);

  const fetchMyOrders = async () => {
    try {
      setLoadingOrders(true);
      const { data } = await api.get('/orders/myorders');
      setOrders(data);
      setLoadingOrders(false);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load order history');
      setLoadingOrders(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      // PUT call to update profile — returns updated user + new JWT
      const { data } = await api.put('/users/profile', {
        phone,
        address: { street, city, zipCode, country }
      });
      // Persist updated user data to AuthContext and localStorage
      login(data);
      toast.success('Profile updated successfully!');
      setIsEditingProfile(false);
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
  };

  if (!userInfo) return null;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header-row">
        <div className="welcome-banner">
          <FiUser className="welcome-avatar" />
          <div>
            <h1>Hello, {userInfo.name}</h1>
            <p>Welcome to your personal wellness dashboard</p>
          </div>
        </div>
        <button onClick={() => { logout(); navigate('/login'); }} className="dash-logout-btn">
          Sign Out
        </button>
      </div>

      <div className="dashboard-layout">
        {/* Navigation Sidebar */}
        <aside className="dashboard-sidebar">
          <button
            className={`dash-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <FiShoppingBag /> Order History
          </button>
          <button
            className={`dash-tab-btn ${activeTab === 'wishlist' ? 'active' : ''}`}
            onClick={() => setActiveTab('wishlist')}
          >
            <FiHeart /> Wishlist
          </button>
          <button
            className={`dash-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <FiMapPin /> Account Details
          </button>
        </aside>

        {/* Main Content Pane */}
        <main className="dashboard-main-content">
          {activeTab === 'orders' && (
            <div className="dash-pane">
              <h2>Your Orders</h2>

              {loadingOrders ? (
                <div className="loader-container">
                  <div className="loader"></div>
                </div>
              ) : orders.length === 0 ? (
                <div className="empty-message">
                  <p>You haven't placed any orders yet.</p>
                  <Link to="/" className="shop-now-btn">Start Shopping</Link>
                </div>
              ) : (
                <div className="orders-timeline">
                  {orders.map((order) => (
                    <div key={order._id} className="order-history-card">
                      <div className="order-header">
                        <div>
                          <span className="label">Order ID:</span>
                          <span className="value monospace">{order._id}</span>
                        </div>
                        <div>
                          <span className="label">Placed On:</span>
                          <span className="value">{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div>
                          <span className="label">Total Price:</span>
                          <span className="value total-price">₹{order.totalPrice.toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      <div className="order-items-summary">
                        {order.orderItems.map((item, index) => (
                          <div key={index} className="order-item-row">
                            <img src={item.image} alt={item.name} className="order-item-thumb" />
                            <div className="order-item-info">
                              <p className="item-name">{item.name}</p>
                              <p className="item-price">
                                {item.qty} x ₹{item.price.toLocaleString('en-IN')}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Order summary calculations */}
                      <div className="order-summary-details">
                        {order.prepaidDiscount > 0 && (
                          <div className="summary-detail-row discount">
                            <span>Prepaid Discount (5%):</span>
                            <span>-₹{order.prepaidDiscount.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {order.codCharge > 0 && (
                          <div className="summary-detail-row cod">
                            <span>COD Handling Charge:</span>
                            <span>+₹{order.codCharge.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {order.shippingPrice > 0 && (
                          <div className="summary-detail-row">
                            <span>Shipping Fee:</span>
                            <span>₹{order.shippingPrice.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                      </div>

                      {/* Tracking Progress Bar */}
                      <div className="order-tracking-bar">
                        {['Confirmed', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered'].map((stage, idx) => {
                          const stages = ['Confirmed', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered'];
                          const currentStageIdx = stages.indexOf(order.orderStatus);
                          const isActive = idx <= currentStageIdx;
                          const isCurrent = idx === currentStageIdx;
                          return (
                            <div key={stage} className={`tracking-step ${isActive ? 'active' : ''} ${isCurrent ? 'current' : ''}`}>
                              <div className="step-circle">
                                <span className="step-number">{idx + 1}</span>
                              </div>
                              <span className="step-label">{stage}</span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="order-footer">
                        <div>
                          <span className={`status-badge ${order.orderStatus.toLowerCase().replace(/\s+/g, '-')}`}>
                            Status: {order.orderStatus}
                          </span>
                          <span className={`status-badge payment ${order.isPaid ? 'paid' : 'unpaid'}`}>
                            Payment: {order.isPaid ? 'Paid' : 'Pending'}
                          </span>
                        </div>
                        <button 
                          onClick={() => {
                            toast.info("Opening Invoice print dialog...");
                            window.print();
                          }} 
                          className="print-invoice-btn"
                        >
                          Print Invoice
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="dash-pane">
              <h2>My Wishlist</h2>
              
              {wishlist.length === 0 ? (
                <div className="empty-message">
                  <p>Your wishlist is currently empty.</p>
                  <Link to="/" className="shop-now-btn">Explore Skincare & Skincare</Link>
                </div>
              ) : (
                <div className="wishlist-grid">
                  {wishlist.map((item) => (
                    <div key={item.id || item._id} className="wishlist-card">
                      <img src={item.image} alt={item.name} className="wishlist-thumb" />
                      <div className="wishlist-info">
                        <h3>{item.name}</h3>
                        <p className="price">₹{item.price?.toLocaleString('en-IN')}</p>
                        <div className="wishlist-actions">
                          <Link to={`/product/${item.id || item._id}`} className="view-product-btn">
                            View Product
                          </Link>
                          <button onClick={() => toggleWishlist(item)} className="remove-wish-btn">
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="dash-pane">
              <h2>Account Details</h2>

              {isEditingProfile ? (
                <form onSubmit={handleProfileUpdate} className="profile-edit-form">
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Street Address</label>
                    <input
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>City</label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>ZIP Code</label>
                      <input
                        type="text"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Country</label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                    />
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="save-profile-btn">Save Address</button>
                    <button type="button" onClick={() => setIsEditingProfile(false)} className="cancel-profile-btn">Cancel</button>
                  </div>
                </form>
              ) : (
                <div className="profile-details-card">
                  <div className="detail-item">
                    <FiUser />
                    <div>
                      <span className="label">Name</span>
                      <span className="value">{userInfo.name}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FiMail />
                    <div>
                      <span className="label">Email Address</span>
                      <span className="value">{userInfo.email}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FiPhone />
                    <div>
                      <span className="label">Phone</span>
                      <span className="value">{phone || 'Not added yet'}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FiMapPin />
                    <div>
                      <span className="label">Default Shipping Address</span>
                      <span className="value">
                        {street ? `${street}, ${city}, ${zipCode}, ${country}` : 'No saved address'}
                      </span>
                    </div>
                  </div>
                  
                  <button onClick={() => setIsEditingProfile(true)} className="edit-profile-btn">
                    Edit Account Details
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default DashboardScreen;
