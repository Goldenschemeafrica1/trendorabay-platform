import React from 'react';
import './LandingPageSkeleton.css';
import '../pages/CommunityPage/CommunityDetailPage.css';

const ThreadSkeleton = () => (
  <div className="thread skeleton">
    <div className="thread-head">
      <div className="skeleton-image" style={{ width: 40, height: 40, minHeight: 40, borderRadius: '50%', flex: 'none' }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton-text" style={{ width: '30%', height: 13 }} />
        <div className="skeleton-text" style={{ width: '20%', height: 10 }} />
      </div>
    </div>
    <div className="skeleton-text" style={{ width: '85%', height: 12 }} />
    <div className="skeleton-text" style={{ width: '60%', height: 12 }} />
    <div className="skeleton-image" style={{ height: 200, minHeight: 200, borderRadius: 4 }} />
    <div className="thread-foot">
      <div className="skeleton-text" style={{ width: 120, height: 11 }} />
    </div>
  </div>
);

const CommunityDetailPageSkeleton = () => {
  return (
    <div className="community-detail-page">
      {/* Hero skeleton — mirrors .cd-hero layout */}
      <section className="cd-hero">
        <div className="hero-grid">
          <div className="hero-left">
            <div className="hero-left-main">
              <div className="skeleton-image" style={{ width: 96, height: 96, minHeight: 96, borderRadius: 4, flex: 'none' }} />
              <div className="hero-info" style={{ flex: 1 }}>
                <div className="skeleton-text" style={{ width: 80, height: 11 }} />
                <div className="skeleton-text" style={{ width: '55%', height: 26, marginTop: 4 }} />
                <div className="skeleton-text" style={{ width: '90%', height: 12 }} />
                <div className="skeleton-text" style={{ width: '70%', height: 12 }} />
                <div className="hero-badges" style={{ marginTop: 6 }}>
                  <div className="skeleton-text" style={{ width: 60, height: 18, borderRadius: 999 }} />
                  <div className="skeleton-text" style={{ width: 74, height: 18, borderRadius: 999 }} />
                </div>
                <div className="hero-cta" style={{ marginTop: 8 }}>
                  <div className="skeleton-button" style={{ width: 120, height: 34, borderRadius: 4 }} />
                  <div className="skeleton-button" style={{ width: 80, height: 34, borderRadius: 4 }} />
                </div>
              </div>
            </div>
          </div>
          <div className="hero-art">
            <div className="skeleton-image" style={{ width: '100%', height: 220, borderRadius: 4 }} />
          </div>
        </div>
        <div className="hero-stats">
          {[0, 1, 2, 3].map(i => (
            <div key={i}>
              <div className="skeleton-text" style={{ width: 42, height: 13 }} />
              <div className="skeleton-text" style={{ width: 56, height: 9 }} />
            </div>
          ))}
        </div>
      </section>

      {/* Tab bar skeleton */}
      <div className="cd-tabs">
        <div className="wrap">
          <div style={{ display: 'flex', gap: 8 }}>
            {[64, 88, 92, 56, 64, 52].map((w, i) => (
              <div key={i} className="skeleton-text" style={{ width: w, height: 30, borderRadius: 4, marginBottom: 0 }} />
            ))}
          </div>
        </div>
      </div>

      {/* Feed skeleton */}
      <section className="biz-section alt posts-section">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <div className="skeleton-text" style={{ width: 60, height: 11 }} />
              <div className="skeleton-text" style={{ width: 200, height: 22, marginTop: 11 }} />
              <div className="skeleton-text" style={{ width: 320, height: 12 }} />
            </div>
          </div>
          <div className="composer" style={{ cursor: 'default' }}>
            <div className="composer-top">
              <div className="skeleton-image" style={{ width: 40, height: 40, minHeight: 40, borderRadius: '50%', flex: 'none' }} />
              <div className="skeleton-text" style={{ flex: 1, height: 34, marginBottom: 0 }} />
              <div className="skeleton-button" style={{ width: 60, height: 30, borderRadius: 4, flex: 'none' }} />
            </div>
          </div>
          <div className="feed">
            <ThreadSkeleton />
            <ThreadSkeleton />
          </div>
        </div>
      </section>
    </div>
  );
};

export default CommunityDetailPageSkeleton;
