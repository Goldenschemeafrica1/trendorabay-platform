import React from 'react';
import '../../components/LandingPageSkeleton.css';

const CreatorCardSkeleton = () => (
  <div className="ccard skeleton">
    <div className="ccard-top">
      <div className="skeleton-image" style={{ width: '38px', height: '38px', minHeight: '38px', borderRadius: '50%', flex: 'none' }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton-text" style={{ width: '55%', height: '10px' }} />
        <div className="skeleton-text" style={{ width: '40%', height: '8px' }} />
        <div className="skeleton-text" style={{ width: '30%', height: '7px' }} />
      </div>
    </div>
    <div className="skeleton-text" style={{ width: '64px', height: '16px', borderRadius: '999px' }} />
    <div className="skeleton-text skeleton-excerpt" />
    <div className="skeleton-text skeleton-excerpt" style={{ width: '75%' }} />
    <div className="ccard-tags">
      <div className="skeleton-text skeleton-mini-tag" />
      <div className="skeleton-text skeleton-mini-tag" />
      <div className="skeleton-text skeleton-mini-tag" />
    </div>
    <div className="ccard-thumbs">
      <div className="skeleton-image" style={{ minHeight: 0, aspectRatio: '1', borderRadius: 0 }} />
      <div className="skeleton-image" style={{ minHeight: 0, aspectRatio: '1', borderRadius: 0 }} />
      <div className="skeleton-image" style={{ minHeight: 0, aspectRatio: '1', borderRadius: 0 }} />
    </div>
    <div className="ccard-foot">
      <div className="skeleton-button" style={{ flex: 1, height: '26px', borderRadius: '4px' }} />
      <div className="skeleton-button" style={{ flex: 1, height: '26px', borderRadius: '4px' }} />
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

const CreatorsPageSkeleton = () => {
  return (
    <div className="creators-page">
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

      {/* Pillars */}
      <section className="section alt" id="pillars">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="pillars">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="pillar skeleton">
                <div className="skeleton-image" style={{ width: '36px', height: '36px', minHeight: '36px', borderRadius: '4px' }} />
                <div className="skeleton-text skeleton-mini-title" />
                <div className="skeleton-text skeleton-excerpt" />
                <div className="skeleton-text skeleton-excerpt" style={{ width: '65%' }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Directory */}
      <section className="section alt" id="directory">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="hire-chips" style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="skeleton-text" style={{ width: '72px', height: '24px', borderRadius: '999px', margin: 0 }} />
            ))}
          </div>
          <div className="filter-bar skeleton" style={{ minHeight: '60px' }} />
          <div className="creator-grid">
            {[...Array(6)].map((_, i) => <CreatorCardSkeleton key={i} />)}
          </div>
        </div>
      </section>
    </div>
  );
};

export default CreatorsPageSkeleton;
export { CreatorCardSkeleton };
