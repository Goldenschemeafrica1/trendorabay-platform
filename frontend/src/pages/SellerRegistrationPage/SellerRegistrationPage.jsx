import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import storeService from '../../services/storeService';
import dashboardService from '../../services/dashboardService';
import './SellerRegistrationPage.css';

const CATEGORY_OPTIONS = [
  { value: 'fashion', label: 'Fashion & Apparel' },
  { value: 'art', label: 'Art & Prints' },
  { value: 'home', label: 'Home Decor' },
  { value: 'digital', label: 'Digital Products' },
  { value: 'photography', label: 'Photography' },
  { value: 'design', label: 'Design Services' },
  { value: 'music', label: 'Music & Audio' },
  { value: 'other', label: 'Other' }
];

const SellerRegistrationPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    type: 'creator',
    category: '',
    description: '',
    email: '',
    phone: '',
    website: '',
    socialMedia: ''
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/seller-registration' } });
      return;
    }

    setSubmitting(true);
    try {
      const res = await storeService.createStore({
        name: form.name,
        sellerType: form.type,
        category: form.category,
        description: form.description,
        email: form.email,
        phone: form.phone,
        website: form.website,
        socialMedia: form.socialMedia
      });

      if (res.success) {
        const categoryLabel = CATEGORY_OPTIONS.find((c) => c.value === form.category)?.label || form.category;
        const sellerPayload = {
          storeName: form.name,
          description: form.description,
          categories: categoryLabel,
          whatsapp: form.phone,
          active: true
        };
        Object.keys(sellerPayload).forEach((k) => {
          if (k !== 'active' && !String(sellerPayload[k] || '').trim()) delete sellerPayload[k];
        });
        dashboardService.updateCapability('seller', sellerPayload).catch(() => {});
        setToastMessage('Your store has been set up successfully!');
        setShowToast(true);
        setTimeout(() => {
          setShowToast(false);
          navigate('/dashboard');
        }, 2200);
      }
    } catch (error) {
      const apiError = error.response?.data?.error;
      if (error.response?.status === 409) {
        setToastMessage('You already have a store. Redirecting to your dashboard...');
        setShowToast(true);
        setTimeout(() => {
          setShowToast(false);
          navigate('/dashboard');
        }, 2200);
      } else {
        setToastMessage(apiError || 'Failed to submit application. Please try again.');
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="seller-registration-page">
      {/* Header */}
      <section className="header">
        <div className="container">
          <button className="back-link" onClick={() => navigate('/store')}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5"/>
              <path d="M12 19l-7-7 7-7"/>
            </svg>
            Back to Store
          </button>
          <div className="header-content">
            <div className="eyebrow">Become a Seller</div>
            <h1>Sell What You Make.<br />Reach Africa's Marketplace.</h1>
            <p>Join the Trendorabay Marketplace and reach buyers across the continent. Whether you're a creator selling prints, typefaces or beats, or a business with a storefront, you can list products and grow your audience.</p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="main">
        <div className="container">
          <div className="grid">
            {/* Form */}
            <div className="form-col">
              <div className="form-card">
                <h2>Seller Registration</h2>
                <p>Fill in your details to start selling on Trendorabay</p>
                
                <form onSubmit={handleSubmit}>
                  <div className="form-section">
                    <h3>Basic Information</h3>
                    <div className="field">
                      <label>Business/Creator Name *</label>
                      <input 
                        type="text" 
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Your brand or creator name"
                        required
                      />
                    </div>
                    <div className="field">
                      <label>Seller Type *</label>
                      <select 
                        name="type"
                        value={form.type}
                        onChange={handleChange}
                        required
                      >
                        <option value="creator">Creator (Individual)</option>
                        <option value="business">Business (Company)</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>Category *</label>
                      <select 
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select category</option>
                        <option value="fashion">Fashion & Apparel</option>
                        <option value="art">Art & Prints</option>
                        <option value="home">Home Decor</option>
                        <option value="digital">Digital Products</option>
                        <option value="photography">Photography</option>
                        <option value="design">Design Services</option>
                        <option value="music">Music & Audio</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>Description *</label>
                      <textarea 
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Tell buyers about what you sell and what makes you unique..."
                        rows="4"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-section">
                    <h3>Contact Information</h3>
                    <div className="field">
                      <label>Email *</label>
                      <input 
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="your@email.com"
                        required
                      />
                    </div>
                    <div className="field">
                      <label>Phone</label>
                      <input 
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+254..."
                      />
                    </div>
                    <div className="field">
                      <label>Website</label>
                      <input 
                        type="url"
                        name="website"
                        value={form.website}
                        onChange={handleChange}
                        placeholder="https://yourwebsite.com"
                      />
                    </div>
                    <div className="field">
                      <label>Social Media Link</label>
                      <input 
                        type="url"
                        name="socialMedia"
                        value={form.socialMedia}
                        onChange={handleChange}
                        placeholder="https://instagram.com/yourhandle"
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button type="button" className="btn btn-outline" onClick={() => navigate('/store')}>Cancel</button>
                    <button type="submit" className="btn btn-solid" disabled={submitting}>
                      {submitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Benefits */}
            <div className="benefits-col">
              <div className="benefits-card">
                <h3>Why Sell on Trendorabay?</h3>
                <ul className="benefits-list">
                  <li>
                    <div className="benefit-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"/>
                        <path d="M2 12h20"/>
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                      </svg>
                    </div>
                    <div className="benefit-content">
                      <strong>Reach Buyers Across Africa</strong>
                      <span>Connect with customers from across the continent in one marketplace</span>
                    </div>
                  </li>
                  <li>
                    <div className="benefit-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                      </svg>
                    </div>
                    <div className="benefit-content">
                      <strong>Set Your Own Prices</strong>
                      <span>You control your pricing, shipping, and product availability</span>
                    </div>
                  </li>
                  <li>
                    <div className="benefit-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                        <line x1="12" y1="22.08" x2="12" y2="12"/>
                      </svg>
                    </div>
                    <div className="benefit-content">
                      <strong>Sell Physical & Digital</strong>
                      <span>List physical products, digital downloads, or offer services</span>
                    </div>
                  </li>
                  <li>
                    <div className="benefit-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                      </svg>
                    </div>
                    <div className="benefit-content">
                      <strong>Support the Community</strong>
                      <span>A portion of platform fees goes back to creators and community programs</span>
                    </div>
                  </li>
                  <li>
                    <div className="benefit-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                      </svg>
                    </div>
                    <div className="benefit-content">
                      <strong>First Sale Commission-Free</strong>
                      <span>No platform commission on your first sale to help you get started</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Toast */}
      {showToast && (
        <div className="toast show">{toastMessage}</div>
      )}
    </div>
  );
};

export default SellerRegistrationPage;
