import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './PaymentScreen.css'; // Iska CSS hum abhi next step me banayenge

const PaymentScreen = () => {
  const { userInfo } = useContext(AuthContext);
  const navigate = useNavigate();

  // Agar user ka shipping address nahi hai, toh use pehle shipping par bhejo
  const shippingAddress = JSON.parse(localStorage.getItem('shippingAddress'));
  if (!shippingAddress || !shippingAddress.address) {
    navigate('/shipping');
  }

  const [paymentMethod, setPaymentMethod] = useState('PayPal');

  const submitHandler = (e) => {
    e.preventDefault();
    // Payment method ko localStorage me save karna
    localStorage.setItem('paymentMethod', JSON.stringify(paymentMethod));
    // Final review page par bhejna
    navigate('/placeorder');
  };

  return (
    <div className="payment-screen-container">
      <div className="payment-card">
        <h2>Payment Method</h2>
        <form onSubmit={submitHandler}>
          <div className="form-group-radio">
            <label className="radio-container">
              <input
                type="radio"
                name="paymentMethod"
                value="PayPal"
                checked={paymentMethod === 'PayPal'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <span className="checkmark"></span>
              PayPal or Credit Card
            </label>
          </div>

          <div className="form-group-radio">
            <label className="radio-container">
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={paymentMethod === 'COD'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <span className="checkmark"></span>
              Cash On Delivery (COD)
            </label>
          </div>

          <button type="submit" className="payment-btn">
            Continue to Place Order
          </button>
        </form>
      </div>
    </div>
  );
};

export default PaymentScreen; 