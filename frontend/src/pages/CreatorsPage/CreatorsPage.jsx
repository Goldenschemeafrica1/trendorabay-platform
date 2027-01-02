import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import api from '../../services/api';
import CreatorsPageSkeleton from './CreatorCardSkeleton';
import './CreatorsPage.css';

const splitList = (v) => {
  if (Array.isArray(v)) return v.map(s => String(s).trim()).filter(Boolean);
  return String(v || '').split(',').map(s => s.trim()).filter(Boolean);
};

const getInitials = (name) =>
  (name || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';

const CreatorsPage = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalText, setModalText] = useState('');
  const [role, setRole] = useState('creator');
  const [creators, setCreators] = useState([]);
  const [loadingCreators, setLoadingCreators] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [dbCategories, setDbCategories] = useState([]);
  const [location, setLocation] = useState('all');
  const [hireStatus, setHireStatus] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [briefs, setBriefs] = useState([]);
  const [briefCategory, setBriefCategory] = useState('all');
  const [showBriefForm, setShowBriefForm] = useState(false);
  const [postingBrief, setPostingBrief] = useState(false);
  const [briefError, setBriefError] = useState('');
  const [briefForm, setBriefForm] = useState({
    title: '', category: '', description: '', budget: '',
    timeline: '', location: '', skills: '', urgent: false
  });
  const [appliedBriefIds, setAppliedBriefIds] = useState(new Set());
  const [applyBrief, setApplyBrief] = useState(null);
  const [submittingProposal, setSubmittingProposal] = useState(false);
  const [proposalError, setProposalError] = useState('');
  const [proposalForm, setProposalForm] = useState({
    coverLetter: '', proposedRate: '', timeline: ''
  });
  const [briefMenuId, setBriefMenuId] = useState(null);
  const [editingBrief, setEditingBrief] = useState(null);
  const currentUser = JSON.parse(localStorage.getItem('trendorabay-user') || 'null');

  useEffect(() => {
    const startTime = Date.now();
    const fetchCreators = async () => {
      try {
        const res = await api.get('/users/directory/creator');
        const entries = res.data?.data || [];
        setCreators(entries.map((entry, i) => {
          const cap = entry.capability || {};
          const skills = splitList(cap.skills);
          const expertise = splitList(cap.expertise);
          const photo = cap.photo || entry.profile_image || '';
          return {
            id: entry.user_id,
            name: entry.name || entry.username,
            title: cap.title || 'Creator',
            location: entry.location || 'Not specified',
            category: cap.category || expertise[0] || skills[0] || 'Creator',
            skills: skills.length ? skills : expertise,
            hireStatus: entry.allowHire ? 'available' : 'showcase',
            verified: entry.verified,
            remote: false,
            bio: cap.bio || '',
            photo,
            cover: cap.cover || '',
            avatar: getInitials(entry.name || entry.username),
            avClass: `av-${(i % 6) + 1}`
          };
        }));
      } catch (error) {
        console.error('Failed to fetch creators:', error);
      } finally {
        const elapsed = Date.now() - startTime;
        const remainingTime = Math.max(0, 800 - elapsed);
        setTimeout(() => setLoadingCreators(false), remainingTime);
      }
    };
    fetchCreators();

    api.get('/listings/categories')
      .then(res => setDbCategories(res.data?.data || []))
      .catch(() => setDbCategories([]));

    fetchBriefs();

    const closeMenu = () => setBriefMenuId(null);
    document.addEventListener('click', closeMenu);

    if (localStorage.getItem('trendorabay-user')) {
      api.get('/briefs/applied/mine')
        .then(res => setAppliedBriefIds(new Set(res.data?.data || [])))
        .catch(() => {});
    }

    return () => document.removeEventListener('click', closeMenu);
  }, []);

  const fetchBriefs = () => {
    api.get('/briefs')
      .then(res => setBriefs(res.data?.data || []))
      .catch(err => console.error('Failed to fetch briefs:', err));
  };

  const CATEGORY_LABELS = {
    'illustrators': 'Illustrators & Artists',
    'graphic-designers': 'Graphic Designers',
    'web-developers': 'Web & Software Developers',
    'photographers': 'Photographers',
    'video-film': 'Video & Film',
    'motion-designers': 'Motion Designers',
    'writers': 'Writers & Copywriters',
    'other': 'Other'
  };
  const categoryLabel = (c) => CATEGORY_LABELS[c] || c;
  const categories = [...new Set(creators.map(c => c.category).filter(Boolean))];
  const categoryOptions = dbCategories.length
    ? dbCategories.map(c => ({ value: c.slug || c.name, label: c.name }))
    : categories.map(c => ({ value: c, label: categoryLabel(c) }));
  const locations = [...new Set(creators.map(c => c.location).filter(Boolean))];

  const filteredCreators = creators.filter(c => {
    const q = search.trim().toLowerCase();
    if (q && ![c.name, c.title, c.bio, ...c.skills].join(' ').toLowerCase().includes(q)) return false;
    if (category !== 'all') {
      const sel = dbCategories.find(x => x.slug === category || x.name === category);
      const ok = [category, sel?.slug, sel?.name].filter(Boolean).includes(c.category);
      if (!ok) return false;
    }
    if (location !== 'all' && c.location !== location) return false;
    if (hireStatus !== 'all' && c.hireStatus !== hireStatus) return false;
    if (verifiedOnly && !c.verified) return false;
    return true;
  });


  const briefCategories = [...new Set(briefs.map(b => b.category).filter(Boolean))];
  const visibleBriefs = briefCategory === 'all'
    ? briefs
    : briefs.filter(b => b.category === briefCategory);

  const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString();
  };

  const openBriefForm = () => {
    if (!localStorage.getItem('trendorabay-user')) {
      navigate('/login');
      return;
    }
    setBriefError('');
    setEditingBrief(null);
    setShowBriefForm(true);
  };

  const submitBrief = async (e) => {
    e.preventDefault();
    setPostingBrief(true);
    setBriefError('');
    try {
      if (editingBrief) {
        const res = await api.put(`/briefs/${editingBrief.id}`, briefForm);
        const updated = res.data?.data;
        if (updated) {
          setBriefs(prev => prev.map(b => b.id === updated.id ? updated : b));
        }
      } else {
        const res = await api.post('/briefs', briefForm);
        const created = res.data?.data;
        if (created) setBriefs(prev => [created, ...prev]);
      }
      setShowBriefForm(false);
      setEditingBrief(null);
      setBriefForm({
        title: '', category: '', description: '', budget: '',
        timeline: '', location: '', skills: '', urgent: false
      });
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
        return;
      }
      setBriefError(err.response?.data?.error || `Failed to ${editingBrief ? 'update' : 'post'} brief. Please try again.`);
    } finally {
      setPostingBrief(false);
    }
  };

  const openEditBrief = (brief) => {
    setBriefMenuId(null);
    setBriefError('');
    setEditingBrief(brief);
    setBriefForm({
      title: brief.title || '',
      category: brief.category || '',
      description: brief.description || '',
      budget: brief.budget || '',
      timeline: brief.timeline || '',
      location: brief.location || '',
      skills: brief.skills || '',
      urgent: !!brief.urgent
    });
    setShowBriefForm(true);
  };

  const handleDeleteBrief = async (brief) => {
    setBriefMenuId(null);
    if (!window.confirm(`Delete "${brief.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/briefs/${brief.id}`);
      setBriefs(prev => prev.filter(b => b.id !== brief.id));
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
        return;
      }
      alert(err.response?.data?.error || 'Failed to delete brief.');
    }
  };

  const openApplyForm = (brief) => {
    if (!localStorage.getItem('trendorabay-user')) {
      navigate('/login');
      return;
    }
    setProposalError('');
    setProposalForm({ coverLetter: '', proposedRate: '', timeline: '' });
    setApplyBrief(brief);
  };

  const submitProposal = async (e) => {
    e.preventDefault();
    if (!applyBrief) return;
    setSubmittingProposal(true);
    setProposalError('');
    try {
      await api.post(`/briefs/${applyBrief.id}/proposals`, proposalForm);
      setAppliedBriefIds(prev => new Set(prev).add(applyBrief.id));
      setBriefs(prev => prev.map(b =>
        b.id === applyBrief.id ? { ...b, proposal_count: (b.proposal_count || 0) + 1 } : b
      ));
      setApplyBrief(null);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
        return;
      }
      if (err.response?.status === 409) {
        setAppliedBriefIds(prev => new Set(prev).add(applyBrief.id));
      }
      setProposalError(err.response?.data?.error || 'Failed to submit proposal. Please try again.');
    } finally {
      setSubmittingProposal(false);
    }
  };

  const openModal = (title, text) => {
    setModalTitle(title);
    setModalText(text);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const getStatusClass = (status) => {
    const statusMap = {
      'available': 'available',
      'selective': 'selective',
      'collab': 'collab',
      'showcase': 'showcase'
    };
    return statusMap[status] || 'showcase';
  };

  const getStatusLabel = (status) => {
    const labelMap = {
      'available': 'For hire',
      'selective': 'Selective',
      'collab': 'Collab',
      'showcase': 'Showcase'
    };
    return labelMap[status] || 'Showcase';
  };

  if (loadingCreators) {
    return <CreatorsPageSkeleton />;
  }

  return (
    <div className="creators-page">
      {/* Hero Section - Keep existing */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">Creators & Artists</div>
            <h1>Discover talent. <em>Showcase your work.</em></h1>
            <p>Explore African creators, artists, designers, and visual storytellers. Join a community of creative professionals building meaningful careers and connecting with opportunities on Trendorabay.</p>
            <div className="hero-cta">
              <button className="dark-btn" onClick={() => navigate('/creator-registration')}>Start Showcasing</button>
              <button className="light-btn" onClick={() => document.getElementById('journey').scrollIntoView({ behavior: 'smooth' })}>Learn how it works</button>
              <button className="light-btn" onClick={() => { setRole('hirer'); document.getElementById('journey').scrollIntoView({ behavior: 'smooth' }); }}>I'm Hiring</button>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta"><img src="/smokies.png" alt="Creator" /></div>
            <div className="tile tb"><img src="/landing-hero-1.jpeg" alt="Art" /></div>
            <div className="tile tc"><img src="/landing-hero-2.jpeg" alt="Design" /></div>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="section alt" id="pillars">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">The Talent Economy</span>
              <h2 style={{marginTop: '11px'}}>More Than a Portfolio. A Full Career Loop.</h2>
              <p>Four things make Trendorabay a talent economy — not just a place to list your work.</p>
          </div>
            </div>
          <div className="pillars">
            <div className="pillar">
              <div className="pillar-icon" dangerouslySetInnerHTML={{__html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20l1-4 11-11 3 3-11 11-4 1z"/><path d="M14 6l4 4"/></svg>'}} />
              <h3>Showcase</h3>
              <p>Publish a portfolio, list your skills, set your rates and services, and choose how you want to be discovered.</p>
            </div>
            <div className="pillar">
              <div className="pillar-icon" dangerouslySetInnerHTML={{__html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'}} />
              <h3>Discover work</h3>
              <p>See open briefs matched to your skills, location, rate and hire status — real jobs from real clients.</p>
            </div>
            <div className="pillar">
              <div className="pillar-icon" dangerouslySetInnerHTML={{__html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M9 15l2 2 4-4"/></svg>'}} />
              <h3>Apply & get hired</h3>
              <p>Send proposals, track their status, receive hire requests and agree work — with no platform commission.</p>
            </div>
            <div className="pillar">
              <div className="pillar-icon" dangerouslySetInnerHTML={{__html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>'}} />
              <h3>Build relationships</h3>
              <p>Follow, message, endorse and re-collaborate. Reputation compounds — repeat clients and endorsements build your career.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Toggle + Journey */}
      <section className="section" id="journey">
        <div className="wrap">
          <div className="role-toggle-wrap">
            <div className="role-toggle">
              <button className={role === 'creator' ? 'active' : ''} onClick={() => setRole('creator')}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20l1-4 11-11 3 3-11 11-4 1z"/></svg>
                For Creators
              </button>
              <button className={role === 'hirer' ? 'active' : ''} onClick={() => setRole('hirer')}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
                For Hirers
              </button>
            </div>
          </div>

          {/* Creator Journey */}
          <div className={`journey ${role === 'creator' ? 'active' : ''}`}>
            <div className="journey-intro">
              <span className="eyebrow">The Creator Path</span>
              <h3>From showcase to steady work.</h3>
              <p>Five steps that take you from a portfolio to a career — with every step supported on Trendorabay.</p>
            </div>
            <div className="steps">
              <div className="step-card">
                <div className="step-num">1</div>
                <h4>Showcase your work</h4>
                <p>Publish projects, list skills, set your rate and choose your hire status.</p>
              </div>
              <div className="step-card">
                <div className="step-num">2</div>
                <h4>Discover briefs</h4>
                <p>See open briefs matched to your skills and availability.</p>
              </div>
              <div className="step-card">
                <div className="step-num">3</div>
                <h4>Apply with a proposal</h4>
                <p>Send a tailored proposal with your rate, timeline and portfolio link.</p>
              </div>
              <div className="step-card">
                <div className="step-num">4</div>
                <h4>Get hired</h4>
                <p>Agree scope and rate, deliver the work, build your track record.</p>
              </div>
              <div className="step-card">
                <div className="step-num">5</div>
                <h4>Build relationships</h4>
                <p>Get endorsed, followed and re-hired. Reputation compounds.</p>
              </div>
            </div>
          </div>

          {/* Hirer Journey */}
          <div className={`journey ${role === 'hirer' ? 'active' : ''}`}>
            <div className="journey-intro">
              <span className="eyebrow">The Hirer Path</span>
              <h3>From brief to long-term collaboration.</h3>
              <p>Four steps that take you from a need to a trusted working relationship.</p>
            </div>
            <div className="steps hirer-steps">
              <div className="step-card">
                <div className="step-num">1</div>
                <h4>Post a brief or search</h4>
                <p>Describe what you need, set budget and timeline — or browse creators directly.</p>
              </div>
              <div className="step-card">
                <div className="step-num">2</div>
                <h4>Review proposals</h4>
                <p>Compare portfolios, rates, response times and endorsements side by side.</p>
              </div>
              <div className="step-card">
                <div className="step-num">3</div>
                <h4>Hire the right person</h4>
                <p>Agree scope and rate, then work directly — no platform commission.</p>
              </div>
              <div className="step-card">
                <div className="step-num">4</div>
                <h4>Build relationships</h4>
                <p>Endorse, re-hire and grow a trusted network of creators you return to.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Creator Directory */}
      <section className="section alt" id="directory">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Directory · Discover & Hire</span>
              <h2 style={{marginTop: '11px'}}>Creators by What They're Open To</h2>
              <p>Every card shows portfolio, reputation signals and hiring signals — projects completed, repeat clients, endorsements, response rate and hire status.</p>
          </div>
            </div>

          <div className="hire-chips">
            <span className="hc-label">Hire status</span>
            <button className={`hc-chip ${hireStatus === 'all' ? 'active' : ''}`} onClick={() => setHireStatus('all')}>All</button>
            <button className={`hc-chip ${hireStatus === 'available' ? 'active' : ''}`} onClick={() => setHireStatus('available')}><span className="dot green"></span>For hire</button>
            <button className={`hc-chip ${hireStatus === 'showcase' ? 'active' : ''}`} onClick={() => setHireStatus('showcase')}><span className="dot grey"></span>Showcase</button>
          </div>

          <div className="filter-bar">
            <div className="field">
              <label>Search</label>
              <input type="text" placeholder="Name, skill or keyword" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="field">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="all">All categories</option>
                {categoryOptions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Location</label>
              <select value={location} onChange={(e) => setLocation(e.target.value)}>
                <option value="all">Anywhere</option>
                {locations.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <button className="btn btn-outline" onClick={() => { setSearch(''); setCategory('all'); setLocation('all'); setHireStatus('all'); setVerifiedOnly(false); }}>Reset</button>
          </div>

          <div className="filter-toggles">
            <label className="switch">
              <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} />
              <span className="track"></span>
              Verified only
            </label>
          </div>

          <div className="results-head">
            <p><b>{filteredCreators.length}</b> creators found</p>
          </div>

          <div className="creator-grid">
            {filteredCreators.length === 0 ? (
              <p style={{ color: 'var(--muted)', gridColumn: '1 / -1' }}>No creators found{search || category !== 'all' || location !== 'all' || hireStatus !== 'all' || verifiedOnly ? ' matching your filters' : ' yet'}.</p>
            ) : filteredCreators.map((creator) => (
              <div key={creator.id} className="ccard">
                <div className="ccard-top">
                  <div className={`av ${creator.avClass}`} style={{ position: 'relative', overflow: 'hidden' }}>
                    {creator.avatar}
                    {creator.photo && (
                      <img src={creator.photo} alt={creator.name} onError={(e) => e.currentTarget.remove()} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                    )}
                  </div>
                  <div>
                    <div className="ccard-name">
                      {creator.name}
                      {creator.verified && <span className="v">✓</span>}
                    </div>
                    <div className="ccard-role">{creator.title}</div>
                    <div className="ccard-loc"><MapPin size={12} style={{ verticalAlign: 'text-bottom' }} /> {creator.location}</div>
                  </div>
                </div>
                <div className="ccard-status-row">
                  <div className={`status ${getStatusClass(creator.hireStatus)}`}>{getStatusLabel(creator.hireStatus)}</div>
                  <div className="ccard-tags">
                    {creator.skills.slice(0, 3).map((skill, i) => (
                      <span key={i} className="tag">{skill}</span>
                    ))}
                  </div>
                </div>
                <p className="ccard-bio">{creator.bio}</p>
                <div className="ccard-thumbs">
                  <div className="art art-1" style={creator.cover ? { backgroundImage: `url(${creator.cover})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}></div>
                  <div className="art art-2"></div>
                  <div className="art art-3"></div>
                </div>
                <div className="ccard-foot">
                  <button className="btn btn-outline" onClick={() => navigate(`/creator/${creator.id}`)}>View Portfolio</button>
                  <button className="btn btn-solid">Follow</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Briefs */}
      <section className="section" id="briefs">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Open Briefs</span>
              <h2 style={{marginTop: '11px'}}>Apply. Get Shortlisted. Get Hired.</h2>
              <p>Browse real briefs posted on Trendorabay. Apply with a proposal, track the status and get hired — every step is visible.</p>
            </div>
            <button className="btn btn-solid btn-sm" onClick={openBriefForm}>+ Post a Brief</button>
          </div>

          <div className="brief-filters">
            <span className="brief-filter-label">Category</span>
            <button className={`brief-chip ${briefCategory === 'all' ? 'active' : ''}`} onClick={() => setBriefCategory('all')}>All</button>
            {briefCategories.map(c => (
              <button key={c} className={`brief-chip ${briefCategory === c ? 'active' : ''}`} onClick={() => setBriefCategory(c)}>{c}</button>
            ))}
          </div>

          <div className="results-head" style={{marginTop: 0}}>
            <p><b>{visibleBriefs.length}</b> open briefs</p>
          </div>

          <div className="brief-grid">
            {visibleBriefs.length === 0 && (
              <p className="brief-empty">No open briefs yet — be the first to post one.</p>
            )}
            {visibleBriefs.map((brief) => (
              <div key={brief.id} className={`brief-card ${brief.urgent ? 'urgent' : ''} ${currentUser?.id === brief.user_id ? 'has-menu' : ''}`}>
                {currentUser?.id === brief.user_id && (
                  <div className="brief-menu-wrap">
                    <button
                      className="brief-menu-btn"
                      aria-label="Brief options"
                      onClick={(e) => { e.stopPropagation(); setBriefMenuId(briefMenuId === brief.id ? null : brief.id); }}
                    >⋮</button>
                    {briefMenuId === brief.id && (
                      <div className="brief-menu" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => openEditBrief(brief)}>Edit</button>
                        <button className="danger" onClick={() => handleDeleteBrief(brief)}>Delete</button>
                      </div>
                    )}
                  </div>
                )}
                {brief.urgent ? <span className="brief-badge urgent">Urgent</span> : null}
                <div className="brief-top">
                  <div>
                    <div className="brief-cat">{brief.category}<span className="brief-posted">{timeAgo(brief.created_at)}</span></div>
                    <h3 className="brief-title">{brief.title}</h3>
                  </div>
                </div>
                <p className="brief-desc">{brief.description}</p>
                {splitList(brief.skills).length > 0 && (
                  <div className="brief-tags">
                    {splitList(brief.skills).map(s => <span key={s} className="tag">{s}</span>)}
                  </div>
                )}
                <div className="brief-facts">
                  <div className="brief-fact">
                    <span>Budget</span>
                    <strong className="budget">{brief.budget || 'Negotiable'}</strong>
                  </div>
                  <div className="brief-fact">
                    <span>Timeline</span>
                    <strong>{brief.timeline || 'Flexible'}</strong>
                  </div>
                  <div className="brief-fact">
                    <span>Location</span>
                    <strong>{brief.location || 'Anywhere'}</strong>
                  </div>
                </div>
                <div className="brief-foot">
                  <div className="brief-client">
                    {brief.client_avatar
                      ? <div className="av av-1"><img src={brief.client_avatar} alt="" /></div>
                      : <div className="av av-1">{getInitials(brief.client_name)}</div>}
                    <span>{brief.client_name}</span>
                  </div>
                  <div className="brief-actions">
                    <span className="brief-proposals">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
                      {brief.proposal_count || 0} proposals
                    </span>
                    {appliedBriefIds.has(brief.id)
                      ? <span className="brief-applied">Applied ✓</span>
                      : <button className="btn btn-solid btn-sm" onClick={() => openApplyForm(brief)}>Apply</button>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Build CTA */}
      <section className="section" id="build">
        <div className="wrap">
          <div className="build-cta">
            <div>
              <span className="eyebrow" style={{color:'#e0a86a'}}>Join the Talent Economy</span>
              <h2 style={{marginTop:'11px'}}>Your Work Is Your Story. Build a Career Around It.</h2>
              <p>Whether you're here to showcase, discover work, apply for briefs, get hired or find collaborators — Trendorabay gives you a full talent economy, not just a portfolio page.</p>
              <div className="build-actions">
                <button className="btn btn-solid btn-lg" onClick={() => openModal('Start Showcasing', 'Creator sign-up preview – demo link.')}>Start Showcasing</button>
                <button className="btn btn-outline btn-lg" onClick={openBriefForm}>Post a Brief</button>
              </div>
            </div>
            <ul className="build-list">
              <li><span className="check">✓</span>Showcase a portfolio and set your hire status</li>
              <li><span className="check">✓</span>Discover briefs matched to your skills</li>
              <li><span className="check">✓</span>Apply with proposals and track their status</li>
              <li><span className="check">✓</span>Get hired with no platform commission</li>
              <li><span className="check">✓</span>Build relationships that lead to repeat work</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Post a Brief Form */}
      {showBriefForm && (
        <div className="modal-overlay active" onClick={() => setShowBriefForm(false)}>
          <div className="modal-content brief-form-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => { setShowBriefForm(false); setEditingBrief(null); }}>×</button>
            <h3>{editingBrief ? 'Edit Brief' : 'Post a Brief'}</h3>
            <p>{editingBrief ? 'Update your brief details.' : "Tell creators what you need — they'll apply with proposals."}</p>
            <form className="brief-form" onSubmit={submitBrief}>
              <label className="brief-field">
                <span>Title *</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Logo design for a coffee brand"
                  value={briefForm.title}
                  onChange={e => setBriefForm({ ...briefForm, title: e.target.value })}
                />
              </label>
              <label className="brief-field">
                <span>Category</span>
                <select
                  value={briefForm.category}
                  onChange={e => setBriefForm({ ...briefForm, category: e.target.value })}
                >
                  <option value="">Select a category</option>
                  {categoryOptions.map(c => <option key={c.value} value={c.label}>{c.label}</option>)}
                </select>
              </label>
              <label className="brief-field">
                <span>Description *</span>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe the work, deliverables and any must-haves…"
                  value={briefForm.description}
                  onChange={e => setBriefForm({ ...briefForm, description: e.target.value })}
                />
              </label>
              <div className="brief-field-row">
                <label className="brief-field">
                  <span>Budget</span>
                  <input
                    type="text"
                    placeholder="e.g. KES 25,000 – 40,000"
                    value={briefForm.budget}
                    onChange={e => setBriefForm({ ...briefForm, budget: e.target.value })}
                  />
                </label>
                <label className="brief-field">
                  <span>Timeline</span>
                  <input
                    type="text"
                    placeholder="e.g. 2–4 weeks"
                    value={briefForm.timeline}
                    onChange={e => setBriefForm({ ...briefForm, timeline: e.target.value })}
                  />
                </label>
              </div>
              <div className="brief-field-row">
                <label className="brief-field">
                  <span>Location</span>
                  <input
                    type="text"
                    placeholder="e.g. Nairobi or Remote"
                    value={briefForm.location}
                    onChange={e => setBriefForm({ ...briefForm, location: e.target.value })}
                  />
                </label>
                <label className="brief-field">
                  <span>Skills needed</span>
                  <input
                    type="text"
                    placeholder="e.g. logo, branding, illustrator"
                    value={briefForm.skills}
                    onChange={e => setBriefForm({ ...briefForm, skills: e.target.value })}
                  />
                </label>
              </div>
              <label className="brief-urgent">
                <input
                  type="checkbox"
                  checked={briefForm.urgent}
                  onChange={e => setBriefForm({ ...briefForm, urgent: e.target.checked })}
                />
                <span>Mark as urgent</span>
              </label>
              {briefError && <p className="brief-form-error">{briefError}</p>}
              <button type="submit" className="btn btn-solid" style={{width:'100%'}} disabled={postingBrief}>
                {postingBrief ? (editingBrief ? 'Saving…' : 'Posting…') : (editingBrief ? 'Save Changes' : 'Post Brief')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Submit Proposal Form */}
      {applyBrief && (
        <div className="modal-overlay active" onClick={() => setApplyBrief(null)}>
          <div className="modal-content brief-form-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setApplyBrief(null)}>×</button>
            <h3>Submit a Proposal</h3>
            <p>Applying to <b>{applyBrief.title}</b> by {applyBrief.client_name}.</p>
            <form className="brief-form" onSubmit={submitProposal}>
              <label className="brief-field">
                <span>Cover letter *</span>
                <textarea
                  required
                  rows={5}
                  placeholder="Introduce yourself, show relevant work, and explain how you'd approach this brief…"
                  value={proposalForm.coverLetter}
                  onChange={e => setProposalForm({ ...proposalForm, coverLetter: e.target.value })}
                />
              </label>
              <div className="brief-field-row">
                <label className="brief-field">
                  <span>Your rate</span>
                  <input
                    type="text"
                    placeholder="e.g. KES 30,000"
                    value={proposalForm.proposedRate}
                    onChange={e => setProposalForm({ ...proposalForm, proposedRate: e.target.value })}
                  />
                </label>
                <label className="brief-field">
                  <span>Delivery time</span>
                  <input
                    type="text"
                    placeholder="e.g. 2 weeks"
                    value={proposalForm.timeline}
                    onChange={e => setProposalForm({ ...proposalForm, timeline: e.target.value })}
                  />
                </label>
              </div>
              {proposalError && <p className="brief-form-error">{proposalError}</p>}
              <button type="submit" className="btn btn-solid" style={{width:'100%'}} disabled={submittingProposal}>
                {submittingProposal ? 'Submitting…' : 'Submit Proposal'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay active" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>×</button>
            <h3>{modalTitle}</h3>
            <p>{modalText}</p>
            <button className="btn btn-solid" style={{width:'100%'}} onClick={closeModal}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatorsPage;
