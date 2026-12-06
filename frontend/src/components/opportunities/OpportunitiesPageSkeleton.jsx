import React from 'react';
import '../LandingPageSkeleton.css';

const SecHeadSkeleton = () => (
  <div className="sec-head">
    <div className="sec-sub">
      <div className="skeleton-text skeleton-tag" />
      <div className="skeleton-text skeleton-section-title" />
      <div className="skeleton-text skeleton-description" style={{ width: '70%' }} />
    </div>
  </div>
);

const OpCardSkeleton = () => (
  <article className="opcard skeleton">
    <div className="op-top" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div className="skeleton-image" style={{ width: '34px', height: '34px', minHeight: '34px', borderRadius: '4px', flex: 'none' }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton-text" style={{ width: '55%', height: '9px' }} />
        <div className="skeleton-text" style={{ width: '35%', height: '7px' }} />
      </div>
      <div className="skeleton-text" style={{ width: '44px', height: '14px', borderRadius: '999px', flex: 'none', margin: 0 }} />
    </div>
    <div className="op-badges" style={{ display: 'flex', gap: '6px' }}>
      <div className="skeleton-text" style={{ width: '56px', height: '14px', borderRadius: '999px', margin: 0 }} />
      <div className="skeleton-text" style={{ width: '40px', height: '14px', borderRadius: '4px', margin: 0 }} />
    </div>
    <div className="skeleton-text skeleton-mini-title" />
    <div className="skeleton-text" style={{ width: '45%', height: '8px' }} />
    <div className="skeleton-text skeleton-excerpt" />
    <div className="skeleton-text skeleton-excerpt" style={{ width: '70%' }} />
    <div className="op-skills" style={{ display: 'flex', gap: '6px' }}>
      <div className="skeleton-text skeleton-mini-tag" />
      <div className="skeleton-text skeleton-mini-tag" />
      <div className="skeleton-text skeleton-mini-tag" />
    </div>
    <div className="op-foot" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div className="skeleton-text" style={{ width: '70px', height: '12px', margin: 0 }} />
      <div className="skeleton-button" style={{ width: '52px', height: '22px', borderRadius: '4px' }} />
    </div>
  </article>
);

const OpportunitiesPageSkeleton = () => {
  return (
    <div className="opportunities-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <div className="skeleton-text skeleton-kicker" />
            <div className="skeleton-text skeleton-title" />
            <div className="skeleton-text skeleton-title" style={{ width: '50%' }} />
            <div className="skeleton-text skeleton-description" />
            <div className="skeleton-text skeleton-description" style={{ width: '75%' }} />
            <div className="hero-cta">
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
      <section className="section" id="featured">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="featured-grid">
            {[...Array(3)].map((_, i) => <OpCardSkeleton key={i} />)}
          </div>
        </div>
      </section>

      {/* Browse */}
      <section className="section alt" id="browse">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="chips">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="skeleton-text" style={{ width: i === 0 ? '30px' : '70px', height: '24px', borderRadius: '4px', margin: 0 }} />
            ))}
          </div>
          <div className="filter-bar skeleton" style={{ minHeight: '60px' }} />
          <div className="opp-grid">
            {[...Array(6)].map((_, i) => <OpCardSkeleton key={i} />)}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section" id="how">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="steps">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="step skeleton">
                <div className="skeleton-image" style={{ width: '40px', height: '40px', minHeight: '40px', borderRadius: '4px' }} />
                <div className="skeleton-text skeleton-mini-title" />
                <div className="skeleton-text skeleton-excerpt" />
                <div className="skeleton-text skeleton-excerpt" style={{ width: '65%' }} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default OpportunitiesPageSkeleton;
