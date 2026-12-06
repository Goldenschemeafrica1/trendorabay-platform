import React from 'react';
import './LandingPageSkeleton.css';

const TileSkeleton = () => (
  <div className="community-tile skeleton">
    <div className="community-tile-cover"><div className="skeleton-image" /></div>
    <div className="skeleton-text skeleton-card-title" style={{ width: '55%' }} />
    <div className="skeleton-text skeleton-excerpt" />
    <div className="skeleton-text skeleton-excerpt" />
    <div className="skeleton-text skeleton-excerpt" style={{ width: '60%' }} />
    <div className="skeleton-text skeleton-meta" />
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

const CommunityPageSkeleton = () => {
  return (
    <div className="community-page">
      {/* Hero Skeleton — mirrors .hero / .hero-grid / .hero-art layout */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <div className="skeleton-text skeleton-kicker" />
            <div className="skeleton-text skeleton-title" />
            <div className="skeleton-text skeleton-title" style={{ width: '55%' }} />
            <div className="skeleton-text skeleton-description" />
            <div className="skeleton-text skeleton-description" style={{ width: '70%' }} />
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

      {/* Featured Communities Skeleton */}
      <section className="section alt" id="featured">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="featured-grid">
            {[1, 2, 3].map((i) => <TileSkeleton key={i} />)}
          </div>
        </div>
      </section>

      {/* All Communities Skeleton */}
      <section className="section alt" id="browse">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="chips">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton-text" style={{ width: '70px', height: '26px', borderRadius: '4px' }} />
            ))}
          </div>
          <div className="filter-bar skeleton">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton-text" style={{ width: '100%', height: '32px', margin: 0 }} />
            ))}
          </div>
          <div className="communities-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <TileSkeleton key={i} />)}
          </div>
        </div>
      </section>

      {/* Discussions Skeleton */}
      <section className="section" id="discussions">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="discussion-grid">
            <div className="feed">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="discussion-card skeleton">
                  <div className="disc-top">
                    <div className="skeleton-text" style={{ width: '34px', height: '34px', borderRadius: '50%', margin: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div className="skeleton-text" style={{ width: '120px', height: '11px' }} />
                      <div className="skeleton-text" style={{ width: '60px', height: '9px', margin: 0 }} />
                    </div>
                  </div>
                  <div className="skeleton-text skeleton-card-title" style={{ width: '75%' }} />
                  <div className="skeleton-text skeleton-excerpt" />
                  <div className="skeleton-text skeleton-excerpt" style={{ width: '55%' }} />
                  <div className="skeleton-text skeleton-meta" />
                </div>
              ))}
            </div>
            <aside className="sidebar">
              {[1, 2, 3].map((i) => (
                <div key={i} className="side-card skeleton">
                  <div className="skeleton-text skeleton-card-title" style={{ width: '50%' }} />
                  <div className="skeleton-text skeleton-excerpt" />
                  <div className="skeleton-text skeleton-excerpt" />
                  <div className="skeleton-text skeleton-excerpt" style={{ width: '65%' }} />
                </div>
              ))}
            </aside>
          </div>
        </div>
      </section>

      {/* Events Skeleton */}
      <section className="section alt" id="events">
        <div className="wrap">
          <SecHeadSkeleton />
          <div className="events-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="event-card skeleton">
                <div className="event-cover"><div className="skeleton-image" /></div>
                <div className="event-body">
                  <div className="skeleton-text skeleton-tag" />
                  <div className="skeleton-text skeleton-card-title" style={{ width: '70%' }} />
                  <div className="skeleton-text skeleton-excerpt" />
                  <div className="skeleton-text skeleton-excerpt" style={{ width: '60%' }} />
                  <div className="skeleton-text skeleton-meta" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default CommunityPageSkeleton;
