import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../../store/hooks/useCart';
import storeService from '../../services/storeService';
import {
  Search, X, Heart, MessageCircle, Share2, MapPin, Calendar, BadgeCheck,
  Star, Image as ImageIcon, Eye, ShoppingCart, Tag, Package, User, Phone,
  Mail, Globe, Info, CheckCircle2, AlertCircle, ArrowLeft, Clock, BookOpen
} from 'lucide-react';
import './SellerStorePage.css';
import SellerStorePageSkeleton from './SellerStorePageSkeleton';
import useSEO, { absoluteUrl, toPlainText } from '../../hooks/useSEO';
import { listingSlug } from '../../utils/slug';

const fmt = (n) => `KES ${Number(n || 0).toLocaleString()}`;
const hasSale = (l) => l.sale_price && parseFloat(l.sale_price) < parseFloat(l.price);
const price = (l) => hasSale(l) ? l.sale_price : l.price;
const savePct = (l) => hasSale(l) ? Math.round((1 - l.sale_price / l.price) * 100) : 0;
const isNew = (l) => l.created_at && (Date.now() - new Date(l.created_at).getTime()) < 14 * 864e5;
const initials = (name) => (name || 'S').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();

const AV_GRADIENTS = [
  'linear-gradient(135deg,#7c5aa8,#4a3470)',
  'linear-gradient(135deg,#3f8f7a,#1f5f5a)',
  'linear-gradient(135deg,#c08a3e,#8a5c1e)',
  'linear-gradient(135deg,#3f6f9c,#22415f)',
  'linear-gradient(135deg,#a8503f,#6d2a20)'
];

const SellerStorePage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ show: false, msg: '', type: 'info' });

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [modalListing, setModalListing] = useState(null);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    setFollowing(localStorage.getItem(`store_follow:${slug}`) === '1');
  }, [slug]);

  useEffect(() => {
    const fetchStore = async () => {
      try {
        const res = await storeService.getStoreBySlug(slug);
        if (res.success && res.data) {
          setStore(res.data);
        } else {
          setError('Store not found');
        }
      } catch (err) {
        setError(err.response?.status === 404 ? 'Store not found' : 'Failed to load store');
      } finally {
        setLoading(false);
      }
    };
    fetchStore();
  }, [slug]);

  useEffect(() => {
    document.body.style.overflow = modalListing ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [modalListing]);

  const showToast = (msg, type = 'info') => {
    setToast({ show: true, msg, type });
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => setToast(t => ({ ...t, show: false })), 2800);
  };

  const listings = useMemo(() => store?.listings || [], [store]);


  const waNumber = (store?.whatsapp || store?.phone || '').replace(/[^\d]/g, '');
  const waLink = (msg) => `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
  const ownerName = [store?.owner_first_name, store?.owner_last_name].filter(Boolean).join(' ') || store?.owner_username || 'the seller';
  const waMsg = (listing) => listing
    ? (listing.showcase
        ? `Hello ${ownerName}, I saw your work "${listing.title}" on Trendorabay. I'd love to know more about it.`
        : `Hello ${ownerName}, I found your ${listing.title} on Trendorabay. I am interested in it. Could you please provide more information?`)
    : `Hello ${ownerName}, I found ${store?.name} on Trendorabay. I'm interested in your products and would like to know more.`;

  const categories = useMemo(() => {
    const set = new Set(listings.map(l => l.category).filter(Boolean));
    return ['All', ...set];
  }, [listings]);

  const filtered = useMemo(() => {
    let arr = listings.slice();
    if (activeCategory !== 'All') arr = arr.filter(l => l.category === activeCategory);
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      arr = arr.filter(l =>
        l.title?.toLowerCase().includes(q) ||
        l.description?.toLowerCase().includes(q) ||
        l.category?.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'featured') {
      arr.sort((a, b) => (b.status === 'promoted') - (a.status === 'promoted') || new Date(b.created_at) - new Date(a.created_at));
    } else if (sortBy === 'newest') {
      arr.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } else if (sortBy === 'price-asc') {
      arr.sort((a, b) => price(a) - price(b));
    } else if (sortBy === 'price-desc') {
      arr.sort((a, b) => price(b) - price(a));
    }
    return arr;
  }, [listings, activeCategory, searchTerm, sortBy]);

  const filteredProducts = filtered.filter(l => l.listing_type !== 'service');
  const filteredServices = filtered.filter(l => l.listing_type === 'service');

  const featured = useMemo(() =>
    listings.find(l => l.status === 'promoted') || listings[0] || null,
  [listings]);

  const toggleFollow = () => {
    setFollowing(f => {
      const next = !f;
      localStorage.setItem(`store_follow:${slug}`, next ? '1' : '0');
      showToast(next ? `You're now following ${store.name}.` : 'Unfollowed.', next ? 'success' : 'info');
      return next;
    });
  };

  const shareStore = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: store.name, text: `Check out ${store.name} on Trendorabay`, url }); } catch { /* dismissed */ }
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url)
        .then(() => showToast('Store link copied.', 'success'))
        .catch(() => showToast(`Store link: ${url}`, 'info'));
    } else {
      showToast(`Store link: ${url}`, 'info');
    }
  };

  const handleAddToCart = (l) => {
    addToCart({
      id: `listing-${l.id}`,
      name: l.title,
      price: l.sale_price ?? l.price,
      image: l.image_url || '/images/product-placeholder.jpg',
      size: '', color: '', quantity: 1
    });
    showToast(`${l.title} added to cart`, 'success');
  };

  const avGradient = AV_GRADIENTS[(store?.id ?? 0) % AV_GRADIENTS.length];

  const seoImage = absoluteUrl(store?.cover_url || store?.logo_url);

  useSEO({
    title: store?.name ? `${store.name} | Trendorabay Store` : 'Store | Trendorabay',
    description: store ? toPlainText(store.description || `Shop at ${store.name} on Trendorabay`) : undefined,
    path: `/store/${store?.slug || slug}`,
    image: seoImage,
    jsonLd: store ? {
      '@context': 'https://schema.org',
      '@type': 'Store',
      name: store.name,
      description: toPlainText(store.description, 160),
      image: seoImage || undefined,
      url: `https://www.trendorabay.com/store/${store.slug || slug}`,
    } : null,
  });

  if (loading) {
    return (
      <div className="seller-store-page">
        <SellerStorePageSkeleton />
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="seller-store-page">
        <div className="seller-error">
          <h2>{error || 'Store not found'}</h2>
          <p>This store may have been removed or the link is incorrect.</p>
          <button className="btn btn-solid" onClick={() => navigate('/store')}>Back to Marketplace</button>
        </div>
      </div>
    );
  }

  const productCount = listings.filter(l => l.listing_type !== 'service').length;
  const location = store.location || store.owner_city || store.owner_location || store.owner_country || '';
  const sinceYear = store.created_at ? new Date(store.created_at).getFullYear() : null;
  const aboutParagraphs = store.description ? store.description.split(/\n+/).filter(Boolean) : [];

  const listingBadges = (l) => (
    <>
      {!!l.showcase && <span className="p-badge">Showcase</span>}
      {l.status === 'promoted' && <span className="p-badge promoted">Featured</span>}
      {!l.showcase && hasSale(l) && <span className="p-badge sale">Save {savePct(l)}%</span>}
      {isNew(l) && <span className="p-badge new">New</span>}
      {l.listing_type === 'service' && <span className="p-badge">Service</span>}
    </>
  );

  const renderCard = (l) => (
    <div key={l.id} className={`product-card ${l.listing_type === 'service' ? 'service' : ''}`} onClick={() => navigate(`/product/${listingSlug(l)}`)}>
      <div className={`product-img ${!l.image_url ? 'no-img' : ''}`}>
        {l.image_url && <img src={l.image_url} alt={l.title} />}
        {!l.image_url && <ImageIcon size={40} />}
        <div className="product-badges">{listingBadges(l)}</div>
      </div>
      <div className="product-body">
        <div className="product-cat">{l.category || 'General'}</div>
        <div className="product-name">{l.title}</div>
        {l.description && <p className="product-desc">{l.description}</p>}
        <div className="product-price-row">
          {l.showcase ? (
            <div className="product-price showcase-label">Showcase</div>
          ) : (
            <>
              <div className="product-price"><small>KES</small>{Number(price(l)).toLocaleString()}</div>
              {hasSale(l) && <span className="product-strike">{fmt(l.price)}</span>}
            </>
          )}
        </div>
        <div className="product-meta">
          {l.location && <span><MapPin size={10} /> {l.location}</span>}
          {l.listing_type === 'service' && <span><Tag size={10} /> Service</span>}
        </div>
        <div className="product-foot">
          <button className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); navigate(`/product/${listingSlug(l)}`); }}>
            <Eye size={12} /> Details
          </button>
          {waNumber ? (
            <a className="btn btn-wa" href={waLink(waMsg(l))} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
              <MessageCircle size={12} /> {l.showcase ? 'Enquire' : 'WhatsApp'}
            </a>
          ) : !l.showcase ? (
            <button className="btn btn-solid btn-sm" onClick={(e) => { e.stopPropagation(); handleAddToCart(l); }}>
              <ShoppingCart size={12} /> Buy Now
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );

  return (
    <div className="seller-store-page">
      {/* STORE HERO */}
      <section className="store-hero">
        <div className="hero-grid">
          <div className="hero-left">
            <div className="hero-left-main">
              {store.logo_url
                ? <div className="hero-logo"><img src={store.logo_url} alt={store.name} /></div>
                : <div className="hero-logo" style={{ background: avGradient }}>{initials(store.name)}</div>}
              <div className="hero-info">
                <div className="eyebrow">{store.category || 'Store'}</div>
                <h1>{store.name}</h1>
                <p>{store.description || 'A trusted store offering quality products and services.'}</p>
              </div>
            </div>
            <div className="hero-cta">
              {waNumber && (
                <a className="dark-btn" href={waLink(waMsg())} target="_blank" rel="noreferrer">
                  <MessageCircle size={12} /> Contact on WhatsApp
                </a>
              )}
              <button className={`light-btn ${following ? 'following' : ''}`} onClick={toggleFollow}>
                <Heart size={12} /> {following ? 'Following' : 'Follow'}
              </button>
              <button className="light-btn" onClick={shareStore}>
                <Share2 size={12} /> Share
              </button>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta">
              <img src={store.cover_url || '/hero.jpeg'} alt={store.name} />
            </div>
            <div className="tile tb">
              <img src={(featured && featured.image_url) || '/road.jpeg'} alt="Featured product" />
            </div>
            <div className="tile tc">
              <img src={(listings[1] && listings[1].image_url) || '/hero2.jpeg'} alt="Product" />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED */}
      {featured && (
        <section className="featured-section">
          <div className="ss-wrap">
            <div className="featured-card" onClick={() => navigate(`/product/${listingSlug(featured)}`)}>
              <div className={`featured-img ${!featured.image_url ? 'no-img' : ''}`}>
                {featured.image_url && <img src={featured.image_url} alt={featured.title} />}
                {!featured.image_url && <ImageIcon size={52} />}
                {featured.status === 'promoted' && <span className="featured-promoted"><Star size={10} /> Featured</span>}
              </div>
              <div className="featured-body">
                <span className="featured-cat">{featured.category || 'General'} · Featured</span>
                <h2 className="featured-name">{featured.title}</h2>
                {featured.description && <p className="featured-desc">{featured.description}</p>}
                <div className="featured-price-row">
                  <div className="featured-price"><small>KES</small>{Number(price(featured)).toLocaleString()}</div>
                  {hasSale(featured) && <span className="featured-strike">{fmt(featured.price)}</span>}
                  {hasSale(featured) && <span className="featured-save">Save {savePct(featured)}%</span>}
                </div>
                <div className="featured-foot">
                  <div className="featured-meta">
                    {featured.location && <span><MapPin size={12} /> {featured.location}</span>}
                    {featured.listing_type === 'service' && <span><Tag size={12} /> Service</span>}
                  </div>
                  {waNumber ? (
                    <a className="btn btn-wa btn-sm" href={waLink(waMsg(featured))} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                      <MessageCircle size={15} /> Enquire on WhatsApp
                    </a>
                  ) : !featured.showcase ? (
                    <button className="btn btn-solid btn-sm" onClick={(e) => { e.stopPropagation(); handleAddToCart(featured); }}>
                      <ShoppingCart size={15} /> Buy Now
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FILTERS */}
      <div className="filters-wrap">
        <div className="filters-in">
          <div className="filter-row-top">
            <div className="filter-title">All products</div>
            <div className="filter-controls">
              <div className="search-box">
                <Search size={13} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="featured">Featured first</option>
                <option value="newest">Newest first</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </div>
          </div>
          <div className="filter-row-bottom">
            <div className="chip-row">
              {categories.map(cat => {
                const count = cat === 'All' ? listings.length : listings.filter(l => l.category === cat).length;
                return (
                  <button
                    key={cat}
                    className={`chip ${activeCategory === cat ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}<span className="count">{count}</span>
                  </button>
                );
              })}
            </div>
            <div className="results-count">
              {searchTerm.trim()
                ? <><strong>{filtered.length}</strong> result{filtered.length === 1 ? '' : 's'} for "{searchTerm}"</>
                : <><strong>{filtered.length}</strong> {filtered.length === 1 ? 'item' : 'items'}</>}
            </div>
          </div>
        </div>
      </div>

      {/* PRODUCTS + SERVICES */}
      <section className="products-section">
        <div className="ss-wrap">
          {filtered.length === 0 ? (
            <div className="products-grid">
              <div className="empty">
                <Search size={36} />
                <h3>No products match</h3>
                <p>{searchTerm ? `We couldn't find anything matching "${searchTerm}". Try a different search or browse all categories.` : 'There are no products in this category yet. Try another one.'}</p>
                <button className="btn btn-outline btn-sm" onClick={() => { setActiveCategory('All'); setSearchTerm(''); setSortBy('featured'); }}>Clear filters</button>
              </div>
            </div>
          ) : (
            <>
              {filteredProducts.length > 0 && (
                <div className="prod-block">
                  <div className="prod-sec-head">
                    <h3>Products</h3>
                    <span>{filteredProducts.length} item{filteredProducts.length === 1 ? '' : 's'}</span>
                  </div>
                  <div className="products-grid">
                    {filteredProducts.map(renderCard)}
                  </div>
                </div>
              )}
              {filteredServices.length > 0 && (
                <div className="prod-block">
                  <div className="prod-sec-head">
                    <h3>Services</h3>
                    <span>{filteredServices.length} item{filteredServices.length === 1 ? '' : 's'}</span>
                  </div>
                  <div className="products-grid services-grid">
                    {filteredServices.map(renderCard)}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* WORK — published stories */}
      {(store.stories || []).length > 0 && (
        <section className="work-section">
          <div className="ss-wrap">
            <div className="prod-sec-head">
              <h3>Work</h3>
              <span>{store.stories.length} stor{store.stories.length === 1 ? 'y' : 'ies'}</span>
            </div>
            <div className="work-grid">
              {store.stories.map((st) => (
                <div key={st.id} className="work-card" onClick={() => navigate(`/stories/${st.slug || st.id}`)}>
                  <div className="work-img">
                    {st.featured_image_url
                      ? <img src={st.featured_image_url} alt={st.title} loading="lazy" />
                      : <div className="img-fallback"><BookOpen size={26} /></div>}
                  </div>
                  <div className="work-body">
                    <div className="work-meta">
                      {st.category_name && <span className="work-cat">{st.category_name}</span>}
                      {st.read_time && <span>{st.read_time} min read</span>}
                    </div>
                    <h4>{st.title}</h4>
                    {st.excerpt && <p>{st.excerpt}</p>}
                    <span className="work-link">Read story →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ABOUT */}
      <section className="about-section">
        <div className="ss-wrap">
          <div className="about-grid">
            <div className="about-text">
              <span className="eyebrow">About the store</span>
              <h2>{store.name}.</h2>
              {aboutParagraphs.length > 0
                ? aboutParagraphs.map((p, i) => <p key={i}>{p}</p>)
                : <p>{store.name} is a {store.seller_type === 'business' ? 'business' : 'creator'} store on Trendorabay{store.category ? `, specialising in ${store.category}` : ''}.</p>}
            </div>
            <div className="about-facts">
              <h3>Store details</h3>
              <div className="fact-row">
                <div className="fact-label"><User size={13} /> Owner</div>
                <div className="fact-value">{ownerName}</div>
              </div>
              {location && (
                <div className="fact-row">
                  <div className="fact-label"><MapPin size={13} /> Location</div>
                  <div className="fact-value">{location}</div>
                </div>
              )}
              <div className="fact-row">
                <div className="fact-label"><Package size={13} /> Products</div>
                <div className="fact-value">{productCount} in {categories.length - 1} categor{categories.length - 1 === 1 ? 'y' : 'ies'}</div>
              </div>
              {store.category && (
                <div className="fact-row">
                  <div className="fact-label"><Tag size={13} /> Category</div>
                  <div className="fact-value">{store.category}</div>
                </div>
              )}
              {sinceYear && (
                <div className="fact-row">
                  <div className="fact-label"><Clock size={13} /> Selling since</div>
                  <div className="fact-value green">{sinceYear}</div>
                </div>
              )}
              {store.phone && (
                <div className="fact-row">
                  <div className="fact-label"><Phone size={13} /> Phone</div>
                  <div className="fact-value">{store.phone}</div>
                </div>
              )}
              {store.email && (
                <div className="fact-row">
                  <div className="fact-label"><Mail size={13} /> Email</div>
                  <div className="fact-value" style={{ wordBreak: 'break-all' }}>{store.email}</div>
                </div>
              )}
              {store.website && (
                <div className="fact-row">
                  <div className="fact-label"><Globe size={13} /> Website</div>
                  <div className="fact-value">
                    <a href={store.website.startsWith('http') ? store.website : `https://${store.website}`} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>
                      {store.website.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="ss-wrap">
          <div className="cta">
            <div className="cta-content">
              <h2>Questions about a product? <em>Message us directly.</em></h2>
              <p>{waNumber ? 'All orders and enquiries go straight to our WhatsApp — a real conversation with the person behind the store.' : `Get in touch with ${store.name} directly for orders and enquiries.`}</p>
            </div>
            <div className="cta-actions">
              {waNumber && (
                <a className="btn btn-wa btn-sm" href={waLink(waMsg())} target="_blank" rel="noreferrer">
                  <MessageCircle size={15} /> Chat on WhatsApp
                </a>
              )}
              {store.email && (
                <a className="btn btn-outline btn-sm" href={`mailto:${store.email}`}>
                  <Mail size={15} /> Email the store
                </a>
              )}
              <button className="btn btn-outline btn-sm" onClick={shareStore}>
                <Share2 size={15} /> Share this store
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BACK BAR */}
      <div className="ss-wrap" style={{ paddingBottom: '50px' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/store')}>
          <ArrowLeft size={14} /> Back to Marketplace
        </button>
      </div>

      {/* PRODUCT MODAL */}
      <div className={`overlay ${modalListing ? 'open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setModalListing(null); }}>
        {modalListing && (
          <div className="modal" role="dialog" aria-modal="true">
            <button className="modal-close" onClick={() => setModalListing(null)} aria-label="Close"><X size={15} /></button>
            <div className={`pm-img ${!modalListing.image_url ? 'no-img' : ''}`}>
              {modalListing.image_url && <img src={modalListing.image_url} alt={modalListing.title} />}
              {!modalListing.image_url && <ImageIcon size={52} />}
            </div>
            <div className="pm-body">
              <div className="pm-meta">
                <span className="cat">{modalListing.category || 'General'}</span>
                {modalListing.location && <span><MapPin size={11} /> {modalListing.location}</span>}
                {modalListing.listing_type === 'service' && <span><Tag size={11} /> Service</span>}
              </div>
              <h1 className="pm-title">{modalListing.title}</h1>
              {modalListing.description && <p className="pm-desc">{modalListing.description}</p>}

              <div className="pm-price-row">
                {modalListing.showcase ? (
                  <div className="pm-price showcase-label">Showcase — not for sale</div>
                ) : (
                  <>
                    <div className="pm-price"><small>KES</small>{Number(price(modalListing)).toLocaleString()}</div>
                    {hasSale(modalListing) && <span className="pm-strike">{fmt(modalListing.price)}</span>}
                    {hasSale(modalListing) && <span className="pm-save">Save {savePct(modalListing)}%</span>}
                  </>
                )}
              </div>

              <div className="pm-details">
                <div className="pm-detail"><span>Category</span><strong>{modalListing.category || '—'}</strong></div>
                <div className="pm-detail"><span>Location</span><strong>{modalListing.location || '—'}</strong></div>
                <div className="pm-detail"><span>Type</span><strong>{modalListing.listing_type === 'service' ? 'Service' : 'Product'}</strong></div>
                <div className="pm-detail"><span>Listed</span><strong>{modalListing.created_at ? new Date(modalListing.created_at).toLocaleDateString() : '—'}</strong></div>
              </div>

              <div className="pm-seller">
                {store.logo_url
                  ? <img className="av" src={store.logo_url} alt={store.name} style={{ objectFit: 'cover' }} />
                  : <div className="av" style={{ background: avGradient }}>{initials(store.name)}</div>}
                <div className="pm-seller-info">
                  <strong>{store.name} {!!store.owner_verified && <BadgeCheck size={12} color="var(--green)" style={{ verticalAlign: 'middle' }} />}</strong>
                  <span>{ownerName} · {store.seller_type === 'business' ? 'Business' : 'Creator'} store</span>
                </div>
              </div>

              <div className="pm-actions">
                {waNumber && (
                  <a className="btn btn-wa" href={waLink(waMsg(modalListing))} target="_blank" rel="noreferrer">
                    <MessageCircle size={15} /> Contact on WhatsApp
                  </a>
                )}
                {!modalListing.showcase && (
                  <button className="btn btn-solid" onClick={() => { handleAddToCart(modalListing); setModalListing(null); }}>
                    <ShoppingCart size={15} /> Add to cart
                  </button>
                )}
              </div>

              <div className="pm-wa-note">
                <Info size={14} />
                <span>{modalListing.showcase
                  ? (waNumber ? 'This is a showcase piece — contact the seller directly on WhatsApp for enquiries.' : 'This is a showcase piece, not listed for sale.')
                  : (waNumber ? 'Orders can be completed directly with the seller on WhatsApp, or through Trendorabay checkout.' : 'Purchases are handled through Trendorabay checkout.')}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* TOAST */}
      <div className={`ss-toast ${toast.show ? 'show' : ''} ${toast.type}`} role="status">
        {toast.type === 'error' ? <AlertCircle size={15} /> : toast.type === 'success' ? <CheckCircle2 size={15} /> : <Info size={15} />}
        <span>{toast.msg}</span>
      </div>
    </div>
  );
};

export default SellerStorePage;
