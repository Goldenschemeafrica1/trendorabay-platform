import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import HeroSection from '../../components/landing/HeroSection';
import inquiryService from '../../services/inquiryService';
import './AdvertisePage.css';

const PACKAGES = [
  {
    tier: 'Starter', badge: 'Entry', headline: 'Get Featured',
    price: '2,500', yearly: '25,000',
    features: ['Article / Profile', 'Trendorabay.com Publication', '1 Social Media Post']
  },
  {
    tier: 'Growth', badge: 'Recommended', headline: 'Get Noticed',
    price: '5,000', yearly: '50,000', featured: true,
    features: ['Feature + Interview', 'Website Publication', '2 Social Media Promotions', 'Brand / Product Spotlight']
  },
  {
    tier: 'Premium', badge: 'Full reach', headline: 'Get Maximum Exposure',
    price: '10,000', yearly: '100,000',
    features: ['Full Feature + Interview', 'Website Banner', 'Social Media Campaign', 'Brand / Event Promotion', 'Customized Content']
  }
];

const STEPS = [
  { num: '01', title: 'Tell us your goal', text: "Book a call or submit the form below. We'll understand what you're trying to achieve." },
  { num: '02', title: 'We propose a plan', text: "We'll recommend the right package, placements and budget within 24 hours." },
  { num: '03', title: 'Approve the creative', text: 'We help with ad design if needed. You approve the final version before launch.' },
  { num: '04', title: 'Launch & measure', text: 'Campaign goes live and you get a real-time dashboard with daily performance data.' }
];

const AdvertisePage = () => {
  const [billing, setBilling] = useState('once');
  const [openFaq, setOpenFaq] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    format: '',
    budget: '',
    message: ''
  });
  const [errors, setErrors] = useState({});
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const formRef = useRef(null);

  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 2800);
  };

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const selectFormat = (format) => {
    setFormData(prev => ({ ...prev, format }));
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
    showToast(`${format} selected — complete the form below.`, 'info');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const required = ['name', 'company', 'email', 'format', 'budget'];

    required.forEach(field => {
      if (!formData[field]?.trim()) {
        newErrors[field] = 'This field is required';
      }
    });

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const newErrors = validateForm();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showToast('Please complete the highlighted fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await inquiryService.submitInquiry({
        name: formData.name.trim(),
        company: formData.company.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        campaignType: formData.format || undefined,
        budget: formData.budget || undefined,
        message: formData.message.trim() || undefined
      });
      if (res.success) {
        setFormSubmitted(true);
        showToast('Enquiry sent. We\'ll respond within 24 hours.', 'success');
      } else {
        showToast(res.error || 'Failed to send enquiry. Please try again.', 'error');
      }
    } catch (error) {
      showToast(error.response?.data?.error || 'Failed to send enquiry. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      company: '',
      email: '',
      phone: '',
      format: '',
      budget: '',
      message: ''
    });
    setErrors({});
    setFormSubmitted(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      const reveals = document.querySelectorAll('.reveal');
      reveals.forEach(el => {
        const windowHeight = window.innerHeight;
        const elementTop = el.getBoundingClientRect().top;
        const elementVisible = 150;
        if (elementTop < windowHeight - elementVisible) {
          el.classList.add('in');
        }
      });
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <main className="advertise-page">
      {/* HERO */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">Advertise on Trendorabay</div>
            <h1>Put your brand in front of Africa's <em>most engaged</em> audience.</h1>
            <p>Reach creators, businesses and buyers actively discovering products, services and stories across the continent. Purpose-built formats, transparent pricing, real results.</p>
            <div className="hero-cta">
              <a href="#contact" className="dark-btn">Book a campaign</a>
              <a href="#pricing" className="light-btn">See pricing</a>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta"><img src="/landing-hero-3.jpeg" alt="African fashion" /></div>
            <div className="tile tb"><img src="/landing-hero-1.jpeg" alt="Creator" /></div>
            <div className="tile tc"><img src="/landing-hero-2.jpeg" alt="Art" /></div>
          </div>
        </div>
      </section>

      {/* WHY ADVERTISE */}
      <section className="section" id="why">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Why advertise here</span>
            <h2>An audience that's already looking for what you offer.</h2>
            <p>Trendorabay visitors aren't scrolling past — they're discovering, browsing and buying. Your ad meets them at the moment of intent.</p>
          </div>
          <div className="why-grid">
            <div className="why-card reveal">
              <div className="why-icon">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
              </div>
              <h3>High-intent audience</h3>
              <p>Our visitors come to discover creators, buy products and hire services. They're ready to act — not just browse.</p>
            </div>
            <div className="why-card reveal">
              <div className="why-icon">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
              </div>
              <h3>Pan-African reach</h3>
              <p>Members across 14 countries, with deep presence in Kenya, Tanzania, Uganda, Rwanda and Nigeria.</p>
            </div>
            <div className="why-card reveal">
              <div className="why-icon">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
              </div>
              <h3>Transparent reporting</h3>
              <p>Real-time campaign dashboards with impressions, clicks, enquiries and conversion tracking.</p>
            </div>
            <div className="why-card reveal">
              <div className="why-icon">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m11 17 2 2.1 4-4.1"/><path d="M20.2 6 3 11l-.9-2.4c-.5-1.1.5-2 1.4-1.7L20.2 6Z"/><path d="m9 13-1.4 5a2 2 0 0 0 2 2.4h7a2 2 0 0 0 2-2.4L10.8 13"/></svg>
              </div>
              <h3>Native integration</h3>
              <p>Ads that feel like content — sponsored articles, featured listings, newsletter placements built for the platform.</p>
            </div>
            <div className="why-card reveal">
              <div className="why-icon">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              </div>
              <h3>WhatsApp-first</h3>
              <p>Every campaign can route enquiries straight to WhatsApp — where deals actually close in this market.</p>
            </div>
            <div className="why-card reveal">
              <div className="why-icon">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              </div>
              <h3>Fast setup</h3>
              <p>Most campaigns go live within 48 hours. Creative support included on every plan.</p>
            </div>
          </div>
        </div>
      </section>

      {/* AD FORMATS */}
      <section className="section formats-section">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Ad formats</span>
            <h2>Five ways to reach the audience.</h2>
            <p>Choose the format that matches your goal — awareness, traffic, enquiries or sales. Mix and match across a campaign.</p>
          </div>
          <div className="formats-grid">
            <div className="format-card reveal" onClick={() => selectFormat('Homepage banner')}>
              <div className="format-head">
                <div className="format-icon">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
                </div>
                <span className="format-tag hot">Most booked</span>
              </div>
              <h3>Homepage banner</h3>
              <p>Premium placement at the top of the homepage. Maximum visibility for launches, campaigns and brand awareness.</p>
              <div className="format-meta"><span>1.5M imp / mo</span><strong>From KES 45K</strong></div>
            </div>
            <div className="format-card reveal" onClick={() => selectFormat('Sponsored article')}>
              <div className="format-head">
                <div className="format-icon">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <span className="format-tag">Editorial</span>
              </div>
              <h3>Sponsored article</h3>
              <p>A full feature written by our editorial team, published in the Trendorabay magazine and promoted across channels.</p>
              <div className="format-meta"><span>Written by us</span><strong>From KES 65K</strong></div>
            </div>
            <div className="format-card reveal" onClick={() => selectFormat('Featured listing')}>
              <div className="format-head">
                <div className="format-icon">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                </div>
                <span className="format-tag">Marketplace</span>
              </div>
              <h3>Featured listing</h3>
              <p>Push a product or service to the top of its category. Appears in search, category pages and homepage carousels.</p>
              <div className="format-meta"><span>Category priority</span><strong>From KES 12K</strong></div>
            </div>
            <div className="format-card reveal" onClick={() => selectFormat('Newsletter placement')}>
              <div className="format-head">
                <div className="format-icon">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                </div>
                <span className="format-tag">Direct</span>
              </div>
              <h3>Newsletter placement</h3>
              <p>Reach our subscribers directly. Curated, high-open-rate placement in the weekly Trendorabay newsletter.</p>
              <div className="format-meta"><span>38% open rate</span><strong>From KES 25K</strong></div>
            </div>
            <div className="format-card reveal" onClick={() => selectFormat('Podcast sponsorship')}>
              <div className="format-head">
                <div className="format-icon">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="23"/><line x1="8" x2="16" y1="17" y2="17"/></svg>
                </div>
                <span className="format-tag">Audio</span>
              </div>
              <h3>Podcast sponsorship</h3>
              <p>Host-read sponsorship in the Trendorabay podcast. Authentic, memorable and highly shareable.</p>
              <div className="format-meta"><span>12K / episode</span><strong>From KES 40K</strong></div>
            </div>
            <div className="format-card reveal" onClick={() => selectFormat('Custom campaign')}>
              <div className="format-head">
                <div className="format-icon">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4"/><path d="M21 5h-4"/></svg>
                </div>
                <span className="format-tag">Bespoke</span>
              </div>
              <h3>Custom campaign</h3>
              <p>Multi-format campaigns designed around your goals. Combine banners, editorial, newsletter and podcast for maximum impact.</p>
              <div className="format-meta"><span>Bespoke pricing</span><strong>Let's talk</strong></div>
            </div>
          </div>
        </div>
      </section>

      {/* AUDIENCE */}
      <section className="section">
        <div className="wrap">
          <div className="audience-grid">
            <div className="audience-text reveal">
              <span className="eyebrow">The audience</span>
              <h2 style={{ marginTop: '16px' }}>Who you'll reach.</h2>
              <p>Our audience is made up of professionals, business owners and cultural enthusiasts across Africa — people with real spending power and an eye for quality.</p>
              <p>They're disproportionately urban, mobile-first and English-speaking. Many are decision-makers in their organisations or running their own businesses.</p>
              <div className="aud-note">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>
                <span>Full demographic breakdowns and audience reports are available on request for any campaign over KES 100,000.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="section pricing-section" id="pricing">
        <div className="wrap">
          <div className="section-head center reveal">
            <span className="eyebrow">Campaign packages</span>
            <h2>Three ways to get your story out.</h2>
            <p>From a simple featured article to a full multi-channel campaign — choose the package that matches the reach you want.</p>
          </div>

          <div className="pricing-toggle-wrap reveal">
            <div className="pricing-toggle" role="tablist" aria-label="Billing frequency">
              <button className={billing === 'once' ? 'active' : ''} role="tab" aria-selected={billing === 'once'} onClick={() => setBilling('once')}>One-off campaign</button>
              <button className={billing === 'yearly' ? 'active' : ''} role="tab" aria-selected={billing === 'yearly'} onClick={() => setBilling('yearly')}>Yearly <span className="save">Save 17%</span></button>
            </div>
          </div>

          <div className="campaign-grid">
            {PACKAGES.map((pkg) => (
              <div className={`campaign reveal${pkg.featured ? ' featured' : ''}`} key={pkg.tier}>
                <div className="campaign-tier">
                  <span className="tier-name">{pkg.tier}</span>
                  <span className="tier-badge">{billing === 'yearly' ? `${pkg.badge} · 12 runs` : pkg.badge}</span>
                </div>
                <h3 className="campaign-headline">{pkg.headline}</h3>

                <div className="campaign-price">
                  <span className="price-currency">KES</span>
                  <span className="price-amount">{billing === 'yearly' ? pkg.yearly : pkg.price}</span>
                  <span className="price-note">
                    {billing === 'yearly' ? <><strong>Billed yearly</strong><br />12 campaigns</> : 'One-off payment'}
                  </span>
                </div>

                <div className="campaign-features">
                  <ul>
                    {pkg.features.map((f) => (
                      <li key={f}>
                        <span className="feature-check">
                          <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a href="#contact" className="btn campaign-cta">
                  Get started
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </a>
              </div>
            ))}
          </div>

          <p className="pricing-footnote reveal">
            All packages are <strong>one-off payments</strong> in Kenyan Shillings. Need something larger? We also build <strong>custom multi-channel campaigns</strong> — <a href="#contact">get in touch</a>.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section" id="how">
        <div className="wrap">
          <div className="section-head center reveal">
            <span className="eyebrow">How it works</span>
            <h2>Live in four steps.</h2>
            <p>Most campaigns go live within 48 hours of payment. No long onboarding, no complicated briefs.</p>
          </div>
          <div className="steps">
            {STEPS.map((s) => (
              <div className="step reveal" key={s.num}>
                <div className="step-num">{s.num}</div>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section className="contact-section" id="contact" ref={formRef}>
        <div className="wrap">
          <div className="contact-grid">
            <div className="contact-intro reveal">
              <span className="eyebrow">Book a campaign</span>
              <h2 style={{ marginTop: '16px' }}>Let's talk about what you're trying to achieve.</h2>
              <p>Tell us a little about your brand and goals. We'll come back within 24 hours with a recommended campaign plan and pricing.</p>
              <div className="contact-bullets">
                <div className="contact-bullet">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  <span>Response within 24 hours, Monday to Friday</span>
                </div>
                <div className="contact-bullet">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  <span>No commitment until you approve the plan</span>
                </div>
                <div className="contact-bullet">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  <span>Creative support included on all campaigns</span>
                </div>
              </div>
              <div className="contact-meta">
                <div className="contact-meta-row">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                  <a href="mailto:trendorabay@trendorabay.com">trendorabay@trendorabay.com</a>
                </div>
                <div className="contact-meta-row">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  +254 111 773 508
                </div>
                <div className="contact-meta-row">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  Ruiru, Kenya
                </div>
              </div>
            </div>

            <div className="contact-card reveal">
              {!formSubmitted ? (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="form-grid">
                    <div className={`field ${errors.name ? 'error' : ''}`}>
                      <label>Full name <span className="req">*</span></label>
                      <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your name" required />
                      <div className="err-msg">Please enter your name.</div>
                    </div>
                    <div className={`field ${errors.company ? 'error' : ''}`}>
                      <label>Company <span className="req">*</span></label>
                      <input type="text" name="company" value={formData.company} onChange={handleChange} placeholder="Your company" required />
                      <div className="err-msg">Please enter your company.</div>
                    </div>
                    <div className={`field ${errors.email ? 'error' : ''}`}>
                      <label>Email <span className="req">*</span></label>
                      <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@company.com" required />
                      <div className="err-msg">Please enter a valid email.</div>
                    </div>
                    <div className="field">
                      <label>Phone number</label>
                      <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="+254 ..." />
                    </div>
                    <div className={`field ${errors.format ? 'error' : ''}`}>
                      <label>Ad format interest <span className="req">*</span></label>
                      <select name="format" value={formData.format} onChange={handleChange} required>
                        <option value="">Select a format</option>
                        <option>Homepage banner</option>
                        <option>Sponsored article</option>
                        <option>Featured listing</option>
                        <option>Newsletter placement</option>
                        <option>Podcast sponsorship</option>
                        <option>Custom campaign</option>
                        <option>Not sure yet</option>
                      </select>
                      <div className="err-msg">Please select a format.</div>
                    </div>
                    <div className={`field ${errors.budget ? 'error' : ''}`}>
                      <label>Budget range <span className="req">*</span></label>
                      <select name="budget" value={formData.budget} onChange={handleChange} required>
                        <option value="">Select a range</option>
                        <option>Under KES 50,000</option>
                        <option>KES 50,000 – 100,000</option>
                        <option>KES 100,000 – 250,000</option>
                        <option>KES 250,000 – 500,000</option>
                        <option>Over KES 500,000</option>
                      </select>
                      <div className="err-msg">Please select a budget range.</div>
                    </div>
                    <div className="field full">
                      <label>What are you trying to achieve?</label>
                      <textarea name="message" rows="3" value={formData.message} onChange={handleChange} placeholder="Tell us about your goals, target audience or anything else we should know."></textarea>
                    </div>
                    <div className="form-submit">
                      <button type="submit" className="btn btn-solid" disabled={submitting}>
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" x2="11" y1="2" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                        {submitting ? 'Sending…' : 'Submit enquiry'}
                      </button>
                    </div>
                    <div className="form-note">We'll respond within 24 hours. By submitting you agree to our privacy policy.</div>
                  </div>
                </form>
              ) : (
                <div className="form-success">
                  <div className="form-success-icon">
                    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <h3>Thank you — we've got it.</h3>
                  <p>Our team will be in touch within 24 hours with a recommended campaign plan.</p>
                  <button className="btn btn-outline" onClick={resetForm}>Submit another enquiry</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq-section">
        <div className="wrap">
          <div className="section-head center reveal">
            <span className="eyebrow">Common questions</span>
            <h2>Frequently asked.</h2>
          </div>
          <div className="faq-list">
            {[
              { q: 'What audience does Trendorabay reach?', a: 'Our members span 14 African countries, with the largest concentrations in Kenya, Tanzania, Uganda, Rwanda and Nigeria. The audience skews urban, professional and mobile-first — 68% are between 25 and 44 years old, and 41% are business owners or decision-makers.' },
              { q: 'How quickly can a campaign go live?', a: 'Most campaigns go live within 48 hours of payment and creative approval. Featured listings can be live the same day. If you need a faster turnaround, let us know in your enquiry — we can often accommodate.' },
              { q: 'Do you help with ad creative?', a: 'Yes. Creative support is included on every plan — from simple ad copy to full sponsored article writing and product photography. If you already have creative ready, we\'ll adapt it to our format specs.' },
              { q: 'How do you report on performance?', a: 'All campaigns get a real-time dashboard with impressions, clicks, click-through rate and WhatsApp enquiries. Amplify and Impact campaigns also get conversion tracking and audience insights. You\'ll receive an end-of-campaign report covering what worked and recommendations.' },
              { q: 'Can I advertise a product or service I sell on Trendorabay?', a: 'Absolutely — and it\'s the most effective way to use the platform. Featured listings push your products to the top of their category, while sponsored articles and banner campaigns build brand awareness around them. Many brands combine both.' },
              { q: 'What payment methods do you accept?', a: 'We accept M-Pesa, bank transfer and card payment. Quarterly campaigns are invoiced upfront. For campaigns over KES 500,000 we can arrange a staggered payment plan.' },
              { q: 'Is there a minimum spend?', a: 'The entry point is the Starter package (Get Featured) at KES 2,500. For multi-format campaigns, the Premium package (Get Maximum Exposure) is KES 10,000. If you\'re just starting out and want advice, get in touch — we\'re happy to help.' }
            ].map((faq, index) => (
              <div key={index} className={`faq-item ${openFaq === index ? 'open' : ''}`}>
                <button className="faq-q" onClick={() => toggleFaq(index)}>
                  {faq.q}
                  <span className="faq-toggle">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>
                  </span>
                </button>
                <div className="faq-a" style={{ maxHeight: openFaq === index ? '500px' : '0' }}>
                  <div className="faq-a-inner">{faq.a}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="cta-section">
        <div className="wrap">
          <div className="cta reveal">
            <div className="cta-content">
              <h2>Ready to put your brand in front of <em>the right audience?</em></h2>
              <p>Book a campaign or just tell us what you're trying to do. We'll come back within 24 hours with a plan.</p>
            </div>
            <div className="cta-actions">
              <a href="#contact" className="btn btn-accent btn-lg">
                Book a campaign
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </a>
              <a href="mailto:advertise@trendorabay.com" className="btn btn-outline btn-lg">Email the team</a>
            </div>
          </div>
        </div>
      </section>

      {/* TOAST */}
      <div className={`toast ${toast.show ? 'show' : ''} ${toast.type}`} role="status" aria-live="polite">
        {toast.type === 'error' && <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>}
        {toast.type === 'success' && <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>}
        {toast.type === 'info' && <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>}
        <span>{toast.message}</span>
      </div>
    </main>
  );
};

export default AdvertisePage;