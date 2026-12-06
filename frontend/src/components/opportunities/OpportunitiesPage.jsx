import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import opportunityService from '../../services/opportunityService';
import OpportunitiesPageSkeleton from './OpportunitiesPageSkeleton';
import './OpportunitiesPage.css';

const OpportunitiesPage = () => {
  const navigate = useNavigate();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState('all');
  const [saved, setSaved] = useState(new Set());
  const [toast, setToast] = useState({ show: false, message: '' });
  const [showPostModal, setShowPostModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const startTime = Date.now();
      try {
        const oppResponse = await opportunityService.getOpportunities({ limit: 50 });
        setOpportunities(oppResponse.data || []);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        setOpportunities([]);
      } finally {
        const elapsed = Date.now() - startTime;
        const remainingTime = Math.max(0, 800 - elapsed);
        setTimeout(() => setLoading(false), remainingTime);
      }
    };

    fetchData();
  }, []);

  const showToast = (msg) => {
    setToast({ show: true, message: msg });
    setTimeout(() => setToast({ show: false, message: '' }), 2800);
  };

  const toggleSave = (id) => {
    const newSaved = new Set(saved);
    if (newSaved.has(id)) {
      newSaved.delete(id);
      showToast('Removed from saved');
    } else {
      newSaved.add(id);
      showToast('Saved opportunity');
    }
    setSaved(newSaved);
  };

  const getTypeClass = (type) => {
    const typeLower = type?.toLowerCase() || '';
    if (typeLower === 'freelance') return 'accent';
    if (typeLower === 'job' || typeLower === 'jobs') return 'blue';
    if (typeLower === 'grant' || typeLower === 'grants') return 'green';
    if (typeLower === 'competition' || typeLower === 'competitions') return 'amber';
    if (typeLower === 'residency' || typeLower === 'residencies') return 'plum';
    if (typeLower === 'collaboration' || typeLower === 'collaborations') return 'grey';
    if (typeLower === 'mentorship' || typeLower === 'mentorships') return 'teal';
    return 'grey';
  };

  const daysAgo = (dateStr) => {
    if (!dateStr) return 0;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 0;
    return Math.max(0, Math.floor((Date.now() - d.getTime()) / 86400000));
  };

  const daysUntil = (dateStr) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    return Math.ceil((d.getTime() - Date.now()) / 86400000);
  };

  const getDeadlineClass = (days) => {
    if (days <= 5) return 'urgent';
    if (days <= 10) return 'soon';
    return 'normal';
  };

  const getDeadlineBadge = (days) => {
    if (days === null) return <span className="deadline normal">No deadline</span>;
    if (days <= 0) return <span className="deadline urgent">Closed</span>;
    if (days <= 5) return <span className="deadline urgent">Closing in {days}d</span>;
    if (days <= 10) return <span className="deadline soon">{days} days left</span>;
    return <span className="deadline normal">{days} days left</span>;
  };

  const getPostedText = (days) => {
    if (days === 0) return 'today';
    if (days === 1) return '1 day ago';
    return `${days} days ago`;
  };

  const getSkills = (opp) => {
    const raw = opp.skills || opp.tags;
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'string' && raw) return raw.split(',').map(t => t.trim()).filter(Boolean);
    return [];
  };

  const getFilteredOpportunities = () => {
    return opportunities.filter(o => {
      const type = o.work_type || o.opportunity_type || o.category || '';
      return activeType === 'all' || type.toLowerCase() === activeType.toLowerCase();
    });
  };

  const handleOppClick = (opp) => {
    navigate(`/opportunities/${opp.id}`);
  };

  const filtered = getFilteredOpportunities();
  const featured = filtered.filter(o => o.featured).slice(0, 3);

  if (loading) {
    return <OpportunitiesPageSkeleton />;
  }

  return (
    <div className="opportunities-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">Opportunities · Africa</div>
            <h1>Find your next <em>big break.</em></h1>
            <p>Client briefs, jobs, freelance retainers, grants, competitions, residencies, collaborations and mentorships — curated for Africa's creative community. Apply, get shortlisted, get funded.</p>
            <div className="hero-cta">
              <button className="dark-btn" onClick={() => document.getElementById('browse').scrollIntoView({ behavior: 'smooth' })}>Browse Opportunities</button>
              <button className="light-btn" onClick={() => setShowPostModal(true)}>Post an Opportunity</button>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta"><img src="/hero.jpeg" alt="African fashion" /></div>
            <div className="tile tb"><img src="/road.jpeg" alt="Creator" /></div>
            <div className="tile tc"><img src="/hero2.jpeg" alt="Art" /></div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="section" id="featured">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Featured</span>
              <h2 style={{marginTop: '11px'}}>Opportunities to Watch</h2>
              <p>Hand-picked, high-value opportunities with deadlines approaching — grants, competitions and roles worth applying for.</p>
            </div>
          </div>
          <div className="featured-grid">
            {featured.map((opp, index) => {
              const postedDays = daysAgo(opp.created_at || opp.posted_at || opp.application_open_date);
              const deadlineDays = daysUntil(opp.deadline || opp.expires_at || opp.application_deadline);
              const applicants = opp.applicants ?? opp.application_count;
              return (
              <article key={index} className="opcard featured" onClick={() => handleOppClick(opp)}>
                <div className="op-top">
                  <div className={`blogo bl-${(index % 8) + 1}`}>{opp.organization_name?.substring(0, 2).toUpperCase() || 'OR'}</div>
                  <div className="op-org">
                    <div className="op-org-name">{opp.organization_name} <svg className="tick" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg></div>
                    <div className="op-org-meta">Posted {getPostedText(postedDays)}</div>
                  </div>
                  {getDeadlineBadge(deadlineDays)}
                </div>
                <div className="op-badges">
                  <span className={`cat-badge ${getTypeClass(opp.work_type || opp.opportunity_type || opp.category)}`}>{opp.work_type || opp.opportunity_type || opp.category || 'Opportunity'}</span>
                  {opp.remote === 1 && <span className="mini-badge remote">Remote</span>}
                  {postedDays <= 2 && <span className="mini-badge new">New</span>}
                </div>
                <h3 className="op-title">{opp.title}</h3>
                <div className="op-loc">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s7-6.1 7-11a7 7 0 10-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
                  {opp.location || 'Remote'}
                  {applicants != null && (
                    <>
                      <span className="dot"></span>
                      {applicants} applied
                    </>
                  )}
                </div>
                <p className="op-desc">{opp.short_description || opp.description}</p>
                {getSkills(opp).length > 0 && (
                  <div className="op-skills">
                    {getSkills(opp).slice(0, 3).map((skill, i) => (
                      <span key={i} className="tag">{skill}</span>
                    ))}
                  </div>
                )}
                <div className="op-foot">
                  <div className="op-budget">
                    <small>Budget / Prize</small>
                    <strong>{opp.salary || 'Competitive'}</strong>
                  </div>
                  <div className="op-actions">
                    <button 
                      className={`save-btn ${saved.has(opp.id) ? 'saved' : ''}`}
                      onClick={(e) => { e.stopPropagation(); toggleSave(opp.id); }}
                      aria-label="Save"
                    >
                      <svg viewBox="0 0 24 24" fill={saved.has(opp.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>
                    </button>
                    <button className="btn btn-solid btn-sm" onClick={(e) => { e.stopPropagation(); showToast('Apply: ' + opp.title); }}>Apply</button>
                  </div>
                </div>
              </article>
            )})}
          </div>
        </div>
      </section>

      {/* Browse All */}
      <section className="section alt" id="browse">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">All Opportunities</span>
              <h2 style={{marginTop: '11px'}}>Browse Everything</h2>
              <p>Filter by type, location, remote availability and urgency. Every opportunity shows its deadline, budget and requirements up front.</p>
            </div>
          </div>

          <div className="chips">
            <span className="chip-label">Type</span>
            <button className={`chip ${activeType === 'all' ? 'active' : ''}`} onClick={() => setActiveType('all')}>All</button>
            <button className={`chip ${activeType === 'freelance' ? 'active' : ''}`} onClick={() => setActiveType('freelance')}><span className="dot accent"></span>Freelance</button>
            <button className={`chip ${activeType === 'job' ? 'active' : ''}`} onClick={() => setActiveType('job')}><span className="dot blue"></span>Jobs</button>
            <button className={`chip ${activeType === 'grant' ? 'active' : ''}`} onClick={() => setActiveType('grant')}><span className="dot green"></span>Grants</button>
            <button className={`chip ${activeType === 'competition' ? 'active' : ''}`} onClick={() => setActiveType('competition')}><span className="dot amber"></span>Competitions</button>
            <button className={`chip ${activeType === 'residency' ? 'active' : ''}`} onClick={() => setActiveType('residency')}><span className="dot plum"></span>Residencies</button>
            <button className={`chip ${activeType === 'collaboration' ? 'active' : ''}`} onClick={() => setActiveType('collaboration')}><span className="dot grey"></span>Collaborations</button>
            <button className={`chip ${activeType === 'mentorship' ? 'active' : ''}`} onClick={() => setActiveType('mentorship')}><span className="dot teal"></span>Mentorships</button>
          </div>

          <div className="filter-bar">
            <div className="field">
              <label>Search</label>
              <input type="text" placeholder="Title, org, skill or keyword" />
            </div>
            <div className="field">
              <label>Location</label>
              <select>
                <option value="all">Anywhere</option>
                <option>Nairobi</option>
                <option>Lagos</option>
                <option>Accra</option>
              </select>
            </div>
            <div className="field">
              <label>Deadline</label>
              <select>
                <option value="all">Any deadline</option>
                <option value="urgent">Closing in 5 days</option>
                <option value="week">Closing in 7 days</option>
                <option value="month">Closing in 30 days</option>
              </select>
            </div>
            <div className="field">
              <label>Sort by</label>
              <select>
                <option value="deadline">Deadline: Soonest</option>
                <option value="newest">Newest</option>
                <option value="budget">Highest budget</option>
                <option value="applicants">Fewest applicants</option>
              </select>
            </div>
            <button className="btn btn-outline">Reset</button>
          </div>

          <div className="filter-toggles">
            <label className="switch">
              <input type="checkbox" />
              <span className="track"></span>
              Remote only
            </label>
            <label className="switch">
              <input type="checkbox" />
              <span className="track"></span>
              Featured only
            </label>
            <label className="switch">
              <input type="checkbox" />
              <span className="track"></span>
              Verified orgs only
            </label>
          </div>

          <div className="results-head">
            <p><b>{filtered.length}</b> opportunities found</p>
          </div>

          <div className="opp-grid">
            {filtered.map((opp, index) => {
              const postedDays = daysAgo(opp.created_at || opp.posted_at || opp.application_open_date);
              const deadlineDays = daysUntil(opp.deadline || opp.expires_at || opp.application_deadline);
              const applicants = opp.applicants ?? opp.application_count;
              return (
              <article key={index} className="opcard" onClick={() => handleOppClick(opp)}>
                <div className="op-top">
                  <div className={`blogo bl-${(index % 8) + 1}`}>{opp.organization_name?.substring(0, 2).toUpperCase() || 'OR'}</div>
                  <div className="op-org">
                    <div className="op-org-name">{opp.organization_name} {opp.verified && <svg className="tick" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>}</div>
                    <div className="op-org-meta">Posted {getPostedText(postedDays)}</div>
                  </div>
                  {getDeadlineBadge(deadlineDays)}
                </div>
                <div className="op-badges">
                  <span className={`cat-badge ${getTypeClass(opp.work_type || opp.opportunity_type || opp.category)}`}>{opp.work_type || opp.opportunity_type || opp.category || 'Opportunity'}</span>
                  {opp.remote === 1 && <span className="mini-badge remote">Remote</span>}
                  {postedDays <= 2 && <span className="mini-badge new">New</span>}
                </div>
                <h3 className="op-title">{opp.title}</h3>
                <div className="op-loc">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s7-6.1 7-11a7 7 0 10-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
                  {opp.location || 'Remote'}
                  {applicants != null && (
                    <>
                      <span className="dot"></span>
                      {applicants} applied
                    </>
                  )}
                </div>
                <p className="op-desc">{opp.short_description || opp.description}</p>
                {getSkills(opp).length > 0 && (
                  <div className="op-skills">
                    {getSkills(opp).slice(0, 3).map((skill, i) => (
                      <span key={i} className="tag">{skill}</span>
                    ))}
                  </div>
                )}
                <div className="op-foot">
                  <div className="op-budget">
                    <small>Budget / Prize</small>
                    <strong>{opp.salary || 'Competitive'}</strong>
                  </div>
                  <div className="op-actions">
                    <button 
                      className={`save-btn ${saved.has(opp.id) ? 'saved' : ''}`}
                      onClick={(e) => { e.stopPropagation(); toggleSave(opp.id); }}
                      aria-label="Save"
                    >
                      <svg viewBox="0 0 24 24" fill={saved.has(opp.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>
                    </button>
                    <button className="btn btn-solid btn-sm" onClick={(e) => { e.stopPropagation(); showToast('Apply: ' + opp.title); }}>Apply</button>
                  </div>
                </div>
              </article>
            )})}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section" id="how">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">How It Works</span>
              <h2 style={{marginTop: '11px'}}>From Discovery to Offer</h2>
              <p>Three steps from browsing to getting the yes — with your portfolio doing the talking.</p>
            </div>
          </div>
          <div className="steps">
            <div className="step">
              <div className="step-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
              </div>
              <h4>Discover</h4>
              <p>Filter by type, location and deadline. Every listing shows the budget, requirements and how many people have applied.</p>
            </div>
            <div className="step">
              <div className="step-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M9 15l2 2 4-4"/></svg>
              </div>
              <h4>Apply</h4>
              <p>Apply with your Trendorabay portfolio. No CV uploads, no re-typing your experience — your work speaks first.</p>
            </div>
            <div className="step">
              <div className="step-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
              </div>
              <h4>Get shortlisted</h4>
              <p>Track your applications, respond to messages and get offers — all in one place. No commission on hires.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Post CTA */}
      <section className="section alt" id="post">
        <div className="wrap">
          <div className="post-cta">
            <div>
              <span className="eyebrow">For Organizations</span>
              <h2 style={{marginTop: '11px'}}>Post an Opportunity. Reach Africa's Best Creatives.</h2>
              <p>Whether you're hiring, commissioning, funding or collaborating — publish an opportunity on Trendorabay and reach thousands of vetted creators across the continent.</p>
              <div className="post-actions">
                <button className="btn btn-solid btn-lg" onClick={() => setShowPostModal(true)}>Post an Opportunity</button>
                <button className="btn btn-outline btn-lg" onClick={() => showToast('Opening posting guide — demo link.')}>Read Posting Guide</button>
              </div>
            </div>
            <ul className="post-list">
              <li><span className="check">✓</span>Post jobs, briefs, grants and calls</li>
              <li><span className="check">✓</span>Reach 2,400+ vetted creators</li>
              <li><span className="check">✓</span>Receive applications with portfolios attached</li>
              <li><span className="check">✓</span>Filter applicants by skill and experience</li>
              <li><span className="check">✓</span>No commission on hires or grants</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Toast */}
      {toast.show && (
        <div id="toast" className="show">{toast.message}</div>
      )}

      {/* Post Modal */}
      {showPostModal && (
        <div className="overlay open" onClick={() => setShowPostModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowPostModal(false)}>✕</button>
            <div className="modal-body">
              <span className="eyebrow">Post an Opportunity</span>
              <h3 style={{fontSize: '22px', margin: '10px 0 6px', fontFamily: 'var(--font-serif)', fontWeight: 500}}>Reach Africa's creative community</h3>
              <p style={{fontSize: '12.5px', color: 'var(--muted)', margin: '0 0 18px', lineHeight: 1.6}}>Free to post. Your opportunity goes live immediately and is shown to creators across the platform.</p>
              <form>
                <div className="form-grid">
                  <div className="field full"><label>Opportunity title</label><input type="text" placeholder="e.g. Brand Identity Designer for a Coffee Roaster" /></div>
                  <div className="field"><label>Organization</label><input type="text" placeholder="e.g. Kazi Coffee Co." /></div>
                  <div className="field"><label>Type</label>
                    <select>
                      <option value="">Select type</option>
                      <option>Freelance</option>
                      <option>Job</option>
                      <option>Grant</option>
                      <option>Competition</option>
                      <option>Residency</option>
                      <option>Collaboration</option>
                      <option>Mentorship</option>
                    </select>
                  </div>
                  <div className="field"><label>Location</label><input type="text" placeholder="e.g. Nairobi, Kenya" /></div>
                  <div className="field"><label>Budget / prize</label><input type="text" placeholder="e.g. KES 80,000 – 120,000" /></div>
                  <div className="field"><label>Deadline (days from now)</label><input type="number" placeholder="e.g. 14" min="1" defaultValue="" /></div>
                  <div className="field"><label>Skills needed (comma separated)</label><input type="text" placeholder="e.g. Logo Design, Branding, Packaging" defaultValue="" /></div>
                  <div className="field full"><label>Description</label><textarea rows="4" placeholder="What is the opportunity, who is it for and what will they do?" defaultValue="" /></div>
                  <div className="field full"><label>Requirements (one per line)</label><textarea rows="3" placeholder="3+ years experience&#10;Strong portfolio&#10;Available within 2 weeks" defaultValue="" /></div>
                </div>
                <button className="btn btn-solid" style={{width: '100%', marginTop: '14px'}} type="submit">Publish Opportunity</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedOpp && (
        <div className="overlay open" onClick={() => setShowDetailModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowDetailModal(false)}>✕</button>
            <div className="modal-body">
              <div className="m-head">
                <div className={`blogo bl-1`}>{selectedOpp.organization_name?.substring(0, 2).toUpperCase() || 'OR'}</div>
                <div className="m-head-body">
                  <div className="m-org">{selectedOpp.organization_name} <span className="tick">✓</span></div>
                  <div className="m-org-meta">{selectedOpp.location || 'Remote'}</div>
                  <div className="m-badges">
                    <span className={`cat-badge ${getTypeClass(selectedOpp.work_type)}`}>{selectedOpp.work_type || 'Opportunity'}</span>
                    {selectedOpp.remote === 1 && <span className="mini-badge remote">Remote</span>}
                  </div>
                </div>
              </div>
              <div className="m-title">{selectedOpp.title}</div>
              <div className="m-facts">
                <div><span>Budget</span><strong className="accent">{selectedOpp.salary || 'Competitive'}</strong></div>
                <div><span>Location</span><strong>{selectedOpp.location || 'Remote'}</strong></div>
                <div><span>Deadline</span><strong>{selectedOpp.deadline || '2 weeks'}</strong></div>
                <div><span>Posted</span><strong>2 days ago</strong></div>
              </div>
              <div className="m-section">
                <h4>Description</h4>
                <p>{selectedOpp.short_description || selectedOpp.description}</p>
              </div>
              <div className="m-section">
                <h4>Requirements</h4>
                <ul className="m-reqs">
                  <li>3+ years of experience</li>
                  <li>Strong portfolio</li>
                  <li>Available to start within 1 week</li>
                </ul>
              </div>
              <div className="m-section">
                <h4>Skills</h4>
                <div className="m-skills">
                  {(selectedOpp.skills || ['Design', 'Creative']).map((skill, i) => (
                    <span key={i} className="tag">{skill}</span>
                  ))}
                </div>
              </div>
              <div className="m-actions">
                <button className="btn btn-solid">Apply Now</button>
                <button className="btn btn-outline">Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OpportunitiesPage;
