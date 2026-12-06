import React from 'react';
import '../../components/LandingPageSkeleton.css';

export const BusinessCardSkeleton = () => (
  <div className="bcard skeleton">
    <div className="bcard-top">
      <div className="skeleton-image" style={{ width: '38px', height: '38px', minHeight: '38px', borderRadius: '4px', flex: 'none' }} />
      <div className="bcard-info" style={{ flex: 1 }}>
        <div className="skeleton-text" style={{ width: '55%', height: '10px' }} />
        <div className="skeleton-text" style={{ width: '40%', height: '8px' }} />
        <div className="skeleton-text" style={{ width: '30%', height: '7px' }} />
      </div>
    </div>
    <div className="bcard-badges" style={{ display: 'flex', gap: '6px' }}>
      <div className="skeleton-text" style={{ width: '44px', height: '14px', borderRadius: '999px', margin: 0 }} />
      <div className="skeleton-text" style={{ width: '36px', height: '14px', borderRadius: '999px', margin: 0 }} />
    </div>
    <div className="skeleton-text skeleton-excerpt" />
    <div className="skeleton-text skeleton-excerpt" style={{ width: '70%' }} />
    <div className="bcard-foot">
      <div className="skeleton-button" style={{ width: '84px', height: '24px', borderRadius: '4px' }} />
    </div>
  </div>
);

export const StoreCardSkeleton = () => (
  <div className="store-card skeleton">
    <div className="store-head">
      <div className="skeleton-image" style={{ width: '38px', height: '38px', minHeight: '38px', borderRadius: '4px', flex: 'none' }} />
      <div className="store-info" style={{ flex: 1 }}>
        <div className="skeleton-text" style={{ width: '55%', height: '10px' }} />
        <div className="skeleton-text" style={{ width: '40%', height: '8px' }} />
        <div className="skeleton-text" style={{ width: '30%', height: '7px' }} />
      </div>
    </div>
    <div className="skeleton-text skeleton-excerpt" />
    <div className="skeleton-text" style={{ width: '60px', height: '12px' }} />
    <div className="store-foot">
      <div className="skeleton-button" style={{ width: '84px', height: '24px', borderRadius: '4px' }} />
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
  </div>
);

const BusinessPageSkeleton = () => {
  return (
    <div className="business-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <div className="skeleton-text skeleton-kicker" />
            <div className="skeleton-text skeleton-title" />
            <div className="skeleton-text skeleton-title" style={{ width: '55%' }} />
            <div className="skeleton-text skeleton-description" />
            <div className="skeleton-text skeleton-description" style={{ width: '75%' }} />
            <div className="hero-cta">
              <div className="skeleton-button skeleton-hero-btn" />
              <div className="skeleton-button skeleton-hero-btn" />
              <div className="skeleton-button skeleton-hero-btn" />
            </div>
          </div>
          <div className="hero-art">
            <div className="tile tb skeleton"><div className="skeleton-image" /></div>
            <div className="tile tc skeleton"><div className="skeleton-image" /></div>
            <div className="tile ta skeleton"><div className="skeleton-image" /></div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="section alt" id="featured">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="biz-grid">
            {[...Array(3)].map((_, i) => <BusinessCardSkeleton key={i} />)}
          </div>
        </div>
      </section>

      {/* Directory */}
      <section className="section" id="directory">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="chips" style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-text" style={{ width: '64px', height: '24px', borderRadius: '4px', margin: 0 }} />
            ))}
          </div>
          <div className="filter-bar skeleton" style={{ minHeight: '60px' }} />
          <div className="biz-grid">
            {[...Array(6)].map((_, i) => <BusinessCardSkeleton key={i} />)}
          </div>
        </div>
      </section>

      {/* Stores */}
      <section className="section" id="stores">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="store-grid">
            {[...Array(6)].map((_, i) => <StoreCardSkeleton key={i} />)}
          </div>
        </div>
      </section>
    </div>
  );
};

export default BusinessPageSkeleton;
