import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Banknote, PenTool, BadgeCheck, Globe2, Sparkles,
  Palette, Briefcase, Compass, BookOpen, Cpu, Leaf,
  CheckCircle2, Mail, Clock, MapPin, Send, Check, Plus,
  ArrowRight, AlertCircle, Info
} from 'lucide-react';
import writeApplicationService from '../../services/writeApplicationService';
import './WritersPage.css';

const WHY = [
  { icon: Users, title: 'Reach a real audience', text: "Your work reaches 18,000+ engaged readers across 14 African countries — people who care about culture, business and craft." },
  { icon: Banknote, title: 'Get paid fairly', text: 'Transparent per-piece rates, paid within 14 days of publication. No exposure-only offers, no unpaid trials.' },
  { icon: PenTool, title: 'Work with real editors', text: "Every piece goes through a proper edit. You'll get structural and line-level feedback before it publishes." },
  { icon: BadgeCheck, title: 'Build your byline', text: 'Full author bio, headshot and links to your social profiles on every piece you publish with us.' },
  { icon: Globe2, title: 'Flexible and remote', text: 'Write from anywhere. Pitch whenever. We care about the quality of your ideas, not your time zone.' },
  { icon: Sparkles, title: 'Grow with us', text: 'Regular contributors get first-look at commissions, higher rates and invitations to editorial planning.' },
];

const TOPICS = [
  { icon: Palette, title: 'Creators & craft', text: 'The designers, artists, musicians and makers changing how Africa is seen — and how it sees itself.', tags: ['Profiles', 'Studio visits', 'Interviews'] },
  { icon: Briefcase, title: 'Business & entrepreneurship', text: 'Founders building companies that matter, new business models, and the money moving across the continent.', tags: ['Company profiles', 'Founder interviews', 'Market analysis'] },
  { icon: Compass, title: 'Travel & place', text: 'Deeply reported pieces about cities, regions and cultures — not travel guides, but portraits of places.', tags: ['City essays', 'Region profiles', 'Photo essays'] },
  { icon: BookOpen, title: 'Culture & identity', text: 'Language, food, fashion, film and the ways African identity is shifting and being redefined.', tags: ['Essays', 'Reviews', 'Criticism'] },
  { icon: Cpu, title: 'Technology & innovation', text: "The builders, ideas and infrastructure shaping Africa's digital future — beyond the hype cycle.", tags: ['Product deep-dives', 'Founder interviews', 'Analysis'] },
  { icon: Leaf, title: 'Food & design', text: 'Chefs, architects and makers working with material, tradition and place — the hands behind the work.', tags: ['Profiles', 'Essays', 'Recipe + story'] },
];

const INTERESTS = TOPICS.map(t => t.title);

const STEPS = [
  { num: '01', title: 'Apply to write', text: "Fill in the form below. Tell us about yourself, your background and what you'd bring to the platform." },
  { num: '02', title: 'We respond', text: "You'll hear back within 5 working days. Approved writers get access to pitch specific stories." },
  { num: '03', title: 'Write & edit', text: "File your draft and work with our editor through revisions. We don't rush this stage." },
  { num: '04', title: 'Publish & get paid', text: 'Your piece goes live and payment lands within 14 days. You keep your byline.' },
];

const FAQS = [
  { q: 'Do I need to be an experienced writer?', a: 'No. We commission first-time writers alongside experienced journalists. What matters is the strength of your ideas and the quality of your writing — not the length of your CV. Some of our best pieces have come from contributors publishing for the first time.' },
  { q: 'How long should the application be?', a: 'The pitch section — "Why write for Trendorabay?" — has a 500-character limit. Keep it focused on what you\'d bring to the platform and why you\'re a fit. The rest of the application is short, factual information.' },
  { q: 'Do I pitch a specific story in the application?', a: "No — the application is about you as a writer. Once approved, you'll be invited to pitch specific story ideas directly to our editors. That's a much better workflow because you'll know our editorial calendar and what we're actively looking for." },
  { q: 'What happens if my application is accepted?', a: "You'll receive a welcome email with a writer's brief, our editorial guidelines, and access to our pitching system. From there, you can pitch story ideas directly to the editorial team." },
  { q: 'Do you accept already-published pieces?', a: "Generally no — we commission original work that hasn't appeared elsewhere, including on personal blogs and Medium. If you've published something previously that you think deserves a second life on Trendorabay, get in touch and we can discuss." },
  { q: 'Do you accept AI-assisted writing?', a: "We don't publish AI-generated copy. If you use AI tools for research or editing assistance, that's fine — but the reporting, thinking and writing need to be yours. We ask contributors to be transparent about AI use at the application stage." },
  { q: 'What if my application is rejected?', a: "You'll usually get a short note explaining why. Most rejections are about fit or timing rather than quality — we keep strong applications on file and often come back to them months later. You're always welcome to apply again." },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const WritersPage = () => {
  const [openFaq, setOpenFaq] = useState(-1);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState({ show: false, type: 'info', message: '' });
  const [counts, setCounts] = useState({ bio: 0, why: 0 });
  const [submitting, setSubmitting] = useState(false);
  const toastTimer = useRef(null);

  const showToast = (message, type = 'info') => {
    clearTimeout(toastTimer.current);
    setToast({ show: true, type, message });
    toastTimer.current = setTimeout(() => setToast(t => ({ ...t, show: false })), 2800);
  };

  useEffect(() => {
    const els = document.querySelectorAll('.writers-page .reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [submitted]);

  const submitApplication = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const form = e.target;
    const data = Object.fromEntries(new FormData(form).entries());
    const interests = new FormData(form).getAll('interests');
    const errs = {};

    ['name', 'email', 'phone', 'location', 'bio', 'experience', 'why'].forEach(name => {
      const v = (data[name] || '').trim();
      if (!v || (name === 'email' && !EMAIL_RE.test(v))) errs[name] = true;
    });
    if (interests.length === 0) errs.interests = true;
    if (!data.agree) errs.agree = true;

    setErrors(errs);
    if (Object.keys(errs).length) {
      showToast('Please complete the highlighted fields.', 'error');
      const firstErr = form.querySelector('.field.error input, .field.error select, .field.error textarea');
      if (firstErr) firstErr.focus();
      return;
    }

    const socialMediaLinks = {
      twitter: (data.twitter || '').trim(),
      instagram: (data.instagram || '').trim(),
      linkedin: (data.linkedin || '').trim(),
      website: (data.website || '').trim()
    };
    Object.keys(socialMediaLinks).forEach(k => { if (!socialMediaLinks[k]) delete socialMediaLinks[k]; });

    setSubmitting(true);
    try {
      const res = await writeApplicationService.submitApplication({
        fullName: data.name.trim(),
        email: data.email.trim(),
        phoneNumber: (data.phone || '').trim() || undefined,
        location: data.location.trim(),
        shortBio: data.bio.trim(),
        areasOfInterest: interests,
        writingExperience: data.experience.trim(),
        portfolioUrl: (data.portfolio || '').trim() || undefined,
        socialMediaLinks: Object.keys(socialMediaLinks).length ? socialMediaLinks : undefined,
        writingSampleUrl: (data.sample || '').trim() || undefined,
        whyWriteForTrendorabay: data.why.trim(),
        agreeToGuidelines: !!data.agree
      });
      if (res.success) {
        setSubmitted(true);
        showToast("Application received. We'll respond within 5 working days.", 'success');
      } else {
        showToast(res.error || 'Failed to submit application. Please try again.', 'error');
      }
    } catch (error) {
      showToast(error.response?.data?.error || 'Failed to submit application. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const counterClass = (len, max) => `counter${len >= max ? ' max' : len >= max * 0.9 ? ' near' : ''}`;
  const fieldClass = (name, extra = '') => `field${extra ? ' ' + extra : ''}${errors[name] ? ' error' : ''}`;
  const ToastIcon = toast.type === 'error' ? AlertCircle : toast.type === 'success' ? CheckCircle2 : Info;

  return (
    <main className="writers-page">
      {/* HERO */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <span className="eyebrow">Write for Trendorabay</span>
            <h1>Tell the stories <em>Africa needs to hear.</em></h1>
            <p>Pitch your ideas to Africa's first digital magazine with street vibe. Work with real editors, reach a real audience across the continent, and get paid fairly for your work.</p>
            <div className="hero-cta">
              <a href="#apply" className="dark-btn">Apply to write</a>
              <a href="#topics" className="light-btn">What we publish</a>
              <Link to="/magazines" className="light-btn">Read the magazine</Link>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta"><img src="/landing-hero-3.jpeg" alt="African fashion" /></div>
            <div className="tile tb"><img src="/landing-hero-1.jpeg" alt="African street" /></div>
            <div className="tile tc"><img src="/landing-hero-2.jpeg" alt="African art" /></div>
          </div>
        </div>
      </section>

      {/* WHY WRITE */}
      <section className="section" id="why">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">Why write for us</span>
            <h2>A home for serious African storytelling.</h2>
            <p>We're not a content mill. We work closely with every contributor, pay fairly, and give your work the platform and audience it deserves.</p>
          </div>
          <div className="why-grid">
            {WHY.map((c) => (
              <div className="why-card reveal" key={c.title}>
                <div className="why-icon"><c.icon /></div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TOPICS */}
      <section className="section topics-section" id="topics">
        <div className="wrap">
          <div className="section-head reveal">
            <span className="eyebrow">What we publish</span>
            <h2>The subjects we're obsessed with.</h2>
            <p>We publish reported features, profiles, essays and interviews across six main areas. Within each, we're looking for pieces with a real point of view — not just information.</p>
          </div>
          <div className="topics-grid">
            {TOPICS.map((t) => (
              <div className="topic-card reveal" key={t.title}>
                <div className="topic-icon"><t.icon /></div>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
                <div className="topic-examples">
                  {t.tags.map(tag => <span key={tag}>{tag}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section" id="how">
        <div className="wrap">
          <div className="section-head center reveal">
            <span className="eyebrow">How it works</span>
            <h2>From application to publication.</h2>
            <p>A simple process — most applications get a decision within 5 working days.</p>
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

      {/* APPLICATION FORM */}
      <section className="pitch-section" id="apply">
        <div className="wrap">
          <div className="pitch-grid">
            <div className="pitch-intro reveal">
              <span className="eyebrow">Apply to write</span>
              <h2 style={{ marginTop: '16px' }}>Think you should be writing for us?</h2>
              <p>Fill in the form and our editorial team will read your application personally. We respond to every one within 5 working days.</p>
              <div className="pitch-bullets">
                <div className="pitch-bullet"><CheckCircle2 /><span>Every application is read by a real editor</span></div>
                <div className="pitch-bullet"><CheckCircle2 /><span>Response within 5 working days</span></div>
                <div className="pitch-bullet"><CheckCircle2 /><span>Paid on publication — no unpaid trials</span></div>
                <div className="pitch-bullet"><CheckCircle2 /><span>Approved writers can pitch story ideas directly</span></div>
              </div>
              <div className="pitch-meta">
                <div className="pitch-meta-row"><Mail /><a href="mailto:editorial@trendorabay.com">editorial@trendorabay.com</a></div>
                <div className="pitch-meta-row"><Clock />We respond within 5 working days</div>
                <div className="pitch-meta-row"><MapPin />Mombasa, Kenya · Mon–Fri, 9am–6pm EAT</div>
              </div>
            </div>

            <div className="pitch-card reveal">
              {!submitted ? (
                <form id="applyForm" onSubmit={submitApplication} noValidate>
                  {/* Personal details */}
                  <div className="form-group">
                    <div className="form-group-head">
                      <h4>Personal details</h4>
                      <p>Who you are, and how we reach you.</p>
                    </div>
                    <div className="form-grid">
                      <div className={fieldClass('name')}>
                        <label>Full name <span className="req">*</span></label>
                        <input type="text" name="name" placeholder="Your name" />
                        <div className="err-msg">Please enter your name.</div>
                      </div>
                      <div className={fieldClass('email')}>
                        <label>Email <span className="req">*</span></label>
                        <input type="email" name="email" placeholder="you@example.com" />
                        <div className="err-msg">Please enter a valid email.</div>
                      </div>
                      <div className={fieldClass('phone')}>
                        <label>Phone number <span className="req">*</span></label>
                        <input type="tel" name="phone" placeholder="+254 ..." />
                        <div className="err-msg">Please enter your phone number.</div>
                      </div>
                      <div className={fieldClass('location')}>
                        <label>Location <span className="req">*</span></label>
                        <input type="text" name="location" placeholder="City, Country" />
                        <div className="err-msg">Please enter your location.</div>
                      </div>
                      <div className={fieldClass('bio', 'full')}>
                        <label>Short bio <span className="req">*</span></label>
                        <textarea name="bio" rows="3" maxLength="300" placeholder="A short introduction about yourself" onChange={e => setCounts(c => ({ ...c, bio: e.target.value.length }))}></textarea>
                        <div className="field-meta">
                          <span className="hint">Max 300 characters.</span>
                          <span className={counterClass(counts.bio, 300)}>{counts.bio} / 300</span>
                        </div>
                        <div className="err-msg">Please tell us a bit about yourself.</div>
                      </div>
                    </div>
                  </div>

                  {/* Writing background */}
                  <div className="form-group">
                    <div className="form-group-head">
                      <h4>Writing background</h4>
                      <p>What you write, and where we can see your work.</p>
                    </div>
                    <div className="form-grid">
                      <div className={fieldClass('interests', 'full interest-field')}>
                        <label>Areas of interest <span className="req">*</span></label>
                        <div className="chips">
                          {INTERESTS.map(i => (
                            <label className="chip" key={i}>
                              <input type="checkbox" name="interests" value={i} />
                              <span>{i}</span>
                            </label>
                          ))}
                        </div>
                        <div className="hint">Select as many as you like.</div>
                        <div className="err-msg">Please select at least one area.</div>
                      </div>
                      <div className={fieldClass('experience', 'full')}>
                        <label>Writing experience <span className="req">*</span></label>
                        <textarea name="experience" rows="3" placeholder="Tell us about your writing background — publications, years of experience, notable pieces, etc."></textarea>
                        <div className="err-msg">Please share your writing experience.</div>
                      </div>
                      <div className="field">
                        <label>Portfolio URL <span className="opt">(optional)</span></label>
                        <input type="text" name="portfolio" placeholder="https://yourportfolio.com" />
                      </div>
                      <div className="field">
                        <label>Writing sample URL <span className="opt">(optional)</span></label>
                        <input type="text" name="sample" placeholder="https://link-to-a-sample-piece" />
                      </div>
                    </div>
                  </div>

                  {/* Online presence */}
                  <div className="form-group">
                    <div className="form-group-head">
                      <h4>Online presence</h4>
                      <p>Optional — helps us get a feel for your work and voice.</p>
                    </div>
                    <div className="form-grid">
                      <div className="field">
                        <label>Twitter / X <span className="opt">(optional)</span></label>
                        <input type="text" name="twitter" placeholder="https://x.com/yourhandle" />
                      </div>
                      <div className="field">
                        <label>Instagram <span className="opt">(optional)</span></label>
                        <input type="text" name="instagram" placeholder="https://instagram.com/yourhandle" />
                      </div>
                      <div className="field">
                        <label>LinkedIn <span className="opt">(optional)</span></label>
                        <input type="text" name="linkedin" placeholder="https://linkedin.com/in/yourhandle" />
                      </div>
                      <div className="field">
                        <label>Personal website <span className="opt">(optional)</span></label>
                        <input type="text" name="website" placeholder="https://yourwebsite.com" />
                      </div>
                    </div>
                  </div>

                  {/* Your pitch */}
                  <div className="form-group">
                    <div className="form-group-head">
                      <h4>Your pitch</h4>
                      <p>The most important part — make it count.</p>
                    </div>
                    <div className="form-grid">
                      <div className={fieldClass('why', 'full')}>
                        <label>Why write for Trendorabay? <span className="req">*</span></label>
                        <textarea name="why" rows="5" maxLength="500" placeholder="Tell us why you want to write for Trendorabay and what you'd bring to the platform." onChange={e => setCounts(c => ({ ...c, why: e.target.value.length }))}></textarea>
                        <div className="field-meta">
                          <span className="hint">Max 500 characters. Be specific — we read every application.</span>
                          <span className={counterClass(counts.why, 500)}>{counts.why} / 500</span>
                        </div>
                        <div className="err-msg">Please tell us why you want to write for Trendorabay.</div>
                      </div>
                    </div>
                  </div>

                  {/* Agreement */}
                  <div className={fieldClass('agree')} id="agreeField">
                    <label className="checkbox-row">
                      <input type="checkbox" name="agree" />
                      <span className="checkbox-box"></span>
                      <span className="checkbox-label">I confirm the information above is accurate and I agree to the <a href="#" onClick={e => { e.preventDefault(); showToast('Writer guidelines — demo link.', 'info'); }}>Trendorabay Writer Guidelines</a>.</span>
                    </label>
                    <div className="err-msg">You must agree to the guidelines to continue.</div>
                  </div>

                  <div className="form-submit" style={{ marginTop: '22px' }}>
                    <button type="submit" className="btn btn-solid btn-lg" disabled={submitting}>
                      <Send /> {submitting ? 'Submitting…' : 'Submit application'}
                    </button>
                  </div>
                  <div className="form-note">We review every application personally. Expect to hear from us within 5 working days.</div>
                </form>
              ) : (
                <div className="form-success">
                  <div className="form-success-icon"><Check /></div>
                  <h3>Application received — thank you.</h3>
                  <p>Our editorial team will read your application personally and respond within 5 working days. Check your inbox.</p>
                  <button className="btn btn-outline" onClick={() => { setSubmitted(false); setErrors({}); setCounts({ bio: 0, why: 0 }); }}>Submit another application</button>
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
                <div className="faq-a" style={{ maxHeight: openFaq === i ? '500px' : '0' }}>
                  <div className="faq-a-inner">{f.a}</div>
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
              <h2>Ready to write for <em>Trendorabay?</em></h2>
              <p>Send us your application and our editorial team will get back to you within 5 working days.</p>
            </div>
            <div className="cta-actions">
              <a href="#apply" className="btn btn-accent btn-lg">Apply to write <ArrowRight /></a>
              <a href="mailto:editorial@trendorabay.com" className="btn btn-outline btn-lg">Email the editors</a>
            </div>
          </div>
        </div>
      </section>

      <div className={`toast${toast.show ? ' show' : ''} ${toast.type}`} role="status" aria-live="polite">
        <ToastIcon /><span>{toast.message}</span>
      </div>
    </main>
  );
};

export default WritersPage;
