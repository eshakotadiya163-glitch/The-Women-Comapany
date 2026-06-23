import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './AuthScreens.css'; // Hum existing auth CSS use kar rahe hain consistent look ke liye

const ShippingScreen = () => {
  const { userInfo } = useContext(AuthContext);
  const navigate = useNavigate();

  // Agar user logged in nahi hai, toh use login par bhej do
  if (!userInfo) {
    navigate('/login?redirect=shipping');
  }

  // Pehle se agar koi address save hai localStorage mein toh check karein
  const savedAddress = JSON.parse(localStorage.getItem('shippingAddress')) || {};

  const [address, setAddress] = useState(savedAddress.address || '');
  const [city, setCity] = useState(savedAddress.city || '');
  const [postalCode, setPostalCode] = useState(savedAddress.postalCode || '');
  const [country, setCountry] = useState(savedAddress.country || '');

  const submitHandler = (e) => {
    e.preventDefault();
    
    // Address ko localStorage mein save karna
    localStorage.setItem(
      'shippingAddress',
      JSON.stringify({ address, city, postalCode, country })
    );
    
    // Agle step (Payment Screen) par bhejna
    navigate('/payment');
  };

  return (
    <div className="auth-screen-container">
      <div className="auth-card">
        <h2>Shipping Address</h2>
        <form onSubmit={submitHandler}>
          <div className="form-group">
            <label>Address</label>
            <input
              type="text"
              placeholder="Enter address"
              value={address}
              required
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>City</label>
            <input
              type="text"
              placeholder="Enter city"
              value={city}
              required
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Postal Code</label>
            <input
              type="text"
              placeholder="Enter postal code"
              value={postalCode}
              required
              onChange={(e) => setPostalCode(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Country</label>
            <input
              type="text"
              placeholder="Enter country"
              value={country}
              required
              onChange={(e) => setCountry(e.target.value)}
            />
          </div>

          <button type="submit" className="auth-btn">
            Continue to Payment
          </button>
        </form>
      </div>
    </div>
  );
};

export default ShippingScreen; 
