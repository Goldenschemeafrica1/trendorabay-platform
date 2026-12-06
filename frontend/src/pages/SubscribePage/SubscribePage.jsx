import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import HeroSection from '../../components/landing/HeroSection';
import './SubscribePage.css';

const SubscribePage = () => {
  const [toast, setToast] = useState({ show: false, message: '' });
  const [billing, setBilling] = useState('monthly');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const showToast = (msg) => {
    setToast({ show: true, message: msg });
    setTimeout(() => setToast({ show: false, message: '' }), 2600);
  };

  const openCheckout = (plan, period) => {
    setSelectedPlan({ plan, period });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedPlan(null);
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    closeModal();
    showToast('Subscription successful! Welcome to Trendorabay.');
  };

  return (
    <main className="subscribe-page">
      {/* HERO */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">Membership · Trendorabay</div>
            <h1>Build in public.<br />Get discovered. <em>Go further.</em></h1>
            <p>Join a membership built for African creators and businesses — unlimited portfolio projects, priority discovery, zero commission on your first sales, and a direct line to the people shaping the continent's creative economy.</p>
            <div className="hero-cta">
              <button className="dark-btn" onClick={() => document.getElementById('plans').scrollIntoView({ behavior: 'smooth' })}>See plans</button>
              <button className="light-btn" onClick={() => document.getElementById('newsletter').scrollIntoView({ behavior: 'smooth' })}>Join the newsletter</button>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta"><img src="/hero.jpeg" alt="African fashion" /></div>
            <div className="tile tb"><img src="/road.jpeg" alt="Creator" /></div>
            <div className="tile tc"><img src="/hero2.jpeg" alt="Art" /></div>
          </div>
        </div>
      </section>

      {/* PLANS */}
      <section className="section" id="plans">
        <div className="wrap">
          <div className="sec-head" style={{ justifyContent: 'center', textAlign: 'center' }}>
            <div className="sec-sub" style={{ margin: '0 auto' }}>
              <span className="eyebrow">Membership</span>
              <h2 style={{ marginTop: '12px' }}>Choose the plan that fits</h2>
              <p style={{ margin: '10px auto 0' }}>Start free. Upgrade when you're ready. Every plan includes full community access — no locked features behind a wall.</p>
            </div>
          </div>

          <div className="billing-toggle-wrap">
            <div className="billing-toggle">
              <button className={`billing-btn ${billing === 'monthly' ? 'active' : ''}`} onClick={() => setBilling('monthly')}>
                Monthly
              </button>
              <button className={`billing-btn ${billing === 'yearly' ? 'active' : ''}`} onClick={() => setBilling('yearly')}>
                Yearly
                <span className="save-pill">Save 20%</span>
              </button>
            </div>
          </div>

          <div className="plans-grid">
            {/* FREE */}
            <article className="plan">
              <span className="plan-tier">Starter</span>
              <h3 className="plan-name">Free</h3>
              <p className="plan-desc">For creators building their first portfolio and exploring the platform.</p>
              <div className="plan-price">
                <span className="amount">0</span>
                <span className="period">KES / forever</span>
              </div>
              <div className="plan-billed">No card required. No time limit.</div>
              <button className="btn btn-outline btn-lg plan-cta" onClick={() => showToast('You are already on the Free plan — demo interaction.')}>Current plan</button>
              <div className="plan-divider"></div>
              <div className="plan-features-label">What's included</div>
              <ul className="plan-features">
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Creator profile & portfolio</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Up to 10 portfolio projects</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Full community access</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Standard directory listing</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>5 marketplace listings</li>
                <li className="muted"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6l12 12"/><path d="M18 6l-12 12"/></svg>Priority discovery</li>
                <li className="muted"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6l12 12"/><path d="M18 6l-12 12"/></svg>Advanced analytics</li>
              </ul>
            </article>

            {/* CREATOR PRO */}
            <article className="plan popular">
              <span className="plan-badge">Most popular</span>
              <span className="plan-tier">For Creators</span>
              <h3 className="plan-name">Creator Pro</h3>
              <p className="plan-desc">Everything you need to build a public portfolio and get discovered by clients and collaborators.</p>
              <div className="plan-price">
                <span className="currency">KES</span>
                <span className="amount">{billing === 'monthly' ? '1,500' : '1,200'}</span>
                <span className="period">/ month</span>
              </div>
              <div className="plan-billed">Billed {billing === 'monthly' ? 'monthly' : 'yearly (KES 14,400)'} · Cancel anytime</div>
              <button className="btn btn-accent btn-lg plan-cta" onClick={() => openCheckout('pro', billing)}>Start 7-day free trial</button>
              <div className="plan-divider"></div>
              <div className="plan-features-label">Everything in Free, plus</div>
              <ul className="plan-features">
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg><strong style={{ color: 'var(--ink)' }}>Unlimited</strong> portfolio projects</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Priority placement in Creators directory</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Verified profile badge</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Featured in "Creators to Watch"</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Unlimited marketplace listings</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg><strong style={{ color: 'var(--ink)' }}>0%</strong> commission on first 5 sales / month</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Portfolio analytics & insights</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Early access to opportunities</li>
              </ul>
            </article>

            {/* STUDIO */}
            <article className="plan">
              <span className="plan-tier">For Teams</span>
              <h3 className="plan-name">Studio</h3>
              <p className="plan-desc">For studios, agencies and businesses with a team, a storefront and a growing client base.</p>
              <div className="plan-price">
                <span className="currency">KES</span>
                <span className="amount">{billing === 'monthly' ? '5,000' : '4,000'}</span>
                <span className="period">/ month</span>
              </div>
              <div className="plan-billed">Billed {billing === 'monthly' ? 'monthly' : 'yearly (KES 48,000)'} · Cancel anytime</div>
              <button className="btn btn-outline btn-lg plan-cta" onClick={() => showToast('Contact sales for Studio plan')}>Contact sales</button>
              <div className="plan-divider"></div>
              <div className="plan-features-label">Everything in Creator Pro, plus</div>
              <ul className="plan-features">
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Up to 10 team members</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Team dashboard & collaboration</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Custom storefront branding</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Advanced analytics & reporting</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Priority support</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>API access</li>
                <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>Custom integrations</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="section alt" id="newsletter">
        <div className="wrap">
          <div className="newsletter">
            <div className="newsletter-content">
              <h2>Stay in the loop. <em>Never miss an opportunity.</em></h2>
              <p>Get weekly updates on new opportunities, featured creators, and exclusive events — delivered straight to your inbox.</p>
              <div className="newsletter-meta">
                <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg> No spam, ever</span>
                <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg> Unsubscribe anytime</span>
              </div>
            </div>
            <div className="newsletter-form">
              <label>Email address</label>
              <div className="newsletter-input">
                <input type="email" placeholder="you@example.com" />
                <button>Subscribe</button>
              </div>
              <p className="newsletter-small">By subscribing, you agree to our Privacy Policy. We'll never share your email.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="wrap">
          <div className="sec-head" style={{ justifyContent: 'center', textAlign: 'center' }}>
            <div className="sec-sub" style={{ margin: '0 auto' }}>
              <span className="eyebrow">FAQ</span>
              <h2 style={{ marginTop: '11px' }}>Questions, answered.</h2>
              <p>Everything you need to know about Trendorabay membership.</p>
            </div>
          </div>

          <div className="faq-grid">
            <details className="faq-item">
              <summary>Can I cancel my subscription anytime?</summary>
              <div className="faq-body">
                <p>Yes, you can cancel your subscription at any time. Your access will continue until the end of your current billing period. No questions asked.</p>
              </div>
            </details>
            <details className="faq-item">
              <summary>What payment methods do you accept?</summary>
              <div className="faq-body">
                <p>We accept M-Pesa, major debit and credit cards, and PayPal. All payments are processed securely through our payment partners.</p>
              </div>
            </details>
            <details className="faq-item">
              <summary>Is there a free trial?</summary>
              <div className="faq-body">
                <p>Yes! The Pro plan comes with a 7-day free trial. You can explore all features before committing to a paid subscription.</p>
              </div>
            </details>
            <details className="faq-item">
              <summary>Can I change my plan later?</summary>
              <div className="faq-body">
                <p>Absolutely. You can upgrade or downgrade your plan at any time from your account settings. Changes take effect immediately.</p>
              </div>
            </details>
            <details className="faq-item">
              <summary>What's the difference between monthly and yearly?</summary>
              <div className="faq-body">
                <p>Yearly billing gives you 20% savings compared to monthly. You get the same features and access, just at a lower overall cost.</p>
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" id="cta-section">
        <div className="wrap">
          <div className="cta">
            <div>
              <h2>Ready to take your creative career to the next level?</h2>
              <p>Join thousands of African creators and businesses already building their future on Trendorabay.</p>
              <div className="cta-actions">
                <button className="btn btn-solid" onClick={() => document.getElementById('plans').scrollIntoView({ behavior: 'smooth' })}>Get started</button>
                <button className="btn btn-outline" onClick={() => showToast('Opening contact form')}>Contact sales</button>
              </div>
            </div>
            <ul className="cta-list">
              <li><span className="check">✓</span>7-day free trial on Pro</li>
              <li><span className="check">✓</span>Cancel anytime</li>
              <li><span className="check">✓</span>No hidden fees</li>
              <li><span className="check">✓</span>24/7 support</li>
            </ul>
          </div>
        </div>
      </section>

      {/* TOAST */}
      <div id="toast" className={toast.show ? 'show' : ''}>{toast.message}</div>
    </main>
  );
};

export default SubscribePage;
