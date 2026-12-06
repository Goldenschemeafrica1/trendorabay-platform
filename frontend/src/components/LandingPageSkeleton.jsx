import React from 'react';
import './LandingPageSkeleton.css';

const LandingPageSkeleton = () => {
  return (
    <section className="landing-page">
      <div className="nl-container">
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

        {/* Latest Stories Skeleton */}
        <section className="nl-section">
          <div className="nl-section-head">
            <div className="skeleton-text skeleton-section-title" />
            <div className="skeleton-text skeleton-link" />
          </div>
          <div className="nl-trending">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="nl-story-card skeleton">
                <div className="nl-card-img">
                  <div className="skeleton-image" />
                  <div className="skeleton-text skeleton-label" />
                </div>
                <div className="nl-card-body">
                  <div className="nl-card-tags">
                    <div className="skeleton-text skeleton-tag" />
                    <div className="skeleton-text skeleton-country" />
                  </div>
                  <div className="skeleton-text skeleton-card-title" />
                  <div className="skeleton-text skeleton-card-title" style={{ width: '65%' }} />
                  <div className="skeleton-text skeleton-excerpt" />
                  <div className="skeleton-text skeleton-excerpt" />
                  <div className="skeleton-text skeleton-excerpt" style={{ width: '60%' }} />
                  <div className="skeleton-text skeleton-meta" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Access Cards Skeleton */}
        <section className="nl-section nl-quick-section">
          <div className="nl-quick-access">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="nl-quick-card skeleton">
                <div className="skeleton-text skeleton-card-title" style={{ width: '60%' }} />
                <div className="skeleton-text skeleton-excerpt" />
                <div className="skeleton-text skeleton-excerpt" style={{ width: '80%' }} />
                <div className="skeleton-text skeleton-meta" />
              </div>
            ))}
          </div>
        </section>

        {/* Magazines Skeleton */}
        <section className="nl-section">
          <div className="nl-store-view">
            <div className="nl-section-head">
              <div>
                <div className="skeleton-text skeleton-tag" />
                <div className="skeleton-text skeleton-section-title" />
              </div>
              <div className="skeleton-text skeleton-link" />
            </div>
            <div className="nl-magazine-hero skeleton">
              <div className="nl-mag-cover skeleton">
                <div className="skeleton-image" />
              </div>
              <div>
                <div className="skeleton-text skeleton-kicker" />
                <div className="skeleton-text skeleton-heading" />
                <div className="skeleton-text skeleton-desc" />
                <div className="skeleton-text skeleton-price" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
};

export default LandingPageSkeleton;
