import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import AdminProductsManager from '../components/AdminProductsManager';
import './AdminDashboardScreen.css';

const AdminDashboardScreen = () => {
  const { userInfo, logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('orders');

  return (
    <div className="dashboard-container">
      
      {/* शीर्ष स्वागत ब्लॉक */}
      <div className="dashboard-header-block">
        <div className="user-profile-info">
          <div className="avatar-circle">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{ width: '32px', height: '32px' }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          </div>
          <div className="user-welcome-text">
            <h1>Hello, {userInfo ? userInfo.name : 'jash'}</h1>
            <p>Welcome to your personal wellness dashboard</p>
          </div>
        </div>
        <button onClick={logout} className="dash-logout-nav-btn">Sign Out</button>
      </div>

      {/* मुख्य ग्रिड */}
      <div className="dashboard-grid">
        
        {/* बायाँ साइडबार */}
        <aside className="dashboard-sidebar">
          <ul className="sidebar-menu">
            <li 
              className={`menu-item ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              Order History
            </li>
            {userInfo && userInfo.isAdmin && (
              <li 
                className={`menu-item ${activeTab === 'products' ? 'active' : ''}`}
                onClick={() => setActiveTab('products')}
              >
                Products
              </li>
            )}
            <li 
              className={`menu-item ${activeTab === 'wishlist' ? 'active' : ''}`}
              onClick={() => setActiveTab('wishlist')}
            >
              Wishlist
            </li>
            <li 
              className={`menu-item ${activeTab === 'details' ? 'active' : ''}`}
              onClick={() => setActiveTab('details')}
            >
              Account Details
            </li>
          </ul>
        </aside>

        {/* दायाँ मुख्य भाग */}
        <main className="dashboard-content-card">
          {activeTab === 'orders' && (
            <div>
              <h2 className="luxury-heading">Your Orders</h2>
              <div className="order-underline"></div>
              
              {/* नया फ्लेक्स रैपर कंटेनर */}
              <div className="dashboard-orders-wrapper">
                <p className="no-orders-text">You haven't placed any orders yet.</p>
                <Link to="/shop" className="start-shopping-btn">
                  Start Shopping
                </Link>
              </div>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              <h2 className="luxury-heading">Your Wishlist</h2>
              <div className="order-underline"></div>
              <p className="no-orders-text">Your wishlist is currently empty.</p>
            </div>
          )}

          {activeTab === 'details' && (
            <div>
              <h2 className="luxury-heading">Account Details</h2>
              <div className="order-underline"></div>
              <p className="no-orders-text"><strong>Name:</strong> {userInfo ? userInfo.name : 'jash'}</p>
              <p className="no-orders-text"><strong>Email:</strong> {userInfo ? userInfo.email : 'jash@gmail.com'}</p>
            </div>
          )}

          {activeTab === 'products' && userInfo && userInfo.isAdmin && (
            <AdminProductsManager />
          )}
        </main>

      </div>
    </div>
  );
};

export default AdminDashboardScreen;