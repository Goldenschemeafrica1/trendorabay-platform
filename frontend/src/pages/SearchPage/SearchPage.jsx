import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, X, ArrowRight, ArrowDown, ChevronRight, TrendingUp, Clock,
  MapPin, Star, BadgeCheck, Image as ImageIcon, Briefcase, BookOpen,
  Store, User, SearchX, Palette, Building2, Package, Compass, AlertCircle, CheckCircle2, Info
} from 'lucide-react';
import api from '../../services/api';
import storyService from '../../services/storyService';
import merchService from '../../services/merchService';
import magazineService from '../../services/magazineService';
import { listingSlug } from '../../utils/slug';
import './SearchPage.css';

const TYPES = [
  { key: 'all', label: 'All' },
  { key: 'creator', label: 'Creators' },
  { key: 'business', label: 'Businesses' },
  { key: 'product', label: 'Products' },
  { key: 'service', label: 'Services' },
  { key: 'story', label: 'Stories' }
];

const TRENDING = ['Kikoi', 'Mombasa', 'Photography', 'Logo design', 'Hotels', 'Swahili'];

const CATEGORIES = [
  { icon: Palette, label: 'Creators', desc: 'Designers, writers, artists, photographers and makers across the continent.', type: 'creator' },
  { icon: Building2, label: 'Businesses', desc: 'Hospitality, retail, professional services and more — all verified where possible.', type: 'business' },
  { icon: Package, label: 'Products', desc: 'Physical goods, gift cards, packages and merchandise from makers across Africa.', type: 'product' },
  { icon: Briefcase, label: 'Services', desc: 'Fixed-scope engagements from creators and businesses you can enquire about.', type: 'service' },
  { icon: BookOpen, label: 'Stories', desc: 'Reported features, essays, profiles and criticism from our editorial team.', type: 'story' },
  { icon: Compass, label: 'Everything', desc: 'Search across all categories at once — the full Trendorabay index.', type: 'all' }
];

const AV_CLASSES = { creator: 'creator-av', business: 'business-av', product: 'product-th', service: 'service-th', story: 'story-th' };
const TYPE_LABELS = { creator: 'Creator', business: 'Business', product: 'Product', service: 'Service', story: 'Story', magazine: 'Magazine' };

const stripHtml = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const getInitials = (name) => (name || 'TR').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const fmtKES = (n, currency = 'KES') => {
  const price = Number(n || 0);
  if (!price) return 'Free';
  return `${currency} ${price.toLocaleString()}`;
};

const matchesQuery = (item, q) => {
  if (!q) return true;
  const haystack = [item.name, item.subtitle, item.location, item.category, item.dek, ...(item.tags || [])]
    .filter(Boolean).join(' ').toLowerCase();
  return haystack.includes(q.toLowerCase());
};

const SearchPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [location, setLocation] = useState('all');
  const [sort, setSort] = useState('relevance');
  const [shown, setShown] = useState(12);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, type: 'info', message: '' });
  const [data, setData] = useState({ creators: [], businesses: [], products: [], services: [], stories: [] });
  const seqRef = useRef(0);

  useEffect(() => {
    let first = true;
    const markLoaded = () => { if (first) { first = false; setLoading(false); } };

    api.get('/users/directory/creator').then((res) => {
      const creators = (res.data?.data || []).map((e) => {
        const seq = seqRef.current++;
        const cap = e.capability || {};
        return {
          id: `c-${e.user_id}`, type: 'creator', seq,
          name: e.name || e.username,
          subtitle: cap.title || splitFirst(cap.skills) || 'Creator',
          location: e.location || '',
          verified: e.verified,
          initials: getInitials(e.name || e.username),
          image: cap.photo || e.profile_image || '',
          tags: splitList(cap.skills).concat(splitList(cap.expertise)),
          meta2: e.allowHire ? 'Open for work' : '',
          url: `/creator/${e.user_id}`,
          created_at: e.created_at
        };
      });
      setData(prev => ({ ...prev, creators }));
    }).catch(() => {}).finally(markLoaded);

    api.get('/users/directory/business').then((res) => {
      const businesses = (res.data?.data || []).map((e) => {
        const seq = seqRef.current++;
        const cap = e.capability || {};
        return {
          id: `b-${e.user_id}`, type: 'business', seq,
          name: cap.name || e.name || e.username,
          subtitle: cap.category || 'Business',
          location: cap.location || e.location || '',
          verified: e.verified,
          initials: getInitials(cap.name || e.name),
          image: cap.logo || '',
          tags: [cap.category, cap.description].filter(Boolean),
          meta2: e.store_slug ? 'Has a store' : '',
          url: `/business/${e.user_id}`,
          created_at: e.created_at
        };
      });
      setData(prev => ({ ...prev, businesses }));
    }).catch(() => {}).finally(markLoaded);

    api.get('/listings?limit=60').then((res) => {
      const rows = res.data?.data || [];
      const products = rows.filter(l => l.listing_type === 'product').map((l) => ({
        seq: seqRef.current++,
        id: `p-${l.id}`, type: 'product',
        name: l.title,
        subtitle: l.seller || 'Seller',
        location: l.location || '',
        price: l.sale_price || l.price,
        currency: l.currency || 'KES',
        image: l.image_url || '',
        tags: [l.category].filter(Boolean),
        url: `/product/${l.slug || listingSlug(l)}`,
        created_at: l.created_at
      }));
      const services = rows.filter(l => l.listing_type === 'service').map((l) => ({
        seq: seqRef.current++,
        id: `s-${l.id}`, type: 'service',
        name: l.title,
        subtitle: l.seller || 'Provider',
        location: l.location || '',
        price: l.sale_price || l.price,
        currency: l.currency || 'KES',
        image: l.image_url || '',
        dek: stripHtml(l.description).slice(0, 140),
        tags: [l.category].filter(Boolean),
        url: `/product/${l.slug || listingSlug(l)}`,
        created_at: l.created_at
      }));
      setData(prev => ({ ...prev, products: [...products, ...prev.products.filter(x => x.isOfficial)], services }));
    }).catch(() => {}).finally(markLoaded);

    merchService.getProducts({ limit: 20 }).then((res) => {
      const merchProducts = (res.data?.data || res.data || []).map((m) => ({
        seq: seqRef.current++,
        id: `m-${m.id}`, type: 'product',
        name: m.name || m.title,
        subtitle: 'Trendorabay · Official',
        location: '',
        price: m.sale_price || m.price,
        currency: 'KES',
        image: m.image_url || m.image || '',
        tags: [m.category].filter(Boolean),
        isOfficial: true,
        url: `/merch/${m.id}`,
        created_at: m.created_at
      }));
      setData(prev => ({ ...prev, products: [...prev.products.filter(x => !x.isOfficial), ...merchProducts] }));
    }).catch(() => {}).finally(markLoaded);

    storyService.getStories({ status: 'published', limit: 30 }).then((res) => {
      const stories = (res.data || []).map((s) => ({
        seq: seqRef.current++,
        id: `st-${s.id}`, type: 'story',
        name: s.title,
        subtitle: s.author_name || s.author || 'Trendorabay',
        location: '',
        category: s.category_name || s.category || 'Story',
        dek: s.excerpt || stripHtml(s.content).slice(0, 140),
        image: s.imageUrl || s.image_url || s.featured_image_url || '',
        readTime: s.readTime || (s.read_time ? `${s.read_time} min` : ''),
        tags: [s.category_name, s.category].filter(Boolean),
        url: `/stories/${s.slug}`,
        created_at: s.publishedDate || s.published_at || s.createdAt || s.created_at
      }));
      setData(prev => ({ ...prev, stories: [...stories, ...prev.stories.filter(x => x.isMagazine)] }));
    }).catch(() => {}).finally(markLoaded);

    magazineService.getMagazines({ limit: 12 }).then((res) => {
      const magazines = (res.data?.data || res.data || []).map((m) => ({
        seq: seqRef.current++,
        id: `mg-${m.id}`, type: 'story', isMagazine: true,
        name: m.title,
        subtitle: 'Trendorabay Magazine',
        location: '',
        category: m.category || 'Magazine',
        dek: m.description || m.excerpt || '',
        image: m.coverImageLarge || m.coverImage || m.cover_image || m.image_url || '',
        readTime: '',
        tags: [m.category].filter(Boolean),
        url: m.slug ? `/magazines/${m.slug}` : '/magazines',
        created_at: m.published_at || m.createdAt || m.created_at
      }));
      setData(prev => ({ ...prev, stories: [...prev.stories.filter(x => !x.isMagazine), ...magazines] }));
    }).catch(() => {}).finally(markLoaded);
  }, []);

  const allResults = useMemo(() =>
    [...data.creators, ...data.businesses, ...data.products, ...data.services, ...data.stories]
      .sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0)),
  [data]);

  const locations = useMemo(() => {
    const set = new Set(allResults.map(r => r.location).filter(Boolean));
    return [...set].sort();
  }, [allResults]);

  const counts = useMemo(() => ({
    all: allResults.length,
    creator: data.creators.length,
    business: data.businesses.length,
    product: data.products.length,
    service: data.services.length,
    story: data.stories.length
  }), [allResults, data]);

  const filtered = useMemo(() => {
    let arr = type === 'all' ? allResults.slice() : allResults.filter(r => r.type === type);
    if (query.trim()) arr = arr.filter(r => matchesQuery(r, query));
    if (location !== 'all') arr = arr.filter(r => r.location === location);

    if (sort === 'price-low' || sort === 'price-high') {
      arr = arr.filter(r => r.type === 'product' || r.type === 'service');
      arr.sort((a, b) => sort === 'price-low' ? (a.price || 0) - (b.price || 0) : (b.price || 0) - (a.price || 0));
    } else if (sort === 'rating') {
      arr.sort((a, b) => (b.verified === true) - (a.verified === true));
    } else if (sort === 'newest') {
      arr.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }
    return arr;
  }, [allResults, type, query, location, sort]);

  const isIdle = !query.trim() && type === 'all' && location === 'all';

  const scrollToFilters = useCallback(() => {
    const el = document.querySelector('.search-page .filters-wrap');
    if (el) window.scrollTo({ top: el.offsetTop - 68, behavior: 'smooth' });
  }, []);

  const applyChip = (term) => {
    setQuery(term);
    setShown(12);
    setRecent(prev => [term, ...prev.filter(t => t !== term)].slice(0, 6));
    setTimeout(scrollToFilters, 100);
  };

  const setTypeAndScroll = (t) => {
    setType(t);
    setShown(12);
    scrollToFilters();
  };

  const clearAll = () => {
    setQuery('');
    setType('all');
    setLocation('all');
    setSort('relevance');
    setShown(12);
  };

  const openResult = (r) => {
    if (r.url) {
      navigate(r.url);
    } else {
      showToast(`Opening ${TYPE_LABELS[r.type].toLowerCase()}: ${r.name}`, 'info');
    }
  };

  const showToast = (message, toastType = 'info') => {
    setToast({ show: true, type: toastType, message });
    setTimeout(() => setToast(t => ({ ...t, show: false })), 2800);
  };

  const resultCard = (r) => (
    <div className="result-card" key={r.id} onClick={() => openResult(r)}>
      {r.image
        ? <div className="result-thumb"><img src={r.image} alt={r.name} /></div>
        : <div className={`result-thumb ${AV_CLASSES[r.type]}`}>{r.initials || <ImageIcon />}</div>}
      <div className="result-body">
        <div className="result-type-row">
          <span className={`result-type ${r.type}`}>{r.isMagazine ? 'Magazine' : TYPE_LABELS[r.type]}</span>
          {r.verified && <span className="result-verified"><BadgeCheck /> Verified</span>}
        </div>
        <div className="result-title">{r.name}</div>
        <div className="result-subtitle">{r.subtitle}</div>
        <div className="result-meta">
          {r.price != null && <span className="price">{fmtKES(r.price, r.currency)}</span>}
          {r.location && <span><MapPin />{r.location}</span>}
          {r.readTime && <span><Clock />{r.readTime} read</span>}
          {r.meta2 && <span>{r.meta2}</span>}
        </div>
      </div>
      <ChevronRight className="result-arrow" />
    </div>
  );

  const productCard = (r) => (
    <div className="product-card" key={r.id} onClick={() => openResult(r)}>
      <div className={`product-img ${!r.image ? 'product-th' : ''}`}>
        {r.image ? <img src={r.image} alt={r.name} /> : <ImageIcon />}
      </div>
      <div className="product-body">
        <div className="product-cat">{r.tags[0] || 'Product'}</div>
        <div className="product-name">{r.name}</div>
        <div className="product-seller"><Store /> {r.subtitle}{r.location ? ` · ${r.location}` : ''}</div>
        <div className="product-price"><small>{r.currency || 'KES'}</small>{Number(r.price || 0).toLocaleString()}</div>
      </div>
    </div>
  );

  const serviceRow = (r) => (
    <div className="service-row" key={r.id} onClick={() => openResult(r)}>
      <div className="sr-icon">
        {r.image ? <img src={r.image} alt={r.name} /> : <Briefcase />}
      </div>
      <div className="sr-body">
        <div className="sr-cat">{r.tags[0] || 'Service'}</div>
        <div className="sr-name">{r.name}</div>
        {r.dek && <div className="sr-desc">{r.dek}</div>}
        <div className="sr-meta">
          <span className="provider">by {r.subtitle}</span>
          <span>·</span>
          <span><strong>{fmtKES(r.price, r.currency)}</strong></span>
          {r.location && <><span>·</span><span>{r.location}</span></>}
        </div>
      </div>
      <ChevronRight className="result-arrow" />
    </div>
  );

  const storyCard = (r) => (
    <div className="story-card" key={r.id} onClick={() => openResult(r)}>
      <div className={`story-img ${!r.image ? 'story-th' : ''}`}>
        {r.image ? <img src={r.image} alt={r.name} /> : <ImageIcon />}
      </div>
      <div className="story-body">
        <div className="story-cat">{r.category}</div>
        <div className="story-title">{r.name}</div>
        {r.dek && <p className="story-dek">{r.dek}</p>}
        <div className="story-meta">
          <span><User />{r.subtitle}</span>
          {r.readTime && <span><Clock />{r.readTime}</span>}
        </div>
      </div>
    </div>
  );

  const renderResults = () => {
    if (loading) {
      return <div className="empty-state"><div className="empty-icon"><Search /></div><h3>Loading…</h3><p>Gathering everything on Trendorabay.</p></div>;
    }
    if (filtered.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon"><SearchX /></div>
          <h3>No results found</h3>
          <p>We couldn't find anything matching your search{type !== 'all' ? ` in ${type}s` : ''}. Try a different search term or explore a category below.</p>
          <div className="suggestion-chips">
            {TRENDING.slice(0, 4).map(t => <button key={t} onClick={() => applyChip(t)}>{t}</button>)}
            <button onClick={clearAll}>Clear all filters</button>
          </div>
        </div>
      );
    }

    const visible = filtered.slice(0, shown);
    if (type === 'product') return <div className="products-grid">{visible.map(productCard)}</div>;
    if (type === 'service') return <div className="services-list">{visible.map(serviceRow)}</div>;
    if (type === 'story') return <div className="stories-grid">{visible.map(storyCard)}</div>;
    return <div className="result-grid">{visible.map(resultCard)}</div>;
  };

  return (
    <main className="search-page">
      {/* SEARCH HERO */}
      <section className="search-hero">
        <div className="wrap">
          <div className="search-hero-inner">
            <h1>Search <em>everything</em> on Trendorabay.</h1>
            <p>Creators, businesses, products, services and stories — all in one place. What are you looking for today?</p>

            <div className="search-bar-wrap">
              <form className="search-bar" onSubmit={(e) => { e.preventDefault(); if (query.trim()) setRecent(prev => [query.trim(), ...prev.filter(t => t !== query.trim())].slice(0, 6)); setShown(12); }}>
                <Search />
                <input
                  type="text"
                  value={query}
                  placeholder="Try 'Kikoi', 'brand designer', 'Mombasa'..."
                  onChange={(e) => { setQuery(e.target.value); setShown(12); }}
                  autoComplete="off"
                />
                <button type="button" className={`clear-search${query ? ' active' : ''}`} onClick={() => setQuery('')} aria-label="Clear">
                  <X />
                </button>
                <button type="submit" className="search-submit">
                  <span>Search</span>
                  <ArrowRight />
                </button>
              </form>
            </div>

            <div className="search-chips-section">
              <div className="search-chips-label">
                {recent.length > 0 && !query ? <><Clock /> Recent searches</> : <><TrendingUp /> Trending searches</>}
              </div>
              <div className="search-chips">
                {(recent.length > 0 && !query ? recent.slice(0, 6) : TRENDING).map(t => (
                  <button key={t} className="search-chip trending" onClick={() => applyChip(t)}>{t}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FILTER BAR */}
      <div className="filters-wrap">
        <div className="filters-inner">
          <div className="filter-row-top">
            <div className="type-tabs">
              {TYPES.map(t => (
                <button key={t.key} className={`type-tab${type === t.key ? ' active' : ''}`} onClick={() => setTypeAndScroll(t.key)}>
                  {t.label}<span className="count">{counts[t.key]}</span>
                </button>
              ))}
            </div>
            <div className="filter-controls">
              <select className="filter-select" value={location} onChange={(e) => { setLocation(e.target.value); setShown(12); }}>
                <option value="all">All locations</option>
                {locations.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
              <select className="filter-select" value={sort} onChange={(e) => { setSort(e.target.value); setShown(12); }}>
                <option value="relevance">Most relevant</option>
                <option value="rating">Verified first</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>
          <div className="filter-row-bottom">
            <div className="results-count">
              {filtered.length > 0 && (
                <><strong>{filtered.length}</strong> {type === 'all' ? 'results' : `${type}s`}{query.trim() && <> for <em>"{query}"</em></>}</>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RESULTS */}
      <section className="results-section">
        <div className="wrap">
          {renderResults()}
          {filtered.length > shown && (
            <div className="load-more-wrap">
              <button className="btn btn-outline" onClick={() => setShown(s => s + 8)}>
                Load {Math.min(8, filtered.length - shown)} more results <ArrowDown />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* EXPLORE (idle) */}
      {isIdle && (
        <section className="explore-section">
          <div className="wrap">
            <div className="section-head">
              <span className="eyebrow">Explore the platform</span>
              <h2>Browse by category</h2>
              <p>Not sure what you're looking for? Start here — or try a trending search above.</p>
            </div>
            <div className="category-grid">
              {CATEGORIES.map(c => (
                <div key={c.type} className="category-card" onClick={() => setTypeAndScroll(c.type)}>
                  <div className="category-icon"><c.icon /></div>
                  <h3>{c.label}</h3>
                  <p>{c.desc}</p>
                  <div className="category-count">{counts[c.type]} results →</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className={`toast${toast.show ? ' show' : ''} ${toast.type}`} role="status" aria-live="polite">
        {toast.type === 'error' ? <AlertCircle /> : toast.type === 'success' ? <CheckCircle2 /> : <Info />}
        <span>{toast.message}</span>
      </div>
    </main>
  );
};

const splitList = (v) => {
  if (!v) return [];
  if (Array.isArray(v)) return v.filter(Boolean);
  return String(v).split(/[,\n]/).map(s => s.trim()).filter(Boolean);
};
const splitFirst = (v) => splitList(v)[0] || '';

export default SearchPage;
