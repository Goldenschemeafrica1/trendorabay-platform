import { useEffect, useRef, useState } from 'react';
import {
  Newspaper, Briefcase, Landmark, Users, Cpu, Palette,
  Sparkles, TrendingUp, Handshake, Calendar, Award,
  CircleCheck,
  Mail, Clock, MapPin, Send, Check, Plus, ArrowRight,
  CircleAlert, Info
} from 'lucide-react';
import partnerService from '../../services/partnerService';
import './PartnerPage.css';

const PARTNER_TYPES = [
  {
    icon: Newspaper,
    title: 'Media partners',
    text: 'Publications, radio, TV and digital media that distribute our stories and co-publish with our editorial team.',
    tags: ['Content syndication', 'Co-publishing', 'Distribution']
  },
  {
    icon: Briefcase,
    title: 'Brand partners',
    text: "Companies that want to reach Africa's most engaged audience of creators, business owners and culture enthusiasts.",
    tags: ['Campaigns', 'Sponsored content', 'Product launches']
  },
  {
    icon: Landmark,
    title: 'Institutional partners',
    text: 'Universities, museums, foundations and cultural institutions that share our commitment to African creative infrastructure.',
    tags: ['Research', 'Programmes', 'Events']
  },
  {
    icon: Users,
    title: 'Community partners',
    text: 'Creator collectives, cooperatives, hubs and networks that support the growth of African talent on the ground.',
    tags: ['Co-marketing', 'Member programs', 'Workshops']
  },
  {
    icon: Cpu,
    title: 'Technology partners',
    text: 'Platforms, payment providers and infrastructure companies that help us build better tools for our users.',
    tags: ['Payments', 'Integrations', 'Infrastructure']
  },
  {
    icon: Palette,
    title: 'Cultural partners',
    text: 'Festivals, arts organizations and creative events that align with our editorial focus on African culture and identity.',
    tags: ['Festivals', 'Exhibitions', 'Residencies']
  }
];

const WHY_ITEMS = [
  { icon: Users, title: 'Access our audience', text: 'Reach 18,000+ engaged members across 14 African countries — creators, business owners, and culture enthusiasts with real spending power.' },
  { icon: Sparkles, title: 'Co-create content', text: 'Work with our editorial team on sponsored stories, features, podcasts and campaigns that feel native to the platform.' },
  { icon: TrendingUp, title: 'Real attribution', text: 'Every campaign comes with a real-time dashboard: impressions, clicks, WhatsApp enquiries and conversions tracked end-to-end.' },
  { icon: Handshake, title: 'Dedicated partner manager', text: 'Every partner gets a named point of contact who knows your goals, your audience and your priorities.' },
  { icon: Calendar, title: 'Priority access', text: 'First-look at new product launches, editorial features, event opportunities and platform partnerships.' },
  { icon: Award, title: 'Brand alignment', text: 'Be associated with a platform that champions African creative infrastructure — a position increasingly valuable to consumers.' }
];

const PARTNERS = [
  { name: 'Arise Magazine', logo: '/partners/partner1.jpeg' },
  { name: 'Waxxes Animation', logo: '/partners/partner2.jpeg' },
  { name: 'WCI Forum', logo: '/partners/partner3.jpeg' },
  { name: 'Golden Scheme Africa', logo: '/partners/golden-scheme-africa.jpg' },
  { name: 'OnTheRice', logo: '/partners/ontherice.svg' },
  { name: 'Golden Harvest', logo: '/partners/golden-harvest.jpg' }
];

const STEPS = [
  { num: '01', title: 'Apply', text: "Tell us about your organization and what kind of partnership you're interested in." },
  { num: '02', title: 'Meet', text: "We'll schedule a call to understand your goals and see if there's a fit." },
  { num: '03', title: 'Propose', text: "We'll send a tailored partnership proposal with scope, deliverables and pricing." },
  { num: '04', title: 'Launch', text: 'Once agreed, we kick off. Most partnerships are live within 4–6 weeks of the first call.' }
];


const BULLETS = [
  'Response within 5 working days',
  'No commitment until we agree a partnership proposal',
  "Every partnership is bespoke — we don't sell one-size-fits-all packages",
  'Dedicated partner manager from the first conversation'
];

const FAQS = [
  {
    q: 'Who can become a partner?',
    a: "Any organization whose mission overlaps with ours — building Africa's creative infrastructure. That includes media companies, brands, institutions, community organizations, technology providers, and cultural organizations. We're not limited to a specific type of partner; if there's mutual value, we're open to exploring it."
  },
  {
    q: 'Is there a minimum commitment?',
    a: 'No fixed minimum — partnerships range from one-off campaigns to multi-year strategic arrangements. Most start with a small pilot or single campaign so both sides can evaluate fit before committing to something larger.'
  },
  {
    q: 'How long does it take to get started?',
    a: 'Most partnerships go live within 4–6 weeks of the first conversation. That time covers the initial meeting, proposal, contracting, and creative/production work. Simpler partnerships (like media syndication) can go live faster.'
  },
  {
    q: 'What does a partnership cost?',
    a: 'It depends entirely on the type of partnership. Media and community partnerships are often barter-based or free. Brand partnerships start from KES 45,000 for a single campaign. Institutional and technology partnerships are priced individually based on scope. You\u2019ll always see the full cost before committing.'
  },
  {
    q: 'Can I be a partner AND an advertiser?',
    a: 'Absolutely — most of our brand partners do both. The Advertise page covers straightforward advertising (banners, featured listings, sponsored articles). The Partners page is for deeper, longer-term collaborative arrangements. Many organizations start as advertisers and evolve into partners.'
  },
  {
    q: 'Do you work with organizations outside East Africa?',
    a: "Yes. While our focus is East Africa, we work with organizations across the continent and internationally — particularly on media distribution, cultural programming, and technology partnerships. Our members are in 14 countries and we're expanding."
  },
  {
    q: "What if I'm not sure which partnership type fits?",
    a: 'That\u2019s fine — select "Not sure — let\u2019s discuss" in the form and describe what you\u2019re trying to achieve. We\u2019ll suggest the right shape once we understand your goals. Many of our best partnerships started without a clear category.'
  }
];

const EMPTY_FORM = {
  name: '', role: '', org: '', email: '', phone: '',
  website: '', type: '', about: '', interest: '', notes: '', agree: false
};

const PartnerPage = () => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(-1);
  const [toast, setToast] = useState({ show: false, msg: '', type: 'info' });
  const toastTimer = useRef(null);

  const showToast = (msg, type = 'info') => {
    clearTimeout(toastTimer.current);
    setToast({ show: true, msg, type });
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 2800);
  };

  // Reveal on scroll
  useEffect(() => {
    const els = document.querySelectorAll('.partners-page .reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((d) => ({ ...d, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors((err) => ({ ...err, [name]: false }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const required = ['name', 'org', 'email', 'type', 'about', 'interest'];
    const next = {};
    required.forEach((key) => {
      if (!formData[key].trim()) next[key] = true;
    });
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) next.email = true;
    if (!formData.agree) next.agree = true;
    setErrors(next);

    if (Object.keys(next).length) {
      showToast('Please complete the highlighted fields.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await partnerService.submitProposal({
        companyName: formData.org,
        contactPerson: formData.role ? `${formData.name} (${formData.role})` : formData.name,
        email: formData.email,
        phone: formData.phone,
        partnershipType: formData.type,
        message: [
          formData.about,
          formData.interest,
          formData.notes,
          formData.website && `Website: ${formData.website}`
        ].filter(Boolean).join('\n\n')
      });
      setSubmitted(true);
      showToast("Enquiry sent. We'll respond within 5 working days.", 'success');
    } catch (error) {
      console.error('Error submitting proposal:', error);
      showToast('Failed to submit. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setErrors({});
    setSubmitted(false);
  };

  const ToastIcon = toast.type === 'error' ? CircleAlert : toast.type === 'success' ? CircleCheck : Info;

  const scrollToId = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="partners-page">
      {/* HERO */}
      <section className="pp-hero">
        <div className="pp-hero-grid">
          <div>
            <div className="pp-hero-eyebrow">Partners</div>
            <h1>Let's build the future of <em>African creativity.</em></h1>
            <p>We partner with brands, organizations and institutions who believe in the power of African stories, creators and communities. Together, we can build something that lasts.</p>
            <div className="pp-hero-cta">
              <button className="pp-dark-btn" onClick={() => scrollToId('apply')}>Become a partner</button>
              <button className="pp-light-btn" onClick={() => scrollToId('types')}>Partnership types</button>
            </div>
          </div>
          <div className="pp-hero-art">
            <div className="pp-tile ta"><img src="/smokies.png" alt="Partnership" /></div>
            <div className="pp-tile tb"><img src="/landing-hero-1.jpeg" alt="Creators" /></div>
            <div className="pp-tile tc"><img src="/landing-hero-2.jpeg" alt="Community" /></div>
          </div>
        </div>
      </section>

      {/* PARTNER TYPES */}
      <section className="section types-section" id="types">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Partnership types</span>
            <h2>Six ways to work with us.</h2>
            <p>Each partnership is designed to create mutual value — not just reach, but real outcomes for both sides.</p>
          </div>
          <div className="types-grid">
            {PARTNER_TYPES.map(({ icon, title, text, tags }) => {
              const Icon = icon;
              return (
              <div className="type-card reveal" key={title}>
                <div className="type-icon"><Icon /></div>
                <h3>{title}</h3>
                <p>{text}</p>
                <div className="type-examples">
                  {tags.map((t) => <span key={t}>{t}</span>)}
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CURRENT PARTNERS */}
      <section className="current-section">
        <div className="wrap">
          <div className="section-head reveal" style={{ textAlign: 'center', marginLeft: 'auto', marginRight: 'auto' }}>
            <span className="eyebrow" style={{ marginLeft: 'auto' }}>Our partners</span>
            <h2>Working with 42+ organizations.</h2>
            <p>From coastal hotels and East African publications to fintech companies and cultural institutions — these are some of the organizations we work with.</p>
          </div>
          <div className="partners-logo-grid reveal">
            {PARTNERS.map((p) => (
              <div className="partner-tile" key={p.name}>
                {p.logo && <img className="pt-logo" src={p.logo} alt={p.name} />}
                <div className="pt-name">{p.name}</div>
                {p.type && <div className="pt-type">{p.type}</div>}
              </div>
            ))}
          </div>
          <p className="partners-note reveal"><strong>Interested in joining them?</strong> We're always open to new partnerships that share our mission of building Africa's creative infrastructure.</p>
        </div>
      </section>

      {/* WHY PARTNER */}
      <section className="section" id="why">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Why partner with us</span>
            <h2>What's in it for you.</h2>
            <p>Every partnership is bespoke, but these are the core benefits almost all of our partners get value from.</p>
          </div>
          <div className="why-grid">
            {WHY_ITEMS.map(({ icon, title, text }) => {
              const Icon = icon;
              return (
              <div className="why-card reveal" key={title}>
                <div className="why-icon"><Icon /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="section process-section">
        <div className="wrap">
          <div className="section-head center reveal">
            <span className="eyebrow">How it works</span>
            <h2>From first conversation to launch.</h2>
            <p>A simple process — most partnerships are up and running within 4–6 weeks.</p>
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

      {/* CASE STUDY */}
      <section className="case-section">
        <div className="wrap">
          <div className="case reveal">
            <div className="case-content">
              <div className="case-tag">Featured partnership</div>
              <h2>How Golden Scheme Africa reached <em>1.4M people</em> through a co-published campaign.</h2>
              <p>A year-long partnership combining sponsored editorial, newsletter placements, an Instagram-driven campaign and priority brand listings on the platform.</p>
              <p>The campaign drove 1,400+ direct enquiries and made Golden Scheme Africa one of the most recognised programmes on Trendorabay.</p>
              <div className="case-quote">"Trendorabay understood something most media companies don't — that African brands need infrastructure, not just reach. The editorial partnership felt like a collaboration, not an ad buy."</div>
              <div className="case-attribution">
                <div className="case-av">GS</div>
                <div>
                  <div className="case-name">Golden Scheme Africa</div>
                  <div className="case-role">Program Team</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* APPLICATION FORM */}
      <section className="apply-section" id="apply">
        <div className="wrap">
          <div className="apply-grid">
            <div className="apply-intro reveal">
              <span className="eyebrow">Become a partner</span>
              <h2 style={{ marginTop: '16px' }}>Let's explore what we could build together.</h2>
              <p>Tell us about your organization and what you're trying to achieve. We'll get back within 5 working days with initial thoughts and a suggested next step.</p>
              <div className="apply-bullets">
                {BULLETS.map((b) => (
                  <div className="apply-bullet" key={b}><CircleCheck /><span>{b}</span></div>
                ))}
              </div>
              <div className="apply-meta">
                <div className="apply-meta-row"><Mail /><a href="mailto:partners@trendorabay.com">partners@trendorabay.com</a></div>
                <div className="apply-meta-row"><Clock />Response within 5 working days</div>
                <div className="apply-meta-row"><MapPin />Ruiru, Kenya · Mon–Fri, 9am–6pm EAT</div>
              </div>
            </div>

            <div className="apply-card reveal">
              {!submitted ? (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="form-grid">
                    <div className={`field${errors.name ? ' error' : ''}`}>
                      <label>Your name <span className="req">*</span></label>
                      <input type="text" name="name" placeholder="Full name" value={formData.name} onChange={handleChange} />
                      <div className="err-msg">Please enter your name.</div>
                    </div>
                    <div className="field">
                      <label>Role / title</label>
                      <input type="text" name="role" placeholder="e.g. Head of Marketing" value={formData.role} onChange={handleChange} />
                    </div>
                    <div className={`field full${errors.org ? ' error' : ''}`}>
                      <label>Organization <span className="req">*</span></label>
                      <input type="text" name="org" placeholder="Company, institution or organization name" value={formData.org} onChange={handleChange} />
                      <div className="err-msg">Please enter your organization.</div>
                    </div>
                    <div className={`field${errors.email ? ' error' : ''}`}>
                      <label>Email <span className="req">*</span></label>
                      <input type="email" name="email" placeholder="you@company.com" value={formData.email} onChange={handleChange} />
                      <div className="err-msg">Please enter a valid email.</div>
                    </div>
                    <div className="field">
                      <label>Phone number</label>
                      <input type="tel" name="phone" placeholder="+254 ..." value={formData.phone} onChange={handleChange} />
                    </div>
                    <div className="field">
                      <label>Website</label>
                      <input type="text" name="website" placeholder="company.com" value={formData.website} onChange={handleChange} />
                    </div>
                    <div className={`field${errors.type ? ' error' : ''}`}>
                      <label>Partner type <span className="req">*</span></label>
                      <select name="type" value={formData.type} onChange={handleChange}>
                        <option value="">Select a type</option>
                        <option>Media partner</option>
                        <option>Brand partner</option>
                        <option>Institutional partner</option>
                        <option>Community partner</option>
                        <option>Technology partner</option>
                        <option>Cultural partner</option>
                        <option>Not sure — let's discuss</option>
                      </select>
                      <div className="err-msg">Please select a partner type.</div>
                    </div>
                    <div className={`field full${errors.about ? ' error' : ''}`}>
                      <label>About your organization <span className="req">*</span></label>
                      <textarea name="about" rows="3" placeholder="What does your organization do, and who do you serve?" value={formData.about} onChange={handleChange}></textarea>
                      <div className="err-msg">Please tell us about your organization.</div>
                    </div>
                    <div className={`field full${errors.interest ? ' error' : ''}`}>
                      <label>What kind of partnership interests you? <span className="req">*</span></label>
                      <textarea name="interest" rows="3" placeholder="What are you trying to achieve? What would a good partnership look like for you?" value={formData.interest} onChange={handleChange}></textarea>
                      <div className="err-msg">Please tell us what you're looking for.</div>
                    </div>
                    <div className="field full">
                      <label>Anything else we should know? <span className="opt">(optional)</span></label>
                      <textarea name="notes" rows="2" placeholder="Timeline, budget range, specific ideas or constraints." value={formData.notes} onChange={handleChange}></textarea>
                    </div>
                    <div className={`field full${errors.agree ? ' error' : ''}`}>
                      <label className="checkbox-row">
                        <input type="checkbox" name="agree" checked={formData.agree} onChange={handleChange} />
                        <span className="checkbox-box"></span>
                        <span className="checkbox-label">I confirm the information above is accurate and I have authority to represent my organization in this enquiry.</span>
                      </label>
                      <div className="err-msg">Please confirm before submitting.</div>
                    </div>
                    <div className="form-submit">
                      <button type="submit" className="btn btn-solid" disabled={isSubmitting}>
                        <Send /> {isSubmitting ? 'Sending...' : 'Submit enquiry'}
                      </button>
                    </div>
                    <div className="form-note">We'll respond within 5 working days. By submitting you agree to our privacy policy.</div>
                  </div>
                </form>
              ) : (
                <div className="form-success">
                  <div className="form-success-icon"><Check /></div>
                  <h3>Enquiry received — thank you.</h3>
                  <p>Our partnerships team will review your enquiry and respond within 5 working days with next steps.</p>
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
            {FAQS.map((f, i) => (
              <div className={`faq-item${openFaq === i ? ' open' : ''}`} key={f.q}>
                <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  {f.q}
                  <span className="faq-toggle"><Plus /></span>
                </button>
                <div className="faq-a"><div className="faq-a-inner">{f.a}</div></div>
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
              <h2>Let's build something <em>worth doing.</em></h2>
              <p>If your mission overlaps with ours, we want to hear from you. Tell us what you're working on and we'll find a way to build together.</p>
            </div>
            <div className="cta-actions">
              <a href="#apply" className="btn btn-accent btn-lg">
                Become a partner <ArrowRight />
              </a>
              <a href="mailto:partners@trendorabay.com" className="btn btn-outline btn-lg">Email the team</a>
            </div>
          </div>
        </div>
      </section>

      {/* TOAST */}
      <div className={`toast${toast.show ? ` show ${toast.type}` : ''}`} role="status" aria-live="polite">
        <ToastIcon /><span>{toast.msg}</span>
      </div>
    </main>
  );
};

export default PartnerPage;
