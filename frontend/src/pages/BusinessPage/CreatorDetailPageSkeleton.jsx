import React from 'react';
import '../../components/LandingPageSkeleton.css';
import './CreatorDetailPage.css';

const RowSkeleton = () => (
  <div className="c-row skeleton" style={{ cursor: 'default' }}>
    <div className="skeleton-image" style={{ width: '40px', height: '40px', borderRadius: '50%', flex: 'none' }} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div className="skeleton-text" style={{ width: '70%', height: '11px', marginBottom: '6px' }} />
      <div className="skeleton-text" style={{ width: '50%', height: '9px', marginBottom: '5px' }} />
      <div className="skeleton-text" style={{ width: '35%', height: '8px' }} />
    </div>
  </div>
);

const CreatorDetailPageSkeleton = () => {
  return (
    <div className="creator-detail-page">
      {/* Page Hero */}
      <section className="page-hero">
        <div className="wrap">
          <div className="skeleton-text skeleton-tag" />
          <div className="skeleton-text skeleton-title" />
          <div className="skeleton-text skeleton-description" style={{ width: '70%' }} />
        </div>
      </section>

      {/* Master-Detail Layout */}
      <main className="wrap">
        <div className="detail-layout">

          {/* Left: Creator List */}
          <aside className="creator-list">
            <div className="list-head">
              <div className="skeleton-text" style={{ width: '45%', height: '16px', marginBottom: '8px' }} />
              <div className="skeleton-text" style={{ width: '60%', height: '10px', marginBottom: '12px' }} />
              <div className="skeleton-text" style={{ width: '100%', height: '34px', borderRadius: '4px' }} />
            </div>
            <div className="list-scroll">
              {[...Array(6)].map((_, i) => <RowSkeleton key={i} />)}
            </div>
          </aside>

          {/* Right: Detail Panel */}
          <section className="detail-panel">
            <div className="dp-card">
              {/* Header */}
              <div className="dp-head">
                <div className="skeleton-image" style={{ width: '72px', height: '72px', borderRadius: '50%', flex: 'none' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="skeleton-text" style={{ width: '55%', height: '18px', marginBottom: '8px' }} />
                  <div className="skeleton-text" style={{ width: '40%', height: '11px', marginBottom: '6px' }} />
                  <div className="skeleton-text" style={{ width: '30%', height: '10px', marginBottom: '10px' }} />
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="skeleton-text" style={{ width: '64px', height: '20px', borderRadius: '999px', margin: 0 }} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="dp-stats">
                {[...Array(4)].map((_, i) => (
                  <div className="dp-stat" key={i}>
                    <div className="skeleton-text" style={{ width: '28px', height: '18px', margin: '0 auto 6px' }} />
                    <div className="skeleton-text" style={{ width: '70%', height: '9px', margin: '0 auto' }} />
                  </div>
                ))}
              </div>

              {/* Tabs */}
              <div className="dp-tabs">
                <div className="skeleton-text" style={{ width: '90px', height: '32px', borderRadius: '4px' }} />
              </div>

              {/* Body */}
              <div className="dp-body">
                {[...Array(3)].map((_, i) => (
                  <div className="ov-section" key={i}>
                    <div className="skeleton-text" style={{ width: '30%', height: '14px', marginBottom: '12px' }} />
                    <div className="skeleton-text skeleton-excerpt" />
                    <div className="skeleton-text skeleton-excerpt" style={{ width: '80%' }} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default CreatorDetailPageSkeleton;
