import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CreatorRegistrationPage.css';

const CreatorRegistrationPage = () => {
  const navigate = useNavigate();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    title: '',
    category: '',
    skills: '',
    rate: '',
    rateType: 'hourly',
    location: '',
    hireStatus: 'available',
    bio: '',
    portfolioUrl: '',
    email: '',
    phone: '',
    socialMedia: ''
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle creator registration
    setToastMessage('Creator profile created successfully! Start showcasing your work.');
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
      navigate('/creators');
    }, 2200);
  };

  return (
    <div className="creator-registration-page">
      {/* Header */}
      <section className="header">
        <div className="container">
          <button className="back-link" onClick={() => navigate('/creators')}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5"/>
              <path d="M12 19l-7-7 7-7"/>
            </svg>
            Back to Creators
          </button>
          <div className="header-content">
            <div className="eyebrow">Creator Profile</div>
            <h1>Start Showcasing Your Work.</h1>
            <p>Create your portfolio, list your skills, set your rates, and start getting discovered by clients and collaborators on Trendorabay.</p>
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
                <h2>Create Your Profile</h2>
                <p>Fill in your details to start showcasing your work</p>
                
                <form onSubmit={handleSubmit}>
                  <div className="form-section">
                    <h3>Basic Information</h3>
                    <div className="field-group">
                      <div className="field">
                        <label>First Name *</label>
                        <input 
                          type="text" 
                          name="firstName"
                          value={form.firstName}
                          onChange={handleChange}
                          placeholder="Your first name"
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Last Name *</label>
                        <input 
                          type="text" 
                          name="lastName"
                          value={form.lastName}
                          onChange={handleChange}
                          placeholder="Your last name"
                          required
                        />
                      </div>
                    </div>
                    <div className="field">
                      <label>Professional Title *</label>
                      <input 
                        type="text" 
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        placeholder="e.g., Brand Designer, Illustrator, Developer"
                        required
                      />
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
                        <option value="illustrators">Illustrators & Artists</option>
                        <option value="graphic-designers">Graphic Designers</option>
                        <option value="web-developers">Web & Software Developers</option>
                        <option value="photographers">Photographers</option>
                        <option value="video-film">Video & Film</option>
                        <option value="motion-designers">Motion Designers</option>
                        <option value="writers">Writers & Copywriters</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>Skills *</label>
                      <input 
                        type="text" 
                        name="skills"
                        value={form.skills}
                        onChange={handleChange}
                        placeholder="e.g., Logo Design, React, Portrait Photography (comma separated)"
                        required
                      />
                    </div>
                    <div className="field-group">
                      <div className="field">
                        <label>Rate *</label>
                        <input 
                          type="text" 
                          name="rate"
                          value={form.rate}
                          onChange={handleChange}
                          placeholder="e.g., 5,000"
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Rate Type *</label>
                        <select 
                          name="rateType"
                          value={form.rateType}
                          onChange={handleChange}
                          required
                        >
                          <option value="hourly">Per hour</option>
                          <option value="project">Per project</option>
                          <option value="day">Per day</option>
                        </select>
                      </div>
                    </div>
                    <div className="field">
                      <label>Location *</label>
                      <input 
                        type="text" 
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="e.g., Nairobi, Kenya"
                        required
                      />
                    </div>
                    <div className="field">
                      <label>Hire Status *</label>
                      <select 
                        name="hireStatus"
                        value={form.hireStatus}
                        onChange={handleChange}
                        required
                      >
                        <option value="available">For hire</option>
                        <option value="selective">Selective</option>
                        <option value="collab">Open to collaboration</option>
                        <option value="showcase">Showcase only</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-section">
                    <h3>About You</h3>
                    <div className="field">
                      <label>Bio *</label>
                      <textarea 
                        name="bio"
                        value={form.bio}
                        onChange={handleChange}
                        placeholder="Tell clients about your work, style, and what makes you unique..."
                        rows="4"
                        required
                      />
                    </div>
                    <div className="field">
                      <label>Portfolio URL</label>
                      <input 
                        type="url"
                        name="portfolioUrl"
                        value={form.portfolioUrl}
                        onChange={handleChange}
                        placeholder="https://yourportfolio.com"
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
                    <button type="button" className="btn btn-outline" onClick={() => navigate('/creators')}>Cancel</button>
                    <button type="submit" className="btn btn-solid">Create Profile</button>
                  </div>
                </form>
              </div>
            </div>

            {/* Benefits */}
            <div className="benefits-col">
              <div className="benefits-card">
                <h3>Why Showcase on Trendorabay?</h3>
                <ul className="benefits-list">
                  <li>
                    <div className="benefit-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 20l1-4 11-11 3 3-11 11-4 1z"/>
                        <path d="M14 6l4 4"/>
                      </svg>
                    </div>
                    <div className="benefit-content">
                      <strong>Showcase Your Portfolio</strong>
                      <span>Publish projects, list skills, and choose how you want to be discovered</span>
                    </div>
                  </li>
                  <li>
                    <div className="benefit-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="7"/>
                        <path d="M20 20l-3.5-3.5"/>
                      </svg>
                    </div>
                    <div className="benefit-content">
                      <strong>Discover Work Opportunities</strong>
                      <span>See open briefs matched to your skills, location, and rate</span>
                    </div>
                  </li>
                  <li>
                    <div className="benefit-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                      </svg>
                    </div>
                    <div className="benefit-content">
                      <strong>Set Your Own Rates</strong>
                      <span>You control your pricing, whether hourly, per project, or per day</span>
                    </div>
                  </li>
                  <li>
                    <div className="benefit-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <path d="M23 21v-2a4 4 0 00-3-3.87"/>
                        <path d="M16 3.13a4 4 0 010 7.75"/>
                      </svg>
                    </div>
                    <div className="benefit-content">
                      <strong>Build Your Reputation</strong>
                      <span>Get endorsed, followed, and re-hired. Reputation compounds.</span>
                    </div>
                  </li>
                  <li>
                    <div className="benefit-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                      </svg>
                    </div>
                    <div className="benefit-content">
                      <strong>No Platform Commission</strong>
                      <span>Work directly with clients — no platform fees on your earnings</span>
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

export default CreatorRegistrationPage;
