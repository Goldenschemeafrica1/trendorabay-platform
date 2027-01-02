import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import api from '../../services/api';
import BusinessPageSkeleton, { StoreCardSkeleton } from './BusinessPageSkeleton';
import './BusinessPage.css';

const getInitials = (name) =>
  (name || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';

const CATEGORY_ICONS = {
  'hospitality': 'agency', 'fashion & apparel': 'fashion', 'food & beverage': 'agency',
  'retail': 'print', 'travel & tourism': 'media', 'culture & arts': 'arts',
  'technology': 'tech', 'professional services': 'education', 'other': 'branding'
};

const BusinessPage = () => {
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [storesLoading, setStoresLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('all');
  const [location, setLocation] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [openOnly, setOpenOnly] = useState(false);
  const [hasStoreOnly, setHasStoreOnly] = useState(false);

  useEffect(() => {
    const startTime = Date.now();
    const fetchBusinesses = async () => {
      try {
        const bizRes = await api.get('/users/directory/business');
        const entries = bizRes.data?.data || [];
        setBusinesses(entries.map((entry, i) => {
          const cap = entry.capability || {};
          return {
            id: entry.user_id,
            name: cap.name || entry.name || entry.username,
            category: cap.category || 'Business',
            location: cap.location || entry.location || 'Not specified',
            verified: entry.verified,
            open: entry.allowHire,
            hasStore: !!entry.store_slug,
            storeSlug: entry.store_slug,
            desc: cap.description || '',
            logo: cap.logo || '',
            cover: cap.cover || '',
            email: cap.email || '',
            phone: cap.phone || '',
            whatsapp: cap.whatsapp || '',
            website: cap.website || '',
            initials: getInitials(cap.name || entry.name),
            blClass: `bl-${(i % 8) + 1}`
          };
        }));
      } catch (error) {
        console.error('Failed to fetch businesses:', error);
      } finally {
        const elapsed = Date.now() - startTime;
        setTimeout(() => setLoading(false), Math.max(0, 800 - elapsed));
      }
    };

    const fetchStores = async () => {
      try {
        const storeRes = await api.get('/stores');
        const storeRows = storeRes.data?.data || [];
        setStores(storeRows.map((s, i) => ({
          id: s.id,
          slug: s.slug,
          name: s.name,
          category: s.category || 'Store',
          location: [s.city, s.country].filter(Boolean).join(', ') || s.owner_location || 'Not specified',
          tagline: s.description || '',
          products: s.product_count || 0,
          verified: !!s.verified,
          logo: s.logo_url || '',
          initials: getInitials(s.name),
          blClass: `bl-${(i % 8) + 1}`,
          badge: null
        })));
      } catch (error) {
        console.error('Failed to fetch stores:', error);
      } finally {
        const elapsed = Date.now() - startTime;
        setTimeout(() => setStoresLoading(false), Math.max(0, 800 - elapsed));
      }
    };

    fetchBusinesses();
    fetchStores();
  }, []);

  // Industries + service cards derived from real business categories
  const categoryCounts = businesses.reduce((acc, b) => {
    acc[b.category] = (acc[b.category] || 0) + 1;
    return acc;
  }, {});
  const industries = Object.entries(categoryCounts).map(([name, count]) => ({
    name, count,
    icon: CATEGORY_ICONS[name.toLowerCase()] || 'branding',
    desc: 'Businesses in this category on Trendorabay.'
  }));
  const services = industries.map(ind => ({ name: ind.name, count: ind.count, desc: ind.desc, icon: ind.icon }));
  const locations = [...new Set(businesses.map(b => b.location).filter(Boolean))];

  const filteredBusinesses = businesses.filter(b => {
    const q = search.trim().toLowerCase();
    if (q && ![b.name, b.category, b.location, b.desc].join(' ').toLowerCase().includes(q)) return false;
    if (industry !== 'all' && b.category !== industry) return false;
    if (location !== 'all' && b.location !== location) return false;
    if (verifiedOnly && !b.verified) return false;
    if (openOnly && !b.open) return false;
    if (hasStoreOnly && !b.hasStore) return false;
    return true;
  });

  const getIconSvg = (iconName) => {
    const icons = {
      branding: '<path d="M12 3l3 5h6l-3 5 3 5h-6l-3 5-3-5H3l3-5-3-5h6z"/>',
      fashion: '<path d="M9 3.5l3 3 3-3"/><path d="M9 3.5L5 7l2.5 2.5V20h9V9.5L19 7l-4-3.5"/>',
      film: '<rect x="2.5" y="6" width="12" height="12" rx="2.5"/><path d="M14.5 11l6-3.5v9L14.5 13z"/>',
      motion: '<circle cx="12" cy="12" r="8.5"/><path d="M10 8.5l6 3.5-6 3.5z"/>',
      tech: '<path d="M9 8l-4 4 4 4"/><path d="M15 8l4 4-4 4"/>',
      architecture: '<path d="M3 20h18"/><path d="M5 20V9l7-5 7 5v11"/><path d="M10 20v-6h4v6"/>',
      media: '<path d="M4 7h16"/><path d="M4 12h12"/><path d="M4 17h8"/>',
      music: '<circle cx="7" cy="17.5" r="2.8"/><circle cx="17.5" cy="15" r="2.8"/><path d="M9.8 17.5V6.5l10.5-2v10.5"/>',
      photo: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8.5 7L10 4h4l1.5 3"/>',
      agency: '<path d="M4 20l1-4 11-11 3 3-11 11-4 1z"/><path d="M14 6l4 4"/>',
      education: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
      arts: '<path d="M12 3.5l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.9l6.1-.8z"/>',
      print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 17h12v4H6z"/>'
    };
    return `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">${icons[iconName] || icons.branding}</svg>`;
  };

  if (loading) {
    return <BusinessPageSkeleton />;
  }

  return (
    <div className="business-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">Businesses · Africa</div>
            <h1>Discover African businesses,<br />studios & <em>organizations.</em></h1>
            <p>Explore companies, design studios, agencies, production houses and professional organizations across the continent. Browse the directory, discover services they offer, and visit business storefronts.</p>
            <div className="hero-cta">
              <button className="dark-btn" onClick={() => document.getElementById('directory').scrollIntoView({ behavior: 'smooth' })}>Browse Directory</button>
              <button className="light-btn" onClick={() => document.getElementById('stores').scrollIntoView({ behavior: 'smooth' })}>Visit Stores</button>
              <button className="light-btn" onClick={() => navigate('/profile')}>List Your Business</button>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta"><img src="/smokies.png" alt="African fashion" /></div>
            <div className="tile tb"><img src="/landing-hero-1.jpeg" alt="Creator" /></div>
            <div className="tile tc"><img src="/landing-hero-2.jpeg" alt="Art" /></div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="section alt" id="featured">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Featured</span>
              <h2 style={{marginTop: '11px'}}>Businesses to Watch</h2>
              <p>A curated selection of studios, agencies and ventures producing exceptional work across the continent.</p>
            </div>
            <a href="#directory" className="btn btn-outline btn-sm" onClick={(e) => { e.preventDefault(); document.getElementById('directory').scrollIntoView({ behavior: 'smooth' }); }}>See all businesses →</a>
          </div>
          <div className="biz-grid">
            {businesses.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>No businesses registered yet.</p>
            ) : businesses.slice(0, 3).map((biz) => (
              <div key={biz.id} className="bcard">
                <div className="bcard-top">
                  {biz.logo ? (
                    <img className={`blogo ${biz.blClass}`} src={biz.logo} alt={biz.name} style={{ objectFit: 'cover' }} />
                  ) : (
                    <div className={`blogo ${biz.blClass}`}>{biz.initials}</div>
                  )}
                  <div className="bcard-info">
                    <div className="bcard-name">
                      {biz.name}
                      {biz.verified && <span className="tick">✓</span>}
                    </div>
                    <div className="bcard-cat">{biz.category}</div>
                    <div className="bcard-loc"><MapPin size={12} style={{ verticalAlign: 'text-bottom' }} /> {biz.location}</div>
                  </div>
                </div>
                <div className="bcard-badges">
                  {biz.verified && <span className="mini-badge verified">Verified</span>}
                  {biz.open && <span className="mini-badge open">Open</span>}
                  {biz.hasStore && <span className="mini-badge store">Store</span>}
                </div>
                <p className="bcard-desc">{biz.desc}</p>
                <div className="bcard-foot">
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/business/${biz.id}`)}>View Profile</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Directory */}
      <section className="section" id="directory">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Directory</span>
              <h2 style={{marginTop: '11px'}}>All Businesses</h2>
              <p>Search, filter and connect with companies across Africa. Every profile includes services, team, case studies and contact.</p>
            </div>
          </div>

          <div className="filter-bar">
            <div className="field">
              <label>Search</label>
              <input type="text" placeholder="Name, category or city" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="field">
              <label>Industry</label>
              <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
                <option value="all">All industries</option>
                {industries.map((ind, i) => (
                  <option key={i} value={ind.name}>{ind.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Location</label>
              <select value={location} onChange={(e) => setLocation(e.target.value)}>
                <option value="all">Anywhere</option>
                {locations.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <button className="btn btn-outline" onClick={() => { setSearch(''); setIndustry('all'); setLocation('all'); setVerifiedOnly(false); setOpenOnly(false); setHasStoreOnly(false); }}>Reset</button>
          </div>

          <div className="filter-toggles">
            <label className="switch">
              <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} />
              <span className="track"></span>
              Verified only
            </label>
            <label className="switch">
              <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />
              <span className="track"></span>
              Open for projects
            </label>
            <label className="switch">
              <input type="checkbox" checked={hasStoreOnly} onChange={(e) => setHasStoreOnly(e.target.checked)} />
              <span className="track"></span>
              Has a store
            </label>
          </div>

          <div className="results-head">
            <p><b>{filteredBusinesses.length}</b> businesses found</p>
          </div>

          <div className="biz-grid">
            {filteredBusinesses.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>No businesses found{search || industry !== 'all' || location !== 'all' || verifiedOnly || openOnly || hasStoreOnly ? ' matching your filters' : ' yet'}.</p>
            ) : filteredBusinesses.map((biz) => (
              <div key={biz.id} className="bcard">
                <div className="bcard-top">
                  {biz.logo ? (
                    <img className={`blogo ${biz.blClass}`} src={biz.logo} alt={biz.name} style={{ objectFit: 'cover' }} />
                  ) : (
                    <div className={`blogo ${biz.blClass}`}>{biz.initials}</div>
                  )}
                  <div className="bcard-info">
                    <div className="bcard-name">
                      {biz.name}
                      {biz.verified && <span className="tick">✓</span>}
                    </div>
                    <div className="bcard-cat">{biz.category}</div>
                    <div className="bcard-loc"><MapPin size={12} style={{ verticalAlign: 'text-bottom' }} /> {biz.location}</div>
                  </div>
                </div>
                <div className="bcard-badges">
                  {biz.verified && <span className="mini-badge verified">Verified</span>}
                  {biz.open && <span className="mini-badge open">Open</span>}
                  {biz.hasStore && <span className="mini-badge store">Store</span>}
                </div>
                <p className="bcard-desc">{biz.desc}</p>
                <div className="bcard-foot">
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/business/${biz.id}`)}>View Profile</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="section alt" id="services">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Services</span>
              <h2 style={{marginTop: '11px'}}>What Businesses Offer</h2>
              <p>Browse by service type — branding, development, film, photography, music and more. Click a service to filter the directory to businesses that offer it.</p>
            </div>
            <a href="#directory" className="btn btn-outline btn-sm" onClick={(e) => { e.preventDefault(); document.getElementById('directory').scrollIntoView({ behavior: 'smooth' }); }}>Find providers →</a>
          </div>
          <div className="services-grid">
            {services.map((svc, index) => (
              <div key={index} className="service-card">
                <div className="service-icon" dangerouslySetInnerHTML={{__html: getIconSvg(svc.icon)}} />
                <h4>{svc.name}</h4>
                <p>{svc.desc}</p>
                <span className="count">{svc.count} providers</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stores */}
      <section className="section" id="stores">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Business Stores</span>
              <h2 style={{marginTop: '11px'}}>Storefronts on the Marketplace</h2>
              <p>Some businesses sell products — prints, garments, type, ceramics, music and more — through storefronts on the Trendorabay Marketplace. Visit their stores here.</p>
            </div>
          </div>

          <div className="results-head" style={{marginTop: 0}}>
            <p><b>{storesLoading ? '…' : stores.length}</b> business stores</p>
          </div>

          <div className="store-grid">
            {storesLoading ? (
              [...Array(6)].map((_, i) => <StoreCardSkeleton key={i} />)
            ) : stores.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>No stores on the marketplace yet.</p>
            ) : stores.map((store) => (
              <div key={store.id} className="store-card">
                {store.badge && <span className={`store-badge ${store.badge}`}>{store.badge === 'new' ? 'New' : 'Top'}</span>}
                <div className="store-head">
                  {store.logo ? (
                    <img className={`blogo ${store.blClass}`} src={store.logo} alt={store.name} style={{ objectFit: 'cover' }} />
                  ) : (
                    <div className={`blogo ${store.blClass}`}>{store.initials}</div>
                  )}
                  <div className="store-info">
                    <div className="store-name">
                      {store.name}
                      {store.verified && <span className="tick">✓</span>}
                    </div>
                    <div className="store-cat">{store.category}</div>
                    <div className="store-loc"><MapPin size={12} style={{ verticalAlign: 'text-bottom' }} /> {store.location}</div>
                  </div>
                </div>
                <p className="store-tagline">{store.tagline}</p>
                <div className="store-meta">
                  <div>
                    <span>Products</span>
                    <strong>{store.products}</strong>
                  </div>
                </div>
                <div className="store-foot">
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/store/${store.slug}`)}>Visit Store</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* List Business CTA */}
      <section className="section alt" id="list-business">
        <div className="wrap">
          <div className="list-cta">
            <div>
              <span className="eyebrow">For Businesses</span>
              <h2 style={{marginTop: '11px'}}>Put Your Business on the Map. Get Discovered.</h2>
              <p>Whether you run a two-person studio or a fifty-person agency, Trendorabay gives your business a professional profile — services, team, case studies, contact and, if you sell products, a storefront on the Marketplace.</p>
              <div className="list-actions">
                <button className="btn btn-solid btn-lg" onClick={() => navigate('/profile')}>List Your Business</button>
              </div>
            </div>
            <ul className="list-list">
              <li><span className="check">✓</span>Publish a professional business profile</li>
              <li><span className="check">✓</span>Showcase services, team and case studies</li>
              <li><span className="check">✓</span>Open a storefront to sell products</li>
              <li><span className="check">✓</span>Connect with clients, creators and collaborators</li>
              <li><span className="check">✓</span>Get discovered across Africa</li>
            </ul>
          </div>
        </div>
      </section>

    </div>
  );
};

export default BusinessPage;
