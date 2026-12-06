import React from 'react';
import '../../components/LandingPageSkeleton.css';

const StoryCardSkeleton = () => (
  <article className="story-card skeleton">
    <div className="story-img"><div className="skeleton-image" style={{ width: '100%', height: '100%' }} /></div>
    <div className="story-body">
      <div className="skeleton-text" style={{ width: '52px', height: '9px', margin: 0 }} />
      <div className="skeleton-text" style={{ width: '92%', height: '14px', margin: 0 }} />
      <div className="skeleton-text" style={{ width: '70%', height: '14px', margin: 0 }} />
      <div className="skeleton-text" style={{ width: '100%', height: '10px', margin: '4px 0 0' }} />
      <div className="story-byline" style={{ marginTop: '10px' }}>
        <div className="skeleton-button" style={{ width: '30px', height: '30px', borderRadius: '999px', margin: 0 }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <div className="skeleton-text" style={{ width: '80px', height: '10px', margin: 0 }} />
          <div className="skeleton-text" style={{ width: '60px', height: '9px', margin: 0 }} />
        </div>
      </div>
    </div>
  </article>
);

const StoriesPageSkeleton = () => {
  return (
    <div className="stories-page">
      {/* HERO SKELETON */}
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
            <div className="tile ta skeleton"><div className="skeleton-image" /></div>
            <div className="tile tb skeleton"><div className="skeleton-image" /></div>
            <div className="tile tc skeleton"><div className="skeleton-image" /></div>
          </div>
        </div>
      </section>

      {/* FEATURED STORY SKELETON */}
      <section className="featured-wrap">
        <div className="wrap">
          <div className="featured skeleton">
            <div className="featured-img"><div className="skeleton-image" style={{ width: '100%', height: '100%' }} /></div>
            <div className="featured-body">
              <div className="skeleton-text" style={{ width: '60px', height: '9px' }} />
              <div className="skeleton-text" style={{ width: '85%', height: '20px' }} />
              <div className="skeleton-text" style={{ width: '55%', height: '20px' }} />
              <div className="skeleton-text" style={{ width: '95%', height: '11px' }} />
              <div className="skeleton-text" style={{ width: '70%', height: '11px' }} />
              <div className="featured-byline" style={{ marginTop: '14px' }}>
                <div className="skeleton-button" style={{ width: '34px', height: '34px', borderRadius: '999px', margin: 0 }} />
                <div className="byline-info" style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <div className="skeleton-text" style={{ width: '90px', height: '10px', margin: 0 }} />
                  <div className="skeleton-text" style={{ width: '130px', height: '9px', margin: 0 }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TOOLBAR + GRID SKELETON */}
      <section className="toolbar-section">
        <div className="wrap">
          <div className="toolbar-row-top">
            <div className="chip-row">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="skeleton-button" style={{ width: `${64 + (i % 3) * 18}px`, height: '30px', borderRadius: '4px', margin: 0 }} />
              ))}
            </div>
          </div>
          <div className="toolbar-row-bottom">
            <div className="skeleton-text" style={{ width: '140px', height: '11px', margin: 0 }} />
            <div className="toolbar-controls">
              <div className="skeleton-button" style={{ width: '200px', height: '34px', borderRadius: '4px', margin: 0 }} />
              <div className="skeleton-button" style={{ width: '120px', height: '34px', borderRadius: '4px', margin: 0 }} />
            </div>
          </div>
          <div className="stories-grid">
            {[1, 2, 3, 4, 5, 6].map(i => <StoryCardSkeleton key={i} />)}
          </div>
        </div>
      </section>
    </div>
  );
};

export default StoriesPageSkeleton;
