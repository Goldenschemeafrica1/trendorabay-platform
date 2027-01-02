import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import api from '../../services/api';
import CreatorDetailPageSkeleton from './CreatorDetailPageSkeleton';
import HeroCollage from '../../components/HeroCollage/HeroCollage';
import useSEO, { absoluteUrl, toPlainText } from '../../hooks/useSEO';
import './CreatorDetailPage.css';

const splitList = (v) => {
  if (Array.isArray(v)) return v.map(s => String(s).trim()).filter(Boolean);
  return String(v || '').split(',').map(s => s.trim()).filter(Boolean);
};

const getInitials = (name) =>
  (name || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';

const toUrl = (v) => !v ? '' : (/^https?:\/\//i.test(v) ? v : `https://${v}`);

const CreatorDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listSearch, setListSearch] = useState('');
  const [works, setWorks] = useState([]);

  useEffect(() => {
    const fetchCreators = async () => {
      try {
        const res = await api.get('/users/directory/creator');
        const entries = res.data?.data || [];
        setCreators(entries.map((entry, i) => {
          const cap = entry.capability || {};
          const skills = splitList(cap.skills);
          const expertise = splitList(cap.expertise);
          return {
            id: entry.user_id,
            name: entry.name || entry.username,
            title: cap.title || 'Creator',
            location: entry.location || 'Not specified',
            category: expertise[0] || skills[0] || 'Creator',
            av: (i % 6) + 1,
            art: `art-${(i % 4) + 1}`,
            photo: cap.photo || entry.profile_image || '',
            cover: cap.cover || '',
            available: entry.allowHire,
            verified: entry.verified,
            memberSince: entry.created_at ? new Date(entry.created_at).getFullYear() : null,
            storeSlug: entry.store_slug,
            skills,
            tools: expertise,
            about: cap.bio ? [cap.bio] : [],
            socials: {
              Website: cap.website || '',
              Portfolio: cap.portfolio || '',
              Instagram: cap.instagram || '',
              LinkedIn: cap.linkedin || ''
            }
          };
        }));
      } catch (error) {
        console.error('Failed to fetch creators:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCreators();
  }, []);

  useEffect(() => {
    if (!id) return;
    const fetchWorks = async () => {
      try {
        const res = await api.get(`/listings?user_id=${id}&limit=12`);
        setWorks(res.data?.data || []);
      } catch (error) {
        console.error('Failed to fetch creator works:', error);
      }
    };
    fetchWorks();
  }, [id]);

  const creator = creators.find(c => String(c.id) === String(id));
  const workItems = works.filter((w) => w.listing_type !== 'service');
  const serviceItems = works.filter((w) => w.listing_type === 'service');

  const renderWorkCard = (w) => {
    const go = () => w.store_slug && navigate(`/store/${w.store_slug}`);
    return (
      <div key={w.id} className="work-card" onClick={go} role={w.store_slug ? 'button' : undefined}>
        {w.image_url ? (
          <img src={w.image_url} alt={w.title || 'Work'} loading="lazy" />
        ) : (
          <div className="work-fallback"><span>{(w.title || 'W')[0]}</span></div>
        )}
        <span className="work-card-title">{w.title || 'Untitled'}</span>
        {w.description && <span className="work-card-desc">{w.description}</span>}
        <span className={`work-card-sub${w.showcase ? '' : ' price'}`}>{w.showcase ? 'Showcase' : `KES ${Number(w.sale_price ?? w.price ?? 0).toLocaleString()}`}</span>
      </div>
    );
  };

  const filteredList = creators.filter(c => {
    const q = listSearch.trim().toLowerCase();
    return !q || [c.name, c.title, c.location].join(' ').toLowerCase().includes(q);
  });

  const seoImage = absoluteUrl(creator?.cover || creator?.photo);

  useSEO({
    title: creator?.name ? `${creator.name} | Trendorabay` : 'Creator | Trendorabay',
    description: creator ? toPlainText(`${creator.title || ''} ${creator.category || ''} ${creator.location || ''}`.trim() || creator.about?.join(' ')) : undefined,
    path: `/creator/${id}`,
    image: seoImage,
    jsonLd: creator ? {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: creator.name,
      jobTitle: creator.title || undefined,
      description: toPlainText(creator.about?.join(' '), 160),
      image: absoluteUrl(creator.photo) || undefined,
      url: `https://www.trendorabay.com/creator/${id}`,
      knowsAbout: creator.skills?.length ? creator.skills : undefined,
    } : null,
  });

  if (loading) {
    return <CreatorDetailPageSkeleton />;
  }

  if (!creator) {
    return (
      <div className="creator-detail-page">
        <main className="wrap" style={{ padding: '80px 0' }}>
          <p>Creator not found.</p>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/creators')}>Back to creators</button>
        </main>
      </div>
    );
  }

  const socialEntries = Object.entries(creator.socials).filter(([, v]) => v);

  return (
    <div className="creator-detail-page">
      {/* Page Hero */}
      <section className="page-hero">
        <div className="hero-grid">
          <div>
            <span className="eyebrow">Creator Details</span>
            <h1>Full Profiles &amp; Portfolios</h1>
            <p>Select a creator to explore their complete profile — biography, skills, experience, selected work, services and ways to get in touch, all in one view.</p>
          </div>
          <HeroCollage />
        </div>
      </section>

      {/* Master-Detail Layout */}
      <main className="wrap">
        <div className="detail-layout">
          
          {/* Left: Creator List */}
          <aside className="creator-list">
            <div className="list-head">
              <h2>All Creators <span className="hint">Swipe →</span></h2>
              <p>{creators.length} professionals on Trendorabay</p>
              <div className="list-search">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
                <input type="text" placeholder="Search by name, title or city" value={listSearch} onChange={(e) => setListSearch(e.target.value)} />
              </div>
            </div>
            <div className="list-scroll">
              {filteredList.map((c) => (
                <div
                  key={c.id}
                  className={`c-row ${c.id === creator.id ? 'active' : ''}`}
                  onClick={() => navigate(`/creator/${c.id}`)}
                >
                  <div className={`av av-${c.av}`} style={{ position: 'relative', overflow: 'hidden' }}>
                    {getInitials(c.name)}
                    {c.photo && (
                      <img src={c.photo} alt={c.name} onError={(e) => e.currentTarget.remove()} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                    )}
                  </div>
                  <div className="c-row-info">
                    <div className="c-row-name">{c.name}</div>
                    <div className="c-row-title">{c.title}</div>
                    <div className="c-row-loc"><MapPin size={12} style={{ verticalAlign: 'text-bottom' }} /> {c.location}</div>
                  </div>
                  <div className={`c-row-dot ${c.available ? '' : 'off'}`}></div>
                </div>
              ))}
            </div>
          </aside>

          {/* Right: Detail Panel */}
          <section className="detail-panel">
            <div className="dp-card">
              {/* Header */}
              <div className="dp-head">
                <div className={`av av-${creator.av}`} style={{ position: 'relative', overflow: 'hidden' }}>
                  {getInitials(creator.name)}
                  {creator.photo && (
                    <img src={creator.photo} alt={creator.name} onError={(e) => e.currentTarget.remove()} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  )}
                </div>
                <div className="dp-id">
                  <h1>{creator.name}</h1>
                  <div className="role">{creator.title}</div>
                  <div className="loc"><MapPin size={12} style={{ verticalAlign: 'text-bottom' }} /> {creator.location}</div>
                  <div className="url">{creator.category}</div>
                  {creator.tools.length > 0 && (
                    <div className="tag-row dp-expertise">
                      {creator.tools.map((t, i) => (
                        <span key={i} className="tag">{t}</span>
                      ))}
                    </div>
                  )}
                  <div className="dp-badges">
                    {creator.verified && <span className="badge lvl">Verified</span>}
                  </div>
                </div>
                <div className="dp-actions">
                  {creator.storeSlug && (
                    <button className="btn btn-accent" onClick={() => navigate(`/store/${creator.storeSlug}`)}>Visit store</button>
                  )}
                  <button className="btn btn-outline" onClick={() => document.getElementById('contact-section')?.scrollIntoView({ behavior: 'smooth' })}>Contact</button>
                </div>
              </div>

              {/* Stats */}
              <div className="dp-stats">
                <div className="dp-stat">
                  <strong>{creator.skills.length}</strong>
                  <span>Skills</span>
                </div>
                <div className="dp-stat">
                  <strong>{creator.tools.length}</strong>
                  <span>Expertise areas</span>
                </div>
                <div className="dp-stat">
                  <strong>{creator.memberSince || '—'}</strong>
                  <span>Member since</span>
                </div>
                <div className="dp-stat">
                  <strong>{creator.available ? 'Yes' : 'No'}</strong>
                  <span>Open to work</span>
                </div>
              </div>

              {/* Tabs */}
              <div className="dp-tabs">
                <button className="dp-tab active">Overview</button>
              </div>

              {/* Body */}
              <div className="dp-body">
                {creator.cover && (
                  <div className="ov-section">
                    <img src={creator.cover} alt={`${creator.name} cover`} style={{ width: '100%', borderRadius: '8px', maxHeight: '220px', objectFit: 'cover' }} />
                  </div>
                )}
                {creator.about.length > 0 && (
                  <div className="ov-section">
                    <h3>About</h3>
                    {creator.about.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                )}
                {workItems.length > 0 && (
                  <div className="ov-section">
                    <h3>Work</h3>
                    <div className="work-grid">
                      {workItems.map(renderWorkCard)}
                    </div>
                  </div>
                )}
                {serviceItems.length > 0 && (
                  <div className="ov-section">
                    <h3>Services</h3>
                    <div className="work-grid">
                      {serviceItems.map(renderWorkCard)}
                    </div>
                  </div>
                )}
                {creator.skills.length > 0 && (
                  <div className="ov-section">
                    <h3>Skills</h3>
                    <div className="tag-row">
                      {creator.skills.map((skill, i) => (
                        <span key={i} className="tag">{skill}</span>
                      ))}
                    </div>
                  </div>
                )}
                {creator.tools.length > 0 && (
                  <div className="ov-section">
                    <h3>Areas of expertise</h3>
                    <div className="tag-row">
                      {creator.tools.map((tool, i) => (
                        <span key={i} className="tag">{tool}</span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="ov-section" id="contact-section">
                  <h3>Contact</h3>
                  <div className="contact-side">
                    {socialEntries.length > 0 ? (
                      <>
                        <h3>Links</h3>
                        <div className="social-list">
                          {socialEntries.map(([label, value]) => (
                            <a key={label} href={toUrl(value)} target="_blank" rel="noreferrer"><span>{label}</span><span>{value}</span></a>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p className="mini">This creator hasn't added any public links yet.</p>
                    )}
                    <h3>Availability</h3>
                    <p className="mini">{creator.available ? 'Open to hire requests' : 'Showcasing work — not currently open to hire'}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default CreatorDetailPage;
