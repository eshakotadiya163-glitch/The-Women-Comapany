import React, { useState } from 'react';
import { FiMail, FiPhone, FiMapPin, FiClock } from 'react-icons/fi';
import { toast } from 'react-toastify';
import './ContactScreen.css';

import { contactDetails } from '../config/contactDetails';

const ContactScreen = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate contact form submission
    toast.success('Your message has been sent successfully! We will get back to you within 24 hours.');
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="contact-screen-container">
      <h1 className="contact-title">Contact Us</h1>
      <p className="contact-subtitle">We would love to hear from you. Get in touch with our wellness support team.</p>

      <div className="contact-grid">
        {/* Contact Info */}
        <div className="contact-info-column">
          <div className="info-card">
            <h2>Get In Touch</h2>
            
            <div className="info-item">
              <FiPhone />
              <div>
                <h3>Phone Support</h3>
                <p>{contactDetails.phone}</p>
                <p className="subtext">{contactDetails.workingHours}</p>
              </div>
            </div>

            <div className="info-item">
              <FiMail />
              <div>
                <h3>Email Support</h3>
                <p>{contactDetails.email}</p>
                <p className="subtext">{contactDetails.emailSubtext}</p>
              </div>
            </div>

            <div className="info-item">
              <FiMapPin />
              <div>
                <h3>Headquarters</h3>
                <p>{contactDetails.addressLine1}</p>
                <p className="subtext">{contactDetails.addressLine2}</p>
              </div>
            </div>

            <div className="info-item">
              <FiClock />
              <div>
                <h3>Wellness Consultation</h3>
                <p>{contactDetails.consultationText}</p>
                <p className="subtext">{contactDetails.consultationEmail}</p>
              </div>
            </div>
          </div>

          {/* Map Mock */}
          <div className="map-mock-card">
            <div className="map-placeholder">
              <FiMapPin className="map-pin" />
              <span>THE WOMEN COMPANY HQ ({contactDetails.headquarters})</span>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="contact-form-column">
          <form onSubmit={handleSubmit} className="contact-form-card">
            <h2>Send Us A Message</h2>

            <div className="form-group">
              <label htmlFor="name">Your Name *</label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="subject">Subject *</label>
              <input
                type="text"
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Order Inquiry, Product Advice..."
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message *</label>
              <textarea
                id="message"
                rows="6"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
                required
              ></textarea>
            </div>

            <button type="submit" className="contact-submit-btn">
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactScreen;
