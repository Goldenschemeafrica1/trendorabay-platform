import React from 'react';
import '../../components/LandingPageSkeleton.css';
import './BusinessDetailPage.css';

const SectionSkeleton = ({ titleWidth = '30%' }) => (
  <section className="biz-section">
    <div className="wrap" style={{ maxWidth: '1180px' }}>
      <div className="sec-head">
        <div className="skeleton-text" style={{ width: titleWidth, height: '20px', marginBottom: '8px' }} />
        <div className="skeleton-text" style={{ width: '50%', height: '11px' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="skeleton" style={{ border: '1px solid var(--line)', borderRadius: '14px', padding: '18px', minHeight: '120px' }}>
            <div className="skeleton-text" style={{ width: '40%', height: '12px', marginBottom: '12px' }} />
            <div className="skeleton-text skeleton-excerpt" />
            <div className="skeleton-text skeleton-excerpt" style={{ width: '70%' }} />
          </div>
        ))}
      </div>
    </div>
  </section>
);

const BusinessDetailPageSkeleton = () => {
  return (
    <div className="business-detail-page">
      {/* Store Hero */}
      <section className="store-hero">
        <div className="hero-grid">
          <div className="hero-left">
            <div className="hero-left-main">
              <div className="skeleton-image" style={{ width: '120px', height: '120px', borderRadius: '4px', flex: 'none' }} />
              <div className="hero-info">
                <div className="skeleton-text" style={{ width: '60px', height: '9px', marginBottom: '10px' }} />
                <div className="skeleton-text" style={{ width: '70%', height: '24px', marginBottom: '10px' }} />
                <div className="skeleton-text" style={{ width: '90%', height: '11px' }} />
              </div>
            </div>
            <div className="hero-cta" style={{ display: 'flex', gap: '10px' }}>
              <div className="skeleton-button" style={{ width: '130px', height: '28px', borderRadius: '4px' }} />
              <div className="skeleton-button" style={{ width: '80px', height: '28px', borderRadius: '4px' }} />
              <div className="skeleton-button" style={{ width: '70px', height: '28px', borderRadius: '4px' }} />
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta skeleton"><div className="skeleton-image" /></div>
            <div className="tile tb skeleton"><div className="skeleton-image" /></div>
            <div className="tile tc skeleton"><div className="skeleton-image" /></div>
          </div>
        </div>
      </section>

      {/* Sticky Nav */}
      <div className="nav-wrap">
        <div className="nav-inner" style={{ maxWidth: '1180px' }}>
          {[...Array(7)].map((_, i) => (
            <div key={i} className="skeleton-text" style={{ width: '70px', height: '16px', margin: '14px 18px', flex: 'none' }} />
          ))}
        </div>
      </div>

      {/* Content Sections */}
      <SectionSkeleton titleWidth="35%" />
      <section className="biz-section alt">
        <div className="wrap" style={{ maxWidth: '1180px' }}>
          <div className="sec-head">
            <div className="skeleton-text" style={{ width: '25%', height: '20px', marginBottom: '8px' }} />
            <div className="skeleton-text" style={{ width: '45%', height: '11px' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ border: '1px solid var(--line)', borderRadius: '14px', overflow: 'hidden' }}>
                <div className="skeleton-image" style={{ width: '100%', aspectRatio: '4/3' }} />
                <div style={{ padding: '12px' }}>
                  <div className="skeleton-text" style={{ width: '60%', height: '11px', marginBottom: '8px' }} />
                  <div className="skeleton-text" style={{ width: '40%', height: '10px' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <SectionSkeleton titleWidth="30%" />
    </div>
  );
};

export default BusinessDetailPageSkeleton;
