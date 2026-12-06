import '../../components/LandingPageSkeleton.css';

const CardSkeleton = () => (
  <div className="product-card skeleton">
    <div className="product-img"><div className="skeleton-image" style={{ position: 'absolute', inset: 0 }} /></div>
    <div className="product-body" style={{ padding: '10px' }}>
      <div className="skeleton-text" style={{ width: '40%', height: '8px' }} />
      <div className="skeleton-text" style={{ width: '85%', height: '12px', marginTop: '6px' }} />
      <div className="skeleton-text" style={{ width: '60%', height: '10px', marginTop: '4px' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
        <div className="skeleton-text" style={{ width: '55px', height: '13px' }} />
        <div className="skeleton-button" style={{ width: '60px', height: '24px', borderRadius: '4px' }} />
      </div>
    </div>
  </div>
);

const SellerStorePageSkeleton = () => (
  <div className="seller-store-page">
    <section className="store-hero">
      <div className="hero-grid">
        <div className="hero-left">
          <div className="hero-left-main">
            <div className="hero-logo"><div className="skeleton-image" style={{ width: '100%', height: '100%', minHeight: '72px' }} /></div>
            <div className="hero-info">
              <div className="skeleton-text" style={{ width: '70px', height: '10px' }} />
              <div className="skeleton-text" style={{ width: '200px', height: '26px', marginTop: '8px' }} />
              <div className="skeleton-text" style={{ width: '100%', maxWidth: '480px', height: '12px', marginTop: '10px' }} />
              <div className="skeleton-text" style={{ width: '70%', maxWidth: '340px', height: '12px', marginTop: '6px' }} />
            </div>
          </div>
          <div className="hero-cta" style={{ marginTop: '18px' }}>
            <div className="skeleton-button" style={{ width: '160px', height: '34px', borderRadius: '4px' }} />
            <div className="skeleton-button" style={{ width: '90px', height: '34px', borderRadius: '4px' }} />
            <div className="skeleton-button" style={{ width: '80px', height: '34px', borderRadius: '4px' }} />
          </div>
        </div>
        <div className="hero-art">
          <div className="tile ta"><div className="skeleton-image" style={{ width: '100%', height: '100%', minHeight: '200px' }} /></div>
        </div>
      </div>
    </section>

    <div className="filters-wrap">
      <div className="filters-in">
        <div className="filter-row-top">
          <div className="skeleton-text" style={{ width: '90px', height: '14px' }} />
          <div className="filter-controls" style={{ display: 'flex', gap: '8px' }}>
            <div className="skeleton-button" style={{ width: '180px', height: '32px', borderRadius: '4px' }} />
            <div className="skeleton-button" style={{ width: '140px', height: '32px', borderRadius: '4px' }} />
          </div>
        </div>
        <div className="filter-row-bottom">
          <div className="chip-row" style={{ display: 'flex', gap: '8px' }}>
            {[70, 90, 60, 80].map((w, i) => (
              <div key={i} className="skeleton-button" style={{ width: `${w}px`, height: '28px', borderRadius: '999px' }} />
            ))}
          </div>
        </div>
      </div>
    </div>

    <section className="products-section">
      <div className="ss-wrap">
        <div className="products-grid">
          {[...Array(8)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    </section>
  </div>
);

export default SellerStorePageSkeleton;
