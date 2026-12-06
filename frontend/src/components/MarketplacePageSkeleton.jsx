import React from 'react';
import './LandingPageSkeleton.css';

const PCardSkeleton = () => (
  <div className="pcard skeleton">
    <div className="pcard-media"><div className="skeleton-image" /></div>
    <div className="pcard-body">
      <div className="skeleton-text" style={{ width: '45px', height: '8px' }} />
      <div className="skeleton-text skeleton-excerpt" />
      <div className="skeleton-text skeleton-excerpt" style={{ width: '60%' }} />
    </div>
    <div className="pcard-foot">
      <div className="skeleton-text" style={{ width: '50px', height: '12px', margin: 0 }} />
      <div className="skeleton-button" style={{ width: '56px', height: '24px', borderRadius: '4px' }} />
    </div>
  </div>
);

const SecHeadSkeleton = () => (
  <div className="sec-head">
    <div className="sec-sub">
      <div className="skeleton-text skeleton-tag" />
      <div className="skeleton-text skeleton-section-title" />
      <div className="skeleton-text skeleton-description" style={{ width: '70%' }} />
    </div>
    <div className="skeleton-text skeleton-link" />
  </div>
);

const MarketplacePageSkeleton = () => {
  return (
    <div className="store-page">
      {/* Hero Skeleton — mirrors .hero / .hero-grid / .hero-art layout */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="skeleton-text skeleton-kicker" />
            <div className="skeleton-text skeleton-title" />
            <div className="skeleton-text skeleton-title" style={{ width: '55%' }} />
            <div className="skeleton-text skeleton-description" />
            <div className="skeleton-text skeleton-description" style={{ width: '70%' }} />
            <div className="hero-cta">
              <div className="skeleton-button skeleton-hero-btn" />
              <div className="skeleton-button skeleton-hero-btn" />
              <div className="skeleton-button skeleton-hero-btn" />
            </div>
          </div>
          <div className="hero-art">
            <div className="tile t2 skeleton"><div className="skeleton-image" /></div>
            <div className="tile t3 skeleton"><div className="skeleton-image" /></div>
            <div className="tile t1 skeleton"><div className="skeleton-image" /></div>
          </div>
        </div>
      </section>

      {/* Trending Skeleton */}
      <section className="section" id="trending">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="product-grid">
            {[1, 2, 3, 4, 5].map((i) => <PCardSkeleton key={i} />)}
          </div>
        </div>
      </section>

      {/* Official Merch Skeleton */}
      <section className="section alt" id="merch">
        <div className="wrap">
          <div className="merch-panel">
            <div className="merch-head">
              <div>
                <div className="skeleton-text skeleton-section-title" />
                <div className="skeleton-text skeleton-description" style={{ width: '70%' }} />
                <div className="skeleton-text skeleton-description" style={{ width: '50%' }} />
              </div>
              <div className="skeleton-text skeleton-link" />
            </div>
            <div className="product-grid">
              {[1, 2, 3, 4, 5].map((i) => <PCardSkeleton key={i} />)}
            </div>
          </div>
        </div>
      </section>

      {/* All Products Skeleton */}
      <section className="section" id="all-products">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="filter-bar skeleton" style={{ display: 'flex', gap: '9px', marginBottom: '18px' }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton-text" style={{ width: '120px', height: '34px', margin: 0 }} />
            ))}
          </div>
          <div className="product-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => <PCardSkeleton key={i} />)}
          </div>
        </div>
      </section>
    </div>
  );
};

export default MarketplacePageSkeleton;
