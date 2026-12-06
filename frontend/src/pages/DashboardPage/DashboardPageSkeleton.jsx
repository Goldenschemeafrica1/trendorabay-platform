import '../../components/LandingPageSkeleton.css';

const DashboardPageSkeleton = () => (
  <section className="panel active">
    <div className="welcome-row">
      <div className="welcome-main">
        <div className="welcome">
          <div className="skeleton-text" style={{ width: '55%', height: '28px' }} />
          <div className="skeleton-text" style={{ width: '80%', height: '13px', marginTop: '10px' }} />
          <div className="completion" style={{ marginTop: '18px' }}>
            <div className="track"><i style={{ width: '0%' }}></i></div>
            <div className="skeleton-text" style={{ width: '34px', height: '12px' }} />
          </div>
        </div>
      </div>
      <div className="welcome-side">
        <div className="promo-card skeleton">
          <div className="skeleton-text" style={{ width: '90px', height: '10px' }} />
          <div className="skeleton-text" style={{ width: '70%', height: '18px', marginTop: '8px' }} />
          <div className="skeleton-text" style={{ width: '95%', height: '12px', marginTop: '8px' }} />
          <div className="skeleton-text" style={{ width: '80%', height: '12px' }} />
        </div>
      </div>
    </div>

    <div className="grid-2">
      {[0, 1].map((i) => (
        <div className="card card-pad" key={i}>
          <div className="card-head">
            <div>
              <div className="skeleton-text" style={{ width: '140px', height: '16px' }} />
              <div className="skeleton-text" style={{ width: '200px', height: '11px', marginTop: '6px' }} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
            {[0, 1, 2].map((j) => (
              <div key={j} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div className="skeleton-image" style={{ width: '36px', height: '36px', borderRadius: '4px', flex: 'none' }} />
                <div style={{ flex: 1 }}>
                  <div className="skeleton-text" style={{ width: '45%', height: '12px' }} />
                  <div className="skeleton-text" style={{ width: '70%', height: '10px', marginTop: '5px' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default DashboardPageSkeleton;
