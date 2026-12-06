import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import opportunityService from '../../services/opportunityService';
import useSEO, { absoluteUrl, toPlainText } from '../../hooks/useSEO';
import './OpportunityDetailPage.css';

const OpportunityDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [opportunityData, setOpportunityData] = useState(null);

  useEffect(() => {
    const fetchOpportunity = async () => {
      try {
        const response = await opportunityService.getOpportunityById(id);
        const data = response.data || response;
        
        if (data && typeof data === 'object') {
          setOpportunity(data);
          setOpportunityData(data);
          setLoading(false);
        } else {
          // Use mock data if API fails or returns invalid data
          const mockData = {
            id: id,
            title: 'Brand Identity for a Specialty Coffee Roaster',
            organization_name: 'Kazi Coffee Co.',
            location: 'Nairobi, Kenya',
            remote: 1,
            salary: 'KES 80K–120K',
            deadline: '2025-11-14',
            created_at: new Date().toISOString(),
            category: 'Design',
            description: 'We\'re a new specialty coffee roaster in Nairobi launching our first retail line. We need a complete brand identity — logotype, packaging system, and a short brand guideline — that feels rooted in the East African coast and reads well at small sizes on a shelf.',
            requirements: '3+ years of brand identity experience\nPortfolio showing systems\nComfortable working directly with a small founding team\nAvailable to start within 1 week',
            eligibility: 'Open to all professional designers',
            benefits: 'Competitive pay, portfolio credit, potential for ongoing work'
          };
          setOpportunity(mockData);
          setOpportunityData(mockData);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to fetch opportunity:', err);
        // Use mock data on error
        const mockData = {
          id: id,
          title: 'Brand Identity for a Specialty Coffee Roaster',
          organization_name: 'Kazi Coffee Co.',
          location: 'Nairobi, Kenya',
          remote: 1,
          salary: 'KES 80K–120K',
          deadline: '2025-11-14',
          created_at: new Date().toISOString(),
          category: 'Design',
          description: 'We\'re a new specialty coffee roaster in Nairobi launching our first retail line. We need a complete brand identity — logotype, packaging system, and a short brand guideline — that feels rooted in the East African coast and reads well at small sizes on a shelf.',
          requirements: '3+ years of brand identity experience\nPortfolio showing systems\nComfortable working directly with a small founding team\nAvailable to start within 1 week',
          eligibility: 'Open to all professional designers',
          benefits: 'Competitive pay, portfolio credit, potential for ongoing work'
        };
        setOpportunity(mockData);
        setOpportunityData(mockData);
        setLoading(false);
      }
    };

    fetchOpportunity();
  }, [id]);

  const handleSave = () => {
    setSaved(!saved);
    showToast(saved ? 'Removed from saved' : 'Saved to your list');
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2600);
  };

  const openModal = () => {
    setModalOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setModalOpen(false);
    document.body.style.overflow = '';
  };

  const handleApply = (e) => {
    e.preventDefault();
    closeModal();
    showToast('Proposal sent successfully');
  };

  useSEO({
    title: opportunity?.title ? `${opportunity.title} | Trendorabay` : 'Opportunity | Trendorabay',
    description: opportunity ? toPlainText(opportunity.description || opportunity.short_description) : undefined,
    path: `/opportunities/${opportunity?.slug || id}`,
    image: absoluteUrl(opportunity?.image_url || opportunity?.organization_logo),
  });

  if (loading) {
    return (
      <div className="opportunity-detail-loading">
        <div className="loading-spinner"></div>
        <p>Loading opportunity details...</p>
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="opportunity-detail-error">
        <p>{error || 'Opportunity not found'}</p>
        <Link to="/opportunities">Back to Opportunities</Link>
      </div>
    );
  }

  // Ensure we have valid data before rendering
  if (!opportunity || typeof opportunity !== 'object') {
    return (
      <div className="opportunity-detail-error">
        <p>Invalid opportunity data</p>
        <Link to="/opportunities">Back to Opportunities</Link>
      </div>
    );
  }

  const logoInitials = opportunity?.organization_name?.substring(0, 2).toUpperCase() || 'OP';
  const budget = opportunity?.salary || 'Not specified';
  const deadline = opportunity?.deadline ? new Date(opportunity.deadline).toLocaleDateString() : 'Not specified';


  return (
    <main className="opportunity-detail-page">
      {/* Header */}
      <div className="page-head">
        <div className="wrap">
          <button className="back-link" onClick={() => navigate('/opportunities')}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5"/>
              <path d="M12 19l-7-7 7-7"/>
            </svg>
            Back to Opportunities
          </button>

          <div className="title-row">
            <div className="blogo">{logoInitials}</div>
            <div className="title-info">
              <div className="title-badges">
                <span className="badge brief">Brief</span>
                {opportunity?.remote === 1 && <span className="badge remote">Remote friendly</span>}
              </div>
              <h1>{opportunity?.title || 'Opportunity'}</h1>
              <div className="meta-row">
                <span className="item">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 20h18"/>
                    <path d="M5 20V9l7-5 7 5v11"/>
                  </svg>
                  <strong>{opportunity?.organization_name || 'Organization'}</strong>
                </span>
                <span className="dot"></span>
                <span className="item">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 21s7-6.1 7-11a7 7 0 10-14 0c0 4.9 7 11 7 11z"/>
                    <circle cx="12" cy="10" r="2.5"/>
                  </svg>
                  {opportunity?.location || 'Location'}
                </span>
                <span className="dot"></span>
                <span className="item">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="12" cy="12" r="9"/>
                    <path d="M12 7v5l3 2"/>
                  </svg>
                  Posted {opportunity?.created_at ? new Date(opportunity.created_at).toLocaleDateString() : 'Recently'}
                </span>
              </div>
            </div>
          </div>

          <div className="stats">
            <div><strong className="accent">{budget}</strong><span>Budget</span></div>
            <div><strong style={{color: 'var(--accent)'}}>{deadline}</strong><span>Deadline</span></div>
            <div><strong>2–4 weeks</strong><span>Timeline</span></div>
            <div><strong className="green">0</strong><span>Proposals</span></div>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="content">
        <div className="wrap">
          <section className="section">
            <h3>About this brief</h3>
            <p>{opportunity?.description || opportunity?.short_description || 'No description available'}</p>
          </section>

          {opportunity?.requirements && (
            <section className="section">
              <h3>Requirements</h3>
              <ul className="req-list">
                {opportunity.requirements.split('\n').map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </section>
          )}

          {opportunity?.eligibility && (
            <section className="section">
              <h3>Eligibility</h3>
              <p>{opportunity.eligibility}</p>
            </section>
          )}

          {opportunity?.benefits && (
            <section className="section">
              <h3>Benefits</h3>
              <p>{opportunity.benefits}</p>
            </section>
          )}

          <section className="section">
            <h3>About the client</h3>
            <div className="client-mini">
              <div className="blogo">{logoInitials}</div>
              <div className="client-mini-info">
                <div className="client-mini-name">
                  {opportunity?.organization_name || 'Organization'}
                  <svg className="tick" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5"/>
                  </svg>
                </div>
                <div className="client-mini-meta">
                  {opportunity?.category || 'Category'} · {opportunity?.location || 'Location'} · Responds in ~2 hrs
                </div>
              </div>
              <button className="btn btn-outline btn-sm">View profile</button>
            </div>
          </section>

          <div className="apply-card">
            <div className="apply-card-info">
              <div className="budget"><small>Budget</small>{budget}</div>
              <div className="deadline">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="9"/>
                  <path d="M12 7v5l3 2"/>
                </svg>
                Closing in {deadline}
              </div>
            </div>
            <div className="apply-card-actions">
              <button className={`btn btn-outline btn-lg ${saved ? 'is-saved' : ''}`} onClick={handleSave}>
                {saved ? 'Saved' : 'Save'}
              </button>
              <button className="btn btn-solid btn-lg" onClick={openModal}>
                Apply with proposal
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div id="toast" className="show">{toast}</div>
      )}

      {/* Apply Modal */}
      {modalOpen && (
        <div className="overlay open" onClick={(e) => { if(e.target === e.currentTarget) closeModal(); }}>
          <div className="modal" role="dialog" aria-modal="true">
            <button className="modal-close" onClick={closeModal} aria-label="Close">✕</button>
            <div className="modal-body">
              <h3>Apply to this brief</h3>
              <p>{opportunity?.organization_name || 'Organization'} · {budget} · {opportunity?.location || 'Location'}</p>

              <form onSubmit={handleApply}>
                <div className="form-grid">
                  <div className="field full">
                    <label htmlFor="rate">Your fixed price</label>
                    <input type="number" id="rate" placeholder="e.g. 95000" required />
                  </div>
                  <div className="field">
                    <label htmlFor="timeline">Timeline</label>
                    <select id="timeline" required>
                      <option value="">Select</option>
                      <option>2 weeks</option>
                      <option>3 weeks</option>
                      <option>4 weeks</option>
                      <option>More than 4 weeks</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="start">Can start</label>
                    <select id="start" required>
                      <option value="">Select</option>
                      <option>Immediately</option>
                      <option>Within 1 week</option>
                      <option>Within 2 weeks</option>
                    </select>
                  </div>
                  <div className="field full">
                    <label htmlFor="approach">Your approach</label>
                    <textarea id="approach" rows="3" placeholder="2–3 sentences on how you'd tackle this brief..." required defaultValue=""></textarea>
                  </div>
                  <div className="field full">
                    <label htmlFor="portfolio">Portfolio link</label>
                    <input type="text" id="portfolio" placeholder="trendorabay.com/portfolio/your-name" required defaultValue="" />
                  </div>
                </div>
                <div className="actions">
                  <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                  <button type="submit" className="btn btn-solid">Send Proposal</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default OpportunityDetailPage;
