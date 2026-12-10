import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../store/hooks/useCart';
import merchService from '../../services/merchService';
import listingService from '../../services/listingService';
import MarketplacePageSkeleton from '../../components/MarketplacePageSkeleton';
import { listingSlug } from '../../utils/slug';
import './MarketplacePage.css';

const MarketplacePage = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ search: '', category: '', type: '', seller: '', price: '', sort: 'newest' });
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Load products
  useEffect(() => {
    const fetchProducts = async () => {
      const startTime = Date.now();
      try {
        const response = await merchService.getProducts();

        let products = [];

        if (Array.isArray(response)) {
          products = response;
        } else if (response && Array.isArray(response.data)) {
          products = response.data;
        }

        // Transform data to match frontend expectations
        const transformed = products.map(product => ({
          ...product,
          image: product.image_url || product.image || '/images/product-placeholder.jpg',
          category: product.category || 'Fashion',
          seller: product.seller || 'Official Trendorabay',
          community: product.community || 'Official',
          isOfficial: true
        }));

        setProducts(transformed);
      } catch (error) {
        console.error('Error fetching products:', error);
        setProducts([]);
      }

      // Fetch user marketplace listings
      try {
        const [listingsRes, categoriesRes] = await Promise.all([
          listingService.getPublicListings(),
          listingService.getCategories()
        ]);

        if (listingsRes.success) {
          const transformed = listingsRes.data.map(l => ({
            id: `listing-${l.id}`,
            listingId: l.id,
            slug: l.slug || listingSlug(l),
            name: l.title,
            description: l.description,
            image: l.image_url || '/images/product-placeholder.jpg',
            category: l.category || 'General',
            seller: l.seller || 'Creator',
            sellerType: l.seller_type || 'creator',
            storeSlug: l.store_slug,
            sellerLogo: l.seller_logo || '',
            whatsapp: l.seller_whatsapp || l.seller_phone || '',
            location: l.location,
            price: l.sale_price ?? l.price,
            originalPrice: l.sale_price ? l.price : null,
            showcase: !!l.showcase,
            listingType: l.listing_type,
            status: l.status,
            views: l.views || 0,
            createdAt: l.created_at,
            isUserListing: true
          }));
          setListings(transformed);
        }

        if (categoriesRes.success) {
          setCategories(categoriesRes.data);
        }
      } catch (error) {
        console.error('Error fetching user listings:', error);
      } finally {
        const elapsed = Date.now() - startTime;
        const remainingTime = Math.max(0, 800 - elapsed);
        setTimeout(() => setLoading(false), remainingTime);
      }
    };

    fetchProducts();
  }, []);

  // Format price
  const formatPrice = (price) => {
    if (price === undefined || price === null) return 'KES 0';
    const numPrice = typeof price === 'string' ? parseFloat(price) : price;
    if (isNaN(numPrice)) return 'KES 0';
    return `KES ${numPrice.toLocaleString('en-KE')}`;
  };

  const hasSale = (p) => p.originalPrice && parseFloat(p.originalPrice) > parseFloat(p.price);

  const renderPrice = (product) => {
    if (hasSale(product)) {
      return (
        <div className="pcard-price has-sale">
          <span className="price-was"><em>Was</em> {formatPrice(product.originalPrice)}</span>
          <span className="price-now"><em>Now</em> {formatPrice(product.price)}</span>
        </div>
      );
    }
    return <div className="pcard-price">{formatPrice(product.price)}</div>;
  };

  const handleBuyNow = (product) => {
    const wa = (product.whatsapp || '').replace(/[^\d]/g, '');
    if (wa) {
      const price = !product.showcase && product.price ? `KES ${Number(product.price).toLocaleString()}` : '';
      const msg = product.showcase
        ? `Hi ${product.seller}! I saw "${product.name}" on Trendorabay and I'd love to know more about your work.`
        : `Hi ${product.seller}! I'm interested in "${product.name}"${price ? ` (${price})` : ''} on Trendorabay. Is it still available?`;
      window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      return;
    }
    if (!product.showcase) handleAddToCart(product);
  };

  const productUrl = (p) => (p.isUserListing || p.slug ? `/product/${p.slug}` : `/merch/${p.id}`);

  const renderCardFoot = (product) => (
    <>
      {product.showcase ? (
        <div className="pcard-price"><small>Showcase</small></div>
      ) : renderPrice(product)}
      {(!product.showcase || product.whatsapp) && (
        <button className="pcard-buy" onClick={(e) => { e.stopPropagation(); handleBuyNow(product); }}>{product.showcase ? 'Enquire' : 'Buy Now'}</button>
      )}
    </>
  );

  const handleAddToCart = (product) => {
    const cartItem = {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: '',
      color: '',
      quantity: 1
    };

    addToCart(cartItem);
    setToastMessage(`${product.name} added to cart`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2200);
  };

  // Separate official and community products
  const officialProducts = products.filter(p => p.isOfficial);

  // User product listings + official products combined for browsing (services stay in their own section)
  const productListings = listings.filter(l => l.listingType !== 'service');
  const allProducts = [...productListings, ...products];

  // Apply filter bar selections
  const searchTerm = filters.search.trim().toLowerCase();
  const filteredProducts = allProducts.filter(p => {
    const matchSearch = !searchTerm ||
      p.name?.toLowerCase().includes(searchTerm) ||
      p.seller?.toLowerCase().includes(searchTerm) ||
      p.category?.toLowerCase().includes(searchTerm) ||
      p.location?.toLowerCase().includes(searchTerm);
    const matchCategory = !filters.category || p.category === filters.category;
    const matchType = !filters.type ||
      (filters.type === 'service' ? p.listingType === 'service' : p.listingType !== 'service');
    const matchSeller = !filters.seller ||
      (filters.seller === 'official' ? p.isOfficial : !p.isOfficial && (p.sellerType === filters.seller || (filters.seller === 'creator' && !p.sellerType)));
    const price = parseFloat(p.price) || 0;
    const matchPrice = !filters.price ||
      (filters.price === 'low' && price < 5000) ||
      (filters.price === 'mid' && price >= 5000 && price <= 15000) ||
      (filters.price === 'high' && price > 15000 && price <= 50000) ||
      (filters.price === 'top' && price > 50000);
    return matchSearch && matchCategory && matchType && matchSeller && matchPrice;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (filters.sort === 'priceLow') return (parseFloat(a.price) || 0) - (parseFloat(b.price) || 0);
    if (filters.sort === 'priceHigh') return (parseFloat(b.price) || 0) - (parseFloat(a.price) || 0);
    if (filters.sort === 'popular') return (b.views || 0) - (a.views || 0);
    return new Date(b.createdAt || b.created_at || 0) - new Date(a.createdAt || a.created_at || 0);
  });

  const updateFilter = (key) => (e) => setFilters(prev => ({ ...prev, [key]: e.target.value }));
  const resetFilters = () => setFilters({ search: '', category: '', type: '', seller: '', price: '', sort: 'newest' });

  // Trending: user product listings first (promoted before published), then official products
  const trendingProducts = [
    ...productListings.filter(l => l.status === 'promoted'),
    ...productListings.filter(l => l.status !== 'promoted'),
    ...products
  ].slice(0, 5);

  // Services section: service-type listings from real users
  const services = listings
    .filter(l => l.listingType === 'service')
    .map(l => ({
      name: l.name,
      category: l.category,
      desc: l.description || `${l.category} service${l.location ? ` in ${l.location}` : ''}.`,
      price: formatPrice(l.price),
      seller: l.seller,
      image: l.image,
      type: l.sellerType,
      slug: l.slug
    }));

  // Sellers grid: real sellers derived from listings + official store
  const sellerMap = new Map();
  listings.forEach(l => {
    const key = l.seller;
    if (!sellerMap.has(key)) {
      sellerMap.set(key, { name: l.seller, type: l.sellerType || 'creator', products: 0, storeSlug: l.storeSlug });
    }
    sellerMap.get(key).products += 1;
  });
  const sellers = [
    { name: 'Trendorabay', type: 'official', stats: { products: products.length, rating: 4.9 } },
    ...Array.from(sellerMap.values()).map(s => ({
      name: s.name,
      type: s.type,
      storeSlug: s.storeSlug,
      stats: { products: s.products, rating: 5.0 }
    }))
  ];

  if (loading) {
    return <MarketplacePageSkeleton />;
  }

  return (
    <div className="store-page">
      {/* Hero Section - Keep existing */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">Trendorabay Marketplace</div>
            <h1>The store for the culture.</h1>
            <p>Discover official Trendorabay merchandise and products created by the people, creators and businesses inside our communities.</p>
            <div className="hero-cta">
              <button 
                className="dark-btn"
                onClick={() => navigate('/seller-registration')}
              >
                Start Selling
              </button>
              <button 
                className="light-btn"
                onClick={() => document.getElementById('merch').scrollIntoView({ behavior: 'smooth' })}
              >
                Shop Official Merch
              </button>
              <button 
                className="light-btn"
                onClick={() => document.getElementById('services').scrollIntoView({ behavior: 'smooth' })}
              >
                Browse Services
              </button>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile t1">
              <img src="/landing-hero-3.jpeg" alt="Trendorabay Hoodie" />
            </div>
            <div className="tile t2">
              <img src="/landing-hero-1.jpeg" alt="Trendorabay Merchandise Bag" />
            </div>
            <div className="tile t3">
              <img src="/landing-hero-2.jpeg" alt="Trendorabay Smartwatch" />
            </div>
          </div>
        </div>
      </section>

      {/* Trending Section */}
      <section className="section" id="trending">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Trending</span>
              <h2 style={{marginTop: '11px'}}>Trending This Week</h2>
              <p>The products sellers are moving fastest — prints, garments, type, beats and motion templates.</p>
            </div>
            <a href="#all-products" className="btn btn-outline btn-sm" onClick={(e) => { e.preventDefault(); document.getElementById('all-products').scrollIntoView({ behavior: 'smooth' }); }}>See all →</a>
          </div>
          <div className="product-grid">
            {trendingProducts.map((product, index) => (
              <div key={index} className="pcard" onClick={() => navigate(productUrl(product))} role="link" tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') navigate(productUrl(product)); }}>
                <div className="pcard-media">
                  <img src={product.image} alt={product.name} />
                </div>
                <div className="pcard-body">
                  <div className="pcard-cat-row">
                    <div className="pcard-cat">{product.category}</div>
{product.seller && (
                        <span
                          className="pcard-store clickable"
                          role="link"
                          onClick={(e) => { e.stopPropagation(); product.storeSlug && navigate(`/store/${product.storeSlug}`); }}
                        >
                          {product.sellerLogo
                            ? <img className="pcard-store-logo" src={product.sellerLogo} alt="" />
                            : <span className="pcard-store-logo pcard-store-initial">{product.seller[0].toUpperCase()}</span>}
                          {product.seller}
                        </span>)}
                  </div>
                  <div className="pcard-name">{product.name}</div>
                </div>
                <div className="pcard-foot">
                  {renderCardFoot(product)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Official Merch Panel */}
      <section className="section alt" id="merch">
        <div className="wrap">
          <div className="merch-panel">
            <div className="merch-head">
              <div>
                <h2>Wear the Brand.<br /><em>Support the Community.</em></h2>
                <p>Official Trendorabay merchandise — designed in Africa, made in Africa. Every purchase funds creators, grants and community programmes on the platform.</p>
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => document.getElementById('all-products').scrollIntoView({ behavior: 'smooth' })}>Shop all merch →</button>
            </div>
            <div className="product-grid">
              {officialProducts.slice(0, 5).map((product, index) => (
                <div key={index} className="pcard">
                  <div className="pcard-media">
                    <img src={product.image} alt={product.name} />
                    <div className="pcard-badges">
                      <span className="pcard-badge official">Official</span>
                    </div>
                  </div>
                  <div className="pcard-body">
                    <div className="pcard-cat-row">
                      <div className="pcard-cat">{product.category}</div>
  {product.seller && (
                        <span
                          className="pcard-store clickable"
                          role="link"
                          onClick={(e) => { e.stopPropagation(); product.storeSlug && navigate(`/store/${product.storeSlug}`); }}
                        >
                          {product.sellerLogo
                            ? <img className="pcard-store-logo" src={product.sellerLogo} alt="" />
                            : <span className="pcard-store-logo pcard-store-initial">{product.seller[0].toUpperCase()}</span>}
                          {product.seller}
                        </span>)}
                    </div>
                    <div className="pcard-name">{product.name}</div>
                  </div>
                  <div className="pcard-foot">
                    {renderCardFoot(product)}
                  </div>
                  <div className="pcard-seller">
                    <div className="blogo bl-brand">TR</div>
                    Trendorabay
                    <span className="seller-type">Official</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="merch-note">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.5l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.9l6.1-.8z"/></svg>
              <span><strong>Proceeds go back to creators.</strong> A share of every merch sale funds grants, mentorship and community programmes on Trendorabay.</span>
            </div>
          </div>
        </div>
      </section>

      {/* All Products */}
      <section className="section" id="all-products">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">All Products</span>
              <h2 style={{marginTop: '11px'}}>Shop Everything</h2>
              <p>Filter by category, product type, seller type and price. Both creators and businesses sell here — including official Trendorabay merch.</p>
            </div>
          </div>

          <div className="filter-bar">
            <div className="field">
              <label>Search</label>
              <input type="text" placeholder="Product name, seller or keyword" value={filters.search} onChange={updateFilter('search')} />
            </div>
            <div className="field">
              <label>Category</label>
              <select value={filters.category} onChange={updateFilter('category')}>
                <option value="">All categories</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Type</label>
              <select value={filters.type} onChange={updateFilter('type')}>
                <option value="">All types</option>
                <option value="product">Products</option>
              </select>
            </div>
            <div className="field">
              <label>Seller</label>
              <select value={filters.seller} onChange={updateFilter('seller')}>
                <option value="">All sellers</option>
                <option value="official">Official only</option>
                <option value="creator">Creators only</option>
                <option value="business">Businesses only</option>
              </select>
            </div>
            <div className="field">
              <label>Price</label>
              <select value={filters.price} onChange={updateFilter('price')}>
                <option value="">Any price</option>
                <option value="low">Under KES 5,000</option>
                <option value="mid">KES 5,000 – 15,000</option>
                <option value="high">KES 15,000 – 50,000</option>
                <option value="top">KES 50,000+</option>
              </select>
            </div>
            <div className="field">
              <label>Sort by</label>
              <select value={filters.sort} onChange={updateFilter('sort')}>
                <option value="newest">Newest</option>
                <option value="priceLow">Price: Low to High</option>
                <option value="priceHigh">Price: High to Low</option>
                <option value="popular">Most popular</option>
              </select>
            </div>
            <button className="btn btn-outline" onClick={resetFilters}>Reset</button>
          </div>

          <div className="results-head">
            <p><b>{sortedProducts.length}</b> products found</p>
          </div>

          <div className="product-grid">
            {sortedProducts.map((product, index) => (
              <div key={product.id || index} className="pcard" onClick={() => navigate(productUrl(product))} role="link" tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') navigate(productUrl(product)); }}>
                <div className="pcard-media">
                  <img src={product.image} alt={product.name} />
                  <div className="pcard-badges">
                    {product.isOfficial && <span className="pcard-badge official">Official</span>}
                    {product.status === 'promoted' && <span className="pcard-badge new">Promoted</span>}
                  </div>
                </div>
                <div className="pcard-body">
                  <div className="pcard-cat-row">
                    <div className="pcard-cat">{product.category}{product.location ? ` · ${product.location}` : ''}</div>
{product.seller && (
                        <span
                          className="pcard-store clickable"
                          role="link"
                          onClick={(e) => { e.stopPropagation(); product.storeSlug && navigate(`/store/${product.storeSlug}`); }}
                        >
                          {product.sellerLogo
                            ? <img className="pcard-store-logo" src={product.sellerLogo} alt="" />
                            : <span className="pcard-store-logo pcard-store-initial">{product.seller[0].toUpperCase()}</span>}
                          {product.seller}
                        </span>)}
                  </div>
                  <div className="pcard-name">{product.name}</div>
                </div>
                <div className="pcard-foot">
                  {renderCardFoot(product)}
                </div>
              </div>
            ))}
          </div>
          {sortedProducts.length === 0 && (
            <p style={{textAlign: 'center', padding: '40px 0', color: '#666'}}>No products match your filters yet. <a href="#become-seller" onClick={(e) => { e.preventDefault(); document.getElementById('become-seller').scrollIntoView({ behavior: 'smooth' }); }}>Be the first to list one.</a></p>
          )}
        </div>
      </section>

      {/* Services */}
      <section className="section" id="services">
        <div className="wrap">
          <div className="svc-panel">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Services & Commissions</span>
              <h2 style={{marginTop: '11px'}}>Hire Directly from the Marketplace</h2>
              <p>Some sellers offer commissions, retainers and consultations alongside their products. Add to cart or enquire to start a conversation.</p>
            </div>
          </div>
          <div className="services-row">
            {services.length === 0 && (
              <p style={{padding: '20px 0', color: '#666'}}>No services listed yet — sellers can add services from their dashboard.</p>
            )}
            {services.map((service, index) => (
              <div key={index} className="svc-tile" onClick={() => service.slug && navigate(`/product/${service.slug}`)} role={service.slug ? 'link' : undefined}
                tabIndex={service.slug ? 0 : undefined}
                onKeyDown={(e) => { if (service.slug && e.key === 'Enter') navigate(`/product/${service.slug}`); }}>
                <img className="svc-img" src={service.image} alt={service.name} />
                <div className="svc-body">
                  <div className="svc-cat">{service.category}</div>
                  <div className="svc-name">{service.name}</div>
                  <p className="svc-desc">{service.desc}</p>
                  <div className="svc-seller">
                    <div className={`av av-${(index % 6) + 1}`}>{service.seller.substring(0, 2).toUpperCase()}</div>
                    {service.seller}
                  </div>
                  <div className="svc-foot">
                    <div className="svc-price"><small>From</small> {service.price}</div>
                    <button className="btn btn-outline btn-sm" onClick={(e) => { e.stopPropagation(); service.slug && navigate(`/product/${service.slug}`); }}>Enquire</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          </div>
        </div>
      </section>

      {/* Sellers */}
      <section className="section" id="sellers">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Sellers</span>
              <h2 style={{marginTop: '11px'}}>Creators, Businesses & Trendorabay</h2>
              <p>Both individual creators and established businesses sell on the Marketplace — along with the Trendorabay official store.</p>
            </div>
          </div>
          <div className="sellers-grid">
            {sellers.map((seller, index) => (
              <div
                key={index}
                className={`seller-tile ${seller.type === 'official' ? 'official' : ''} ${seller.storeSlug || seller.type === 'official' ? 'clickable' : ''}`}
                onClick={() => {
                  if (seller.storeSlug) navigate(`/store/${seller.storeSlug}`);
                  else if (seller.type === 'official') document.getElementById('merch')?.scrollIntoView({ behavior: 'smooth' });
                }}
                role={seller.storeSlug || seller.type === 'official' ? 'button' : undefined}
                tabIndex={seller.storeSlug || seller.type === 'official' ? 0 : undefined}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && seller.storeSlug) navigate(`/store/${seller.storeSlug}`);
                }}
              >
                <div className={`blogo bl-${(index % 8) + 1}`}>{seller.name.substring(0, 2).toUpperCase()}</div>
                <div className="seller-name">{seller.name}</div>
                <span className={`seller-type-badge ${seller.type}`}>{seller.type}</span>
                <div className="seller-stats">
                  <strong>{seller.stats.products}</strong> products
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Become a Seller CTA */}
      <section className="section alt" id="become-seller">
        <div className="wrap">
          <div className="become-seller">
            <div>
              <span className="eyebrow">Become a Seller</span>
              <h2 style={{marginTop: '11px'}}>Sell What You Make.<br />Reach Africa's Marketplace.</h2>
              <p>Whether you're a creator selling prints, typefaces or beats, or a business with a storefront, you can list products on the Trendorabay Marketplace and reach buyers across the continent.</p>
              <div className="bs-actions">
                <button className="btn btn-solid btn-lg" onClick={() => navigate('/seller-registration')}>Start Selling</button>
                <button className="btn btn-outline btn-lg" onClick={() => { setToastMessage('Opening seller guide — demo link.'); setShowToast(true); setTimeout(() => setShowToast(false), 2200); }}>Read Seller Guide</button>
              </div>
            </div>
            <ul className="bs-list">
              <li><span className="check">✓</span>List physical products or digital downloads</li>
              <li><span className="check">✓</span>Offer services and commissions</li>
              <li><span className="check">✓</span>Set your own prices and shipping</li>
              <li><span className="check">✓</span>Reach buyers across Africa</li>
              <li><span className="check">✓</span>No platform commission on your first sale</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Toast Notification */}
      {showToast && (
        <div className="toast show">
          {toastMessage}
        </div>
      )}

      {/* Toast Notification */}
      {showToast && (
        <div className="toast show">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default MarketplacePage;
