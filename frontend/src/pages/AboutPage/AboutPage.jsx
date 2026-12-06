import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Users, Palette, Building2, Briefcase } from 'lucide-react';
import TeamSection from './TeamSection';
import './AboutPage.css';

const AboutPage = () => {
  const [toast, setToast] = useState({ show: false, message: '' });
  const [visibleElements, setVisibleElements] = useState(new Set());

  const showToast = (msg) => {
    setToast({ show: true, message: msg });
    setTimeout(() => setToast({ show: false, message: '' }), 2200);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleElements((prev) => new Set(prev).add(entry.target.id));
            entry.target.classList.add('in');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    document.querySelectorAll('.reveal').forEach((el) => {
      el.id = `reveal-${Math.random().toString(36).substr(2, 9)}`;
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <main className="about-page">
      {/* HERO */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">About Trendorabay</div>
            <h1>Where Africa's audiences, creators and businesses <em>meet</em>.</h1>
            <p>Trendorabay is a digital media and business platform built for the continent's next generation — a single place to be seen, to sell, to hire and to be discovered.</p>
            <div className="hero-cta">
              <Link to="/register" className="dark-btn">Join the platform</Link>
              <a href="#our-story" className="light-btn">Our story</a>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta"><img src="/hero.jpeg" alt="Trendorabay Magazine Issue 001" /></div>
            <div className="tile tb"><img src="/road.jpeg" alt="Road to 10,000 Followers" /></div>
            <div className="tile tc"><img src="/hero2.jpeg" alt="Join Our Team" /></div>
          </div>
        </div>
      </section>

      {/* OUR STORY (phases) */}
      <section className="section story-phase-section" id="our-story">
        <div className="wrap">
          <div className="story-phase-head reveal">
            <span className="eyebrow">Our story</span>
            <h2>From a magazine to a movement.</h2>
            <p className="story-lead">Trendorabay began as a digital magazine telling the stories of Africa's most exciting creators — the designers, artists, farmers, musicians and entrepreneurs redefining what it means to be African today.</p>
          </div>

          <div className="chapters">
            <div className="chapter reveal">
              <div className="chapter-marker">
                <div className="chapter-num">01</div>
                <div className="chapter-tag">The Magazine</div>
              </div>
              <h3>Readers wanted more.</h3>
              <p>As our community grew, so did their needs. Readers wanted to buy from the makers they discovered.</p>
            </div>
            <div className="chapter reveal">
              <div className="chapter-marker">
                <div className="chapter-num">02</div>
                <div className="chapter-tag">The Marketplace</div>
              </div>
              <h3>Creators wanted to sell.</h3>
              <p>Creators wanted a platform to sell directly to the people who loved their work. So we built it — a marketplace that turns stories into opportunities.</p>
            </div>
            <div className="chapter reveal">
              <div className="chapter-marker">
                <div className="chapter-num">03</div>
                <div className="chapter-tag">The Ecosystem</div>
              </div>
              <h3>A movement, not just a magazine.</h3>
              <p>Today, Trendorabay is a full ecosystem: stories, communities, podcasts, opportunities and a community-powered store where anyone can sell to the world.</p>
            </div>
          </div>

          <div className="story-closing reveal">
            <div className="story-closing-line"></div>
            <p>And we're just getting started.</p>
          </div>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="section" style={{ paddingTop: '0' }}>
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">What we do</span>
            <h2>One platform. Four ways in.</h2>
            <p>Whether you're here to discover, to be discovered, to sell, or to hire — Trendorabay is built for the way you want to use it.</p>
          </div>
          <div className="pillars">
            <div className="pillar reveal">
              <div className="pillar-icon"><Users size={22} /></div>
              <h3>For audiences</h3>
              <p>Discover stories, follow creators and businesses you care about, and save the opportunities that matter to you.</p>
              <ul className="pillar-list">
                <li><Check size={14} /> Curated African stories and media</li>
                <li><Check size={14} /> Follow creators and businesses</li>
                <li><Check size={14} /> Save stories and opportunities</li>
              </ul>
            </div>
            <div className="pillar reveal">
              <div className="pillar-icon"><Palette size={22} /></div>
              <h3>For creators</h3>
              <p>Publish a portfolio, offer services, get hired by businesses across the continent — all from one public profile.</p>
              <ul className="pillar-list">
                <li><Check size={14} /> Portfolio and services pages</li>
                <li><Check size={14} /> Direct hire requests</li>
                <li><Check size={14} /> Reviews and ratings that follow your work</li>
              </ul>
            </div>
            <div className="pillar reveal">
              <div className="pillar-icon"><Building2 size={22} /></div>
              <h3>For businesses</h3>
              <p>Register your business, showcase what you offer, and connect with the talent and partners you need to grow.</p>
              <ul className="pillar-list">
                <li><Check size={14} /> Business profile and directory listing</li>
                <li><Check size={14} /> Post briefs and opportunities</li>
                <li><Check size={14} /> Hire verified creators</li>
              </ul>
            </div>
            <div className="pillar reveal">
              <div className="pillar-icon"><Briefcase size={22} /></div>
              <h3>For opportunities</h3>
              <p>Briefs, roles and commissions that match your skills — delivered to the people best placed to take them on.</p>
              <ul className="pillar-list">
                <li><Check size={14} /> Skill-matched briefs</li>
                <li><Check size={14} /> Applications in one place</li>
                <li><Check size={14} /> Transparent pricing and timelines</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="section values-section">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">What we believe</span>
            <h2>The principles behind the platform.</h2>
          </div>
          <div className="values">
            <div className="value reveal">
              <div className="value-num">01</div>
              <h3>Built here, for here</h3>
              <p>African talent deserves infrastructure designed around African realities — currencies, languages, payment methods and ways of doing business that other platforms ignore.</p>
            </div>
            <div className="value reveal">
              <div className="value-num">02</div>
              <h3>One account, many capabilities</h3>
              <p>You should never need a second login to become a creator, a business owner or a seller. One account grows with you as your work does.</p>
            </div>
            <div className="value reveal">
              <div className="value-num">03</div>
              <h3>Discovery, not gatekeeping</h3>
              <p>The best work on the continent shouldn't be hidden behind industry connections or geography. We make it findable, fair and free to see.</p>
            </div>
          </div>
        </div>
      </section>

      {/* TEAM */}
      <TeamSection />

      {/* CTA */}
      <section className="cta-section">
        <div className="wrap">
          <div className="cta reveal">
            <div className="cta-content">
              <h2>Build your presence on <em>Trendorabay</em>.</h2>
              <p>Whether you're an audience member, a creator, a business or a seller — it starts with one account. Activate the capabilities you need as you go.</p>
            </div>
            <div className="cta-actions">
              <Link to="/register" className="btn btn-accent btn-lg">
                Create your account <ArrowRight size={15} />
              </Link>
              <Link to="/" className="btn btn-outline btn-lg">Explore the platform</Link>
            </div>
          </div>
        </div>
      </section>

      {/* TOAST */}
      <div className={`toast ${toast.show ? 'show' : ''}`}>{toast.message}</div>
    </main>
  );
};

export default AboutPage;
