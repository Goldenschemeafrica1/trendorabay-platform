import '../../components/LandingPageSkeleton.css';
import './ProfilePage.css';

const ProfilePageSkeleton = () => (
  <main className="wrap profile-page" style={{ marginTop: '60px' }}>
    <div className="tabs-wrap">
      <div className="tabs">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton-text" style={{ width: '110px', height: '32px', borderRadius: '999px' }} />
        ))}
      </div>
    </div>

    <section className="panel active">
      <div className="hero-profile">
        <div className="hero-body">
          <div className="hero-avatar">
            <div className="skeleton-image" style={{ width: '72px', height: '72px', borderRadius: '50%' }} />
          </div>
          <div className="hero-info" style={{ flex: 1 }}>
            <div className="skeleton-text" style={{ width: '220px', height: '22px' }} />
            <div className="skeleton-text" style={{ width: '120px', height: '12px', marginTop: '8px' }} />
            <div style={{ display: 'flex', gap: '14px', marginTop: '10px' }}>
              <div className="skeleton-text" style={{ width: '90px', height: '11px' }} />
              <div className="skeleton-text" style={{ width: '110px', height: '11px' }} />
              <div className="skeleton-text" style={{ width: '100px', height: '11px' }} />
            </div>
            <div className="skeleton-text" style={{ width: '70%', height: '12px', marginTop: '10px' }} />
          </div>
          <div className="hero-actions" style={{ display: 'flex', gap: '8px' }}>
            <div className="skeleton-button" style={{ width: '110px', height: '34px', borderRadius: '8px' }} />
            <div className="skeleton-button" style={{ width: '110px', height: '34px', borderRadius: '8px' }} />
          </div>
        </div>
      </div>

      <div className="ov-grid">
        <div className="card">
          <div className="card-head">
            <div>
              <div className="skeleton-text" style={{ width: '160px', height: '15px' }} />
              <div className="skeleton-text" style={{ width: '220px', height: '11px', marginTop: '6px' }} />
            </div>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div className="skeleton-text" style={{ width: '50px', height: '18px' }} />
              <div className="skeleton-text" style={{ width: '80px', height: '11px' }} />
            </div>
            <div className="skeleton-image" style={{ width: '100%', height: '8px', borderRadius: '999px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <div className="skeleton-image" style={{ width: '16px', height: '16px', borderRadius: '50%', flex: 'none' }} />
                  <div style={{ flex: 1 }}>
                    <div className="skeleton-text" style={{ width: '55%', height: '12px' }} />
                    <div className="skeleton-text" style={{ width: '80%', height: '10px', marginTop: '4px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="card">
            <div className="card-head">
              <div>
                <div className="skeleton-text" style={{ width: '130px', height: '15px' }} />
                <div className="skeleton-text" style={{ width: '170px', height: '11px', marginTop: '6px' }} />
              </div>
            </div>
            <div className="card-body">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="profile-row" style={{ pointerEvents: 'none' }}>
                  <div className="profile-icon">
                    <div className="skeleton-image" style={{ width: '16px', height: '16px', borderRadius: '4px' }} />
                  </div>
                  <div className="profile-info">
                    <div className="skeleton-text" style={{ width: '90px', height: '12px' }} />
                    <div className="skeleton-text" style={{ width: '60px', height: '10px', marginTop: '4px' }} />
                  </div>
                  <div className="skeleton-button" style={{ width: '64px', height: '24px', borderRadius: '6px' }} />
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <div className="skeleton-text" style={{ width: '80px', height: '15px' }} />
                <div className="skeleton-text" style={{ width: '170px', height: '11px', marginTop: '6px' }} />
              </div>
            </div>
            <div className="card-body">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="acct-row">
                  <div className="skeleton-text" style={{ width: '80px', height: '11px' }} />
                  <div className="skeleton-text" style={{ width: '140px', height: '11px' }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card content-card">
        <div className="card-head">
          <div>
            <div className="skeleton-text" style={{ width: '160px', height: '15px' }} />
            <div className="skeleton-text" style={{ width: '280px', height: '11px', marginTop: '6px' }} />
          </div>
        </div>
        <div className="card-body">
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--line-soft)' }}>
              <div className="skeleton-image" style={{ width: '40px', height: '40px', borderRadius: '8px', flex: 'none' }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton-text" style={{ width: '45%', height: '12px' }} />
                <div className="skeleton-text" style={{ width: '65%', height: '10px', marginTop: '5px' }} />
              </div>
              <div className="skeleton-text" style={{ width: '60px', height: '10px' }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  </main>
);

export default ProfilePageSkeleton;
