import { useState, useEffect, useRef, Fragment } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import dashboardService from '../../services/dashboardService';
import listingService from '../../services/listingService';
import pitchService from '../../services/pitchService';
import storeService from '../../services/storeService';
import './DashboardPage.css';
import DashboardPageSkeleton from './DashboardPageSkeleton';

const DashboardPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [activePanel, setActivePanel] = useState(location.state?.panel || 'overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [overview, setOverview] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listingFormOpen, setListingFormOpen] = useState(false);
  const [showPitchModal, setShowPitchModal] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [overviewRes, activityRes] = await Promise.all([
        dashboardService.getOverview(),
        dashboardService.getActivity(5)
      ]);
      if (overviewRes.success) setOverview(overviewRes.data);
      if (activityRes.success) setActivity(activityRes.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, [isAuthenticated, navigate]);

  const caps = overview?.capabilities || {};
  const hasCap = (c) => !!(caps[c] && caps[c].active);
  const hasStore = overview?.hasStore || false;
  const canAccess = (item) => {
    if (item.id === 'listings') return hasStore;
    return !item.caps || item.caps.some(hasCap);
  };

  const listingsCount = String(overview?.counts?.listings ?? 0);
  const pitchesCount = String(overview?.counts?.pitches ?? 0);

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: 'layout-dashboard' },
    { id: 'listings', label: 'My Listings', icon: 'layout-grid', badge: listingsCount },
    { id: 'business', label: 'My Business', icon: 'briefcase', caps: ['business'] },
    { id: 'creator', label: 'My Creator', icon: 'palette', caps: ['creator'] },
    { id: 'pitches', label: 'My Pitches', icon: 'pen-line', badge: pitchesCount, caps: ['creator'] },
    { id: 'profile', label: 'My Profile', icon: 'user' },
    { id: 'store', label: 'My Store', icon: 'store', caps: ['seller', 'business', 'creator'] },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];
  const visibleItems = sidebarItems.filter(canAccess);

  const renderPanel = () => {
    const item = sidebarItems.find(i => i.id === activePanel);
    if (item && !canAccess(item)) {
      return <LockedPanel label={item.label} />;
    }
    switch (activePanel) {
      case 'overview':
        return <OverviewPanel user={user} overview={overview} activity={activity} caps={caps} onAddListing={() => { setListingFormOpen(true); setActivePanel('listings'); }} onSubmitPitch={() => setShowPitchModal(true)} onViewStore={() => setActivePanel('store')} />;
      case 'listings':
        return <ListingsPanel forceFormOpen={listingFormOpen} />;
      case 'business':
        return <BusinessPanel user={user} onGoToStore={() => setActivePanel('store')} />;
      case 'creator':
        return <CreatorPanel user={user} />;
      case 'pitches':
        return <PitchesPanel />;
      case 'profile':
        return <ProfilePanel user={user} />;
      case 'store':
        return <StorePanel user={user} onStoreSaved={fetchDashboardData} />;
      case 'settings':
        return <SettingsPanel />;
      default:
        return <OverviewPanel user={user} />;
    }
  };

  return (
    <div className="dashboard-app">
      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sb-brand">
          <div className="logo">TRENDORA<span>BAY</span></div>
          <small>Dashboard</small>
        </div>
        <nav className="sb-nav">
          {loading && [0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="sb-item skeleton" style={{ pointerEvents: 'none' }}>
              <div className="skeleton-text" style={{ width: '16px', height: '16px', borderRadius: '4px', flex: 'none' }} />
              <div className="skeleton-text" style={{ width: '60%', height: '12px' }} />
            </div>
          ))}
          {!loading && visibleItems.map((item) => (
            <button
              key={item.id}
              className={`sb-item ${activePanel === item.id ? 'active' : ''}`}
              onClick={() => {
                setActivePanel(item.id);
                setSidebarOpen(false);
              }}
            >
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {getIconPath(item.icon)}
              </svg>
              {item.label}
              {item.badge && item.id === 'listings' && <span className="badge" id="sbListingsCount">{listingsCount}</span>}
              {item.badge && item.id === 'pitches' && <span className="badge" id="sbPitchesCount">{pitchesCount}</span>}
            </button>
          ))}
        </nav>
        <div className="sb-user">
          <div className="avatar avatar-sm">
            {user?.profile_image ? (
              <img src={user.profile_image} alt={user.username} />
            ) : (
              user?.username?.substring(0, 2).toUpperCase() || 'U'
            )}
          </div>
          <div className="sb-user-info">
            <div className="sb-user-name">{user?.username || 'User'}</div>
            <div className="sb-user-role">
              {caps?.creator?.active && 'Creator'}
              {(caps?.creator?.active && (caps?.business?.active || caps?.seller?.active)) && ' · '}
              {caps?.business?.active && 'Business'}
              {(caps?.business?.active && caps?.seller?.active) && ' · '}
              {caps?.seller?.active && 'Seller'}
              {!caps?.creator?.active && !caps?.business?.active && !caps?.seller?.active && 'User'}
            </div>
          </div>
        </div>
      </aside>

      {/* Backdrop */}
      <div
        className={`backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      ></div>

      {/* Main Content */}
      <div className="main-wrap">
        {/* Topbar */}
        <header className="topbar">
          <div className="tb-left">
            <button className="tb-menu" onClick={() => setSidebarOpen(true)}>
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" x2="21" y1="6" y2="6"></line>
                <line x1="3" x2="21" y1="12" y2="12"></line>
                <line x1="3" x2="21" y1="18" y2="18"></line>
              </svg>
            </button>
            <div className="tb-title">{sidebarItems.find(i => i.id === activePanel)?.label}</div>
          </div>
          <div className="tb-right">
            <button className="tb-icon" aria-label="Notifications">
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path>
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path>
              </svg>
              <span className="dot"></span>
            </button>
            <div style={{ position: 'relative' }}>
              <button className="tb-user" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                <div className="tb-avatar">
                  {user?.profile_image ? (
                    <img src={user.profile_image} alt={user.username} />
                  ) : (
                    user?.username?.substring(0, 2).toUpperCase() || 'U'
                  )}
                </div>
                <span className="tb-user-name">{user?.username?.split(' ')[0] || 'User'}</span>
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6"></path>
                </svg>
              </button>
              {userMenuOpen && (
                <div className="user-menu-dropdown">
                  <button onClick={() => { setActivePanel('profile'); setUserMenuOpen(false); }} className="sb-item">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    My Profile
                  </button>
                  {(hasCap('seller') || hasCap('business')) && (
                    <button onClick={() => { setActivePanel('store'); setUserMenuOpen(false); }} className="sb-item">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/></svg>
                      My Store
                    </button>
                  )}
                  <button onClick={() => { setActivePanel('settings'); setUserMenuOpen(false); }} className="sb-item">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.39a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
                    Settings
                  </button>
                  <div style={{ borderTop: '1px solid var(--line-soft)', marginTop: '6px', paddingTop: '6px' }}>
                    <button onClick={() => navigate('/')} className="sb-item" style={{ color: 'var(--red)' }}>
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="main">{loading ? <DashboardPageSkeleton /> : renderPanel()}</main>
      </div>

      {/* Pitch Modal */}
      {showPitchModal && (
        <div className="modal-overlay" onClick={() => setShowPitchModal(false)} style={{ display: 'flex !important' }}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ display: 'block !important' }}>
            <div className="modal-header">
              <h3>Submit a Pitch</h3>
              <button className="modal-close" onClick={() => setShowPitchModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <PitchForm onSuccess={() => { setShowPitchModal(false); }} onCancel={() => setShowPitchModal(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function to get icon paths
const getIconPath = (iconName) => {
  const icons = {
    'layout-dashboard': '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    'layout-grid': '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    'pen-line': '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/>',
    'user': '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'store': '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/>',
    'briefcase': '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    'palette': '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    'megaphone': '<path d="m2 8 4.24-4.24a2 2 0 0 1 2.83-.0l9.19 9.19a2 2 0 0 1 0 2.83l-4.24 4.24a2 2 0 0 1-2.83 0L2 10.83a2 2 0 0 1 0-2.83Z"/><path d="m7 17-4.3 4.3c-1 1-2.7 1-3.7 0l0 0c-1-1-1-2.7 0-3.7L3.3 13"/>',
    'credit-card': '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
    'settings': '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.39a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  };
  return icons[iconName] || '';
};

// Format a timestamp as relative time (e.g. "2m ago")
const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
};

const ACTIVITY_TYPE_LABELS = {
  listing_created: 'Listing created',
  listing_updated: 'Listing updated',
  pitch_submitted: 'Pitch submitted',
  inquiry_received: 'New inquiry received',
  profile_viewed: 'Profile viewed',
  order_received: 'Order received'
};

const activityLabel = (type) => ACTIVITY_TYPE_LABELS[type] || 'Activity';

// Panel Components
const BUSINESS_SECTIONS = [
  {
    id: 'info', label: 'Business Information',
    desc: 'The core identity of your business — what it is, what it does, and how it looks. Required fields marked *',
    fields: [
      { key: 'name',             label: 'Business Name',        type: 'text',     placeholder: 'e.g. Kikoi Studio', required: true },
      { key: 'shortDescription', label: 'Short Description',    type: 'text',     placeholder: 'One line about your business', required: true, maxLength: 250, hint: 'Appears under your business name. 250 char max.', counter: true },
      { key: 'category',         label: 'Business Category',    type: 'select',   third: true,   options: ['Technology', 'Agriculture', 'Fashion', 'Beauty', 'Education', 'Finance', 'Real Estate', 'Food & Beverage', 'Health & Wellness', 'Transport & Logistics', 'Manufacturing', 'Retail & Shopping', 'Media & Entertainment', 'Professional Services', 'Tourism & Hospitality', 'Construction', 'Creative Arts', 'Other'], required: true },
      { key: 'businessType',     label: 'Business Type',        type: 'select',   third: true,   options: ['Startup', 'Small Business', 'Medium Business', 'Enterprise', 'Non-profit', 'Other'], required: true },
      { key: 'founded',          label: 'Year Established',     type: 'text',     third: true,     placeholder: 'e.g. 2019', optional: true },
      { key: 'description',      label: 'About Business',       type: 'textarea', placeholder: 'What the business does and who it serves.', required: true, full: true }
    ]
  },
  {
    id: 'contact', label: 'Contact Information',
    desc: "How customers reach your business. Control what's publicly visible.",
    fields: [
      { key: 'email',    label: 'Business Email',   type: 'email', placeholder: 'hello@business.com', required: true },
      { key: 'phone',    label: 'Business Phone',   type: 'tel',   placeholder: '+254 700 000 000', required: true },
      { key: 'whatsapp', label: 'WhatsApp Number',  type: 'tel',   placeholder: '+254 700 000 000', optional: true, hint: 'Used for order and enquiry buttons' },
      { key: 'website',  label: 'Website',          type: 'text',  placeholder: 'business.com', optional: true },
      { key: 'country',  label: 'Country',          type: 'text',  placeholder: 'e.g. Kenya', required: true },
      { key: 'city',     label: 'City',             type: 'text',  placeholder: 'e.g. Nairobi', required: true },
      { key: 'address',  label: 'Physical Address', type: 'text',  placeholder: 'Street, building, floor', optional: true, full: true }
    ]
  },
  {
    id: 'social', label: 'Social Media Links',
    desc: 'Add your social profiles. Leave blank to hide that platform from your public profile.',
    fields: [
      { key: 'instagram', label: 'Instagram',   type: 'text', placeholder: '@handle' },
      { key: 'facebook',  label: 'Facebook',    type: 'text', placeholder: 'facebook.com/page' },
      { key: 'twitter',   label: 'X (Twitter)', type: 'text', placeholder: '@handle' },
      { key: 'tiktok',    label: 'TikTok',      type: 'text', placeholder: '@handle' },
      { key: 'linkedin',  label: 'LinkedIn',    type: 'text', placeholder: 'company/handle' }
    ]
  },
  {
    id: 'operations', label: 'Business Operations',
    desc: "Where you work, when you're open, and how you deliver.",
    fields: [
      { key: 'serviceAreas',        label: 'Business Operating Areas', type: 'text',   placeholder: 'e.g. Nairobi, Kiambu, Mombasa', required: true, hint: 'Regions or markets where your business operates', full: true },
      { key: 'deliveryAvailable',   label: 'Delivery Available?',      type: 'choice', options: [{ value: 'yes', label: 'Yes', desc: 'We deliver' }, { value: 'no', label: 'No', desc: 'No delivery' }] },
      { key: 'locationType',        label: 'Business Location Type',   type: 'choice', options: [{ value: 'physical', label: 'Physical', desc: 'A physical location customers visit' }, { value: 'online', label: 'Online', desc: 'Operate entirely online' }, { value: 'both', label: 'Both', desc: 'Physical and online presence' }], full: true },
      { key: 'serviceAvailability', label: 'Service Availability',     type: 'choice', options: [{ value: 'local', label: 'Local' }, { value: 'national', label: 'National' }, { value: 'international', label: 'International' }], full: true }
    ]
  },
  {
    id: 'offerings', label: 'Business Offerings',
    desc: 'What does your business sell? Products, services, or both?',
    fields: [
      { key: 'offeringType', label: '', type: 'choice', options: [{ value: 'products', label: 'Products', desc: 'Physical or digital goods' }, { value: 'services', label: 'Services', desc: 'Work you do for clients' }, { value: 'both', label: 'Both', desc: 'Products and services' }], full: true }
    ]
  },
  {
    id: 'verification', label: 'Verification',
    desc: 'Verify your business to build trust and unlock the verified badge on your public profile.',
    fields: [
      { key: 'registrationNumber', label: 'Business Registration Number', type: 'text', placeholder: 'Your official business registration number', optional: true }
    ]
  }
];

const CREATOR_SECTIONS = [
  {
    id: 'profile', label: 'Creator Profile',
    desc: 'Your public creator identity — shown on your creator page and in the Creators directory.',
    fields: [
      { key: 'displayName', label: 'Creator / Display Name', type: 'text', placeholder: 'Your professional name', required: true },
      { key: 'title',       label: 'Professional Title',      type: 'text', placeholder: 'e.g. Brand & Logo Designer', required: true },
      { key: 'location',    label: 'Location',                type: 'text', placeholder: 'City, Country', optional: true },
      { key: 'bio',         label: 'Professional Biography',  type: 'textarea', placeholder: 'What you make and who you make it for.', required: true, full: true }
    ]
  },
  {
    id: 'skills', label: 'Skills & Expertise',
    desc: 'What you do best — these become searchable tags on your public profile.',
    fields: [
      { key: 'skills',    label: 'Skills',             type: 'text', placeholder: 'Comma separated', required: true, hint: 'These become your searchable tags.' },
      { key: 'expertise', label: 'Areas of expertise', type: 'text', placeholder: 'Comma separated', optional: true }
    ]
  },
  {
    id: 'links', label: 'Links & Social',
    desc: 'Where people can see more of your work and reach you.',
    fields: [
      { key: 'portfolio', label: 'Portfolio link', type: 'text', placeholder: 'yoursite.com/portfolio', optional: true },
      { key: 'website',   label: 'Website',        type: 'text', placeholder: 'yoursite.com', optional: true },
      { key: 'instagram', label: 'Instagram',      type: 'text', placeholder: '@handle', optional: true },
      { key: 'linkedin',  label: 'LinkedIn',       type: 'text', placeholder: 'in/handle', optional: true }
    ]
  }
];

const CreatorPanel = ({ user }) => {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(null);
  const [activeSection, setActiveSection] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const imageInputRef = useRef(null);
  const imageFieldRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await dashboardService.getProfile();
        const raw = res?.data?.capabilities;
        const caps = typeof raw === 'string' ? JSON.parse(raw) : (raw || {});
        setDraft(caps.creator || {});
      } catch {
        setDraft({});
      }
    };
    load();
  }, []);

  const openImagePicker = (key) => {
    imageFieldRef.current = key;
    imageInputRef.current?.click();
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const key = imageFieldRef.current;
    if (!file || !key) return;
    setUploading(key);
    try {
      const res = await dashboardService.uploadImage(file);
      const url = res?.data?.url;
      if (url) {
        setDraft((prev) => ({ ...prev, [key]: url }));
      }
    } catch (error) {
      setMessage(error.response?.data?.error || 'Image upload failed.');
      setIsError(true);
    } finally {
      setUploading('');
    }
  };


  const handleSave = async () => {
    if (!draft?.displayName?.trim()) {
      setMessage('Creator / display name is required.');
      setIsError(true);
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      await dashboardService.updateCapability('creator', { ...draft, active: true });
      setMessage('Creator profile saved.');
      setIsError(false);
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to save creator profile.');
      setIsError(true);
    } finally {
      setSaving(false);
    }
  };

  if (!draft) {
    return (
      <div className="settings-group">
        <div className="settings-body"><p style={{ color: 'var(--muted)', margin: 0 }}>Loading creator profile…</p></div>
      </div>
    );
  }

  return (
    <div className="settings-group">
      <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageSelect} style={{ display: 'none' }} />
      <div className="settings-head">
        <h3>My Creator</h3>
        <p>Your creator identity — shown on your public creator page and in the Creators directory.</p>
      </div>
      <div className="biz-tabs">
        {CREATOR_SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`biz-tab${activeSection === s.id ? ' active' : ''}`}
            onClick={() => setActiveSection(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="settings-body">
        <p className="biz-sec-desc">{CREATOR_SECTIONS.find((s) => s.id === activeSection)?.desc}</p>
        <div className="form-grid">
          {activeSection === 'profile' && (
            <>
              <div className="field">
                <label>Profile image</label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {draft.photo && (
                    <img src={draft.photo} alt="Profile" style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--line-soft)' }} />
                  )}
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openImagePicker('photo')} disabled={uploading === 'photo'}>
                    {uploading === 'photo' ? 'Uploading…' : draft.photo ? 'Change image' : 'Upload image'}
                  </button>
                </div>
                <span className="hint">Square image, at least 400×400</span>
              </div>
              <div className="field">
                <label>Cover image</label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {draft.cover && (
                    <img src={draft.cover} alt="Cover" style={{ width: '160px', height: '72px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--line-soft)' }} />
                  )}
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openImagePicker('cover')} disabled={uploading === 'cover'}>
                    {uploading === 'cover' ? 'Uploading…' : draft.cover ? 'Change cover' : 'Upload cover'}
                  </button>
                </div>
                <span className="hint">Wide image, at least 1200×400</span>
              </div>
            </>
          )}
          {CREATOR_SECTIONS.find((s) => s.id === activeSection)?.fields.map((f) => (
            <div key={f.key} className={`field${f.full ? ' full' : f.third ? ' third' : ''}`}>
              {f.label && <label>{f.label}{f.required ? ' *' : f.optional ? ' (optional)' : ''}</label>}
              {f.type === 'textarea' ? (
                <textarea rows={4} value={draft[f.key] || ''} onChange={(e) => setDraft((prev) => ({ ...prev, [f.key]: e.target.value }))} placeholder={f.placeholder} />
              ) : (
                <input type={f.type} value={draft[f.key] || ''} onChange={(e) => setDraft((prev) => ({ ...prev, [f.key]: e.target.value }))} placeholder={f.placeholder} />
              )}
              {f.hint && <span className="hint">{f.hint}</span>}
            </div>
          ))}
        </div>
        {message && <p style={{ margin: '14px 0 0', fontSize: '13px', color: isError ? '#b91c1c' : '#15803d' }}>{message}</p>}
        <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
          <button className="btn btn-solid" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save creator profile'}</button>
          <button className="btn btn-outline" onClick={() => navigate(`/creator/${user.id}`)}>View public page</button>
        </div>
      </div>
    </div>
  );
};

const BusinessPanel = ({ user, onGoToStore }) => {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(null);
  const [sameHours, setSameHours] = useState('');
  const [activeSection, setActiveSection] = useState('info');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const imageInputRef = useRef(null);
  const imageFieldRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await dashboardService.getProfile();
        const raw = res?.data?.capabilities;
        const caps = typeof raw === 'string' ? JSON.parse(raw) : (raw || {});
        setDraft(caps.business || {});
      } catch {
        setDraft({});
      }
    };
    load();
  }, []);

  const openImagePicker = (key) => {
    imageFieldRef.current = key;
    if (imageInputRef.current) {
      imageInputRef.current.accept = key === 'verificationDoc' ? 'image/*,application/pdf' : 'image/*';
      imageInputRef.current.click();
    }
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const key = imageFieldRef.current;
    if (!file || !key) return;
    setUploading(key);
    try {
      const res = await dashboardService.uploadImage(file);
      const url = res?.data?.url;
      if (url) setDraft((prev) => ({ ...prev, [key]: url }));
    } catch (error) {
      setMessage(error.response?.data?.error || 'Image upload failed.');
      setIsError(true);
    } finally {
      setUploading('');
    }
  };

  const handleSave = async () => {
    if (!draft?.name?.trim()) {
      setMessage('Business name is required.');
      setIsError(true);
      return;
    }
    setSaving(true);
    setMessage('');
    const payload = {
      ...draft,
      location: draft.location || [draft.city, draft.country].filter(Boolean).join(', ')
    };
    try {
      await dashboardService.updateCapability('business', payload);
      setMessage('Business profile saved.');
      setIsError(false);
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to save business profile.');
      setIsError(true);
    } finally {
      setSaving(false);
    }
  };

  if (!draft) {
    return (
      <div className="settings-group">
        <div className="settings-body"><p style={{ color: 'var(--muted)', margin: 0 }}>Loading business profile…</p></div>
      </div>
    );
  }

  return (
    <div className="settings-group">
      <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageSelect} style={{ display: 'none' }} />
      <div className="settings-head">
        <h3>My Business</h3>
        <p>Your business listing details — shown on your public business page and in the Business Directory.</p>
      </div>
      <div className="biz-tabs">
        {BUSINESS_SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`biz-tab${activeSection === s.id ? ' active' : ''}`}
            onClick={() => setActiveSection(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="settings-body">
        <p className="biz-sec-desc">{BUSINESS_SECTIONS.find((s) => s.id === activeSection)?.desc}</p>
        {activeSection === 'verification' && (
          <div className={`biz-verify ${draft.verified ? 'is-verified' : ''}`}>
            {draft.verified
              ? 'Verified — your business has been verified by Trendorabay.'
              : (draft.registrationNumber || draft.verificationDoc)
                ? 'Pending review — our team will verify your business details.'
                : 'Not verified — submit your registration details to get the verified badge.'}
          </div>
        )}
        <div className="form-grid">
          {activeSection === 'info' && (
            <>
              <div className="field">
                <label>Business Logo</label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {draft.logo && (
                    <img src={draft.logo} alt="Logo" style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--line-soft)' }} />
                  )}
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openImagePicker('logo')} disabled={uploading === 'logo'}>
                    {uploading === 'logo' ? 'Uploading…' : draft.logo ? 'Change logo' : 'Upload logo'}
                  </button>
                </div>
                <span className="hint">Square image, at least 400×400</span>
              </div>
              <div className="field">
                <label>Cover Image</label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {draft.cover && (
                    <img src={draft.cover} alt="Cover" style={{ width: '160px', height: '72px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--line-soft)' }} />
                  )}
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openImagePicker('cover')} disabled={uploading === 'cover'}>
                    {uploading === 'cover' ? 'Uploading…' : draft.cover ? 'Change cover' : 'Upload cover'}
                  </button>
                </div>
                <span className="hint">Wide image, at least 1200×400</span>
              </div>
            </>
          )}
          {BUSINESS_SECTIONS.find((s) => s.id === activeSection)?.fields.map((f) => (
            <Fragment key={f.key}>
              <div className={`field${f.full ? ' full' : f.third ? ' third' : ''}${f.inline ? ' inline' : ''}`}>
                {f.label && <label>{f.label}{f.required ? ' *' : f.optional ? ' (optional)' : ''}</label>}
                {f.type === 'textarea' ? (
                  <textarea rows={4} value={draft[f.key] || ''} onChange={(e) => setDraft((prev) => ({ ...prev, [f.key]: e.target.value }))} placeholder={f.placeholder} />
                ) : f.type === 'select' ? (
                  <select value={draft[f.key] || ''} onChange={(e) => setDraft((prev) => ({ ...prev, [f.key]: e.target.value }))}>
                    <option value="">Select</option>
                    {draft[f.key] && !f.options.includes(draft[f.key]) && <option value={draft[f.key]}>{draft[f.key]}</option>}
                    {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : f.type === 'choice' ? (
                  <div className="biz-choices">
                    {f.options.map((o) => (
                      <button
                        type="button"
                        key={o.value}
                        className={`biz-choice${draft[f.key] === o.value ? ' sel' : ''}`}
                        onClick={() => setDraft((prev) => ({ ...prev, [f.key]: o.value }))}
                      >
                        <strong>{o.label}</strong>
                        {o.desc && <small>{o.desc}</small>}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input type={f.type} maxLength={f.maxLength} value={draft[f.key] || ''} onChange={(e) => setDraft((prev) => ({ ...prev, [f.key]: e.target.value }))} placeholder={f.placeholder} />
                )}
                {f.counter && <span className="biz-counter">{(draft[f.key] || '').length} / {f.maxLength}</span>}
                {f.hint && <span className="hint">{f.hint}</span>}
              </div>
              {f.key === 'serviceAreas' && (
                <div className="field full">
                  <label>Business Opening Hours (optional)</label>
                  <div className="biz-hours-all">
                    <input
                      type="text"
                      placeholder="Same hours every day, e.g. 9AM–5PM or Closed"
                      value={sameHours}
                      onChange={(e) => setSameHours(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={!sameHours.trim()}
                      onClick={() => setDraft((prev) => ({
                        ...prev,
                        hours: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
                          .reduce((acc, d) => ({ ...acc, [d]: sameHours.trim() }), {})
                      }))}
                    >
                      Apply to all days
                    </button>
                  </div>
                  <div className="biz-hours">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => (
                      <div key={d} className="biz-hour">
                        <span>{d}</span>
                        <input
                          type="text"
                          placeholder="e.g. 9AM–5PM or Closed"
                          value={draft.hours?.[d] || ''}
                          onChange={(e) => setDraft((prev) => ({ ...prev, hours: { ...(prev.hours || {}), [d]: e.target.value } }))}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Fragment>
          ))}
          {activeSection === 'offerings' && (
            <p className="biz-note">
              Products and services are managed separately. Use this setting to indicate what you offer, then add individual products and services in{' '}
              <button type="button" className="biz-link" onClick={onGoToStore}>My Store</button>.
              {' '}Your public business profile will automatically show your published items.
            </p>
          )}
          {activeSection === 'verification' && (
            <div className="field full">
              <label>Registration Document (optional)</label>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                {draft.verificationDoc && (
                  /\.pdf($|\?)/i.test(draft.verificationDoc) || draft.verificationDoc.startsWith('data:application/pdf') ? (
                    <a href={draft.verificationDoc} target="_blank" rel="noreferrer" className="biz-doc">View document</a>
                  ) : (
                    <img src={draft.verificationDoc} alt="Document" style={{ width: '160px', height: '72px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--line-soft)' }} />
                  )
                )}
                <button type="button" className="btn btn-outline btn-sm" onClick={() => openImagePicker('verificationDoc')} disabled={uploading === 'verificationDoc'}>
                  {uploading === 'verificationDoc' ? 'Uploading…' : draft.verificationDoc ? 'Change document' : 'Upload document'}
                </button>
                <span className="hint">PDF, JPG or PNG · up to 5MB</span>
              </div>
            </div>
          )}
        </div>
        {activeSection === 'verification' && draft.verified && (
          <p className="biz-note">Your business is verified. The verified badge appears on your public profile.</p>
        )}
        {message && <p style={{ margin: '14px 0 0', fontSize: '13px', color: isError ? '#b91c1c' : '#15803d' }}>{message}</p>}
        <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
          <button className="btn btn-solid" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save business profile'}</button>
          <button className="btn btn-outline" onClick={() => navigate(`/business/${user.id}`)}>View public page</button>
        </div>
      </div>
    </div>
  );
};

const LockedPanel = ({ label }) => {
  const navigate = useNavigate();
  return (
    <section className="panel active">
      <div className="card card-pad" style={{ textAlign: 'center', padding: '60px 24px' }}>
        <h2 style={{ marginBottom: 8 }}>{label} needs an activated profile</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Activate this capability in your profile to unlock this section.</p>
        <button className="btn btn-solid" onClick={() => navigate('/profile')}>Go to My Profiles</button>
      </div>
    </section>
  );
};

const OverviewPanel = ({ user, overview, activity, caps = {}, onAddListing, onSubmitPitch, onViewStore }) => {
  const navigate = useNavigate();
  const completion = overview?.profileCompletion ?? 0;
  const hasCap = (c) => !!(caps[c] && caps[c].active);
  const hasStore = overview?.hasStore || false;

  return (
  <section className="panel active">
    <div className="welcome-row">
      <div className="welcome-main">
        <div className="welcome">
          <h1>Welcome back, <em>{user?.username || 'Creator'}</em></h1>
          <p>Your dashboard is ready. Track your listings, manage your store, and grow your presence on Trendorabay.</p>
          <div className="completion">
            <div className="track"><i style={{ width: `${completion}%` }}></i></div>
            <div className="pct">{completion}%</div>
            <small>Profile completion</small>
          </div>
        </div>
      </div>

      <div className="welcome-side">
        <div className="promo-card">
          <p className="promo-eyebrow">Trendorabay Pro</p>
          <h3>Grow <em>faster</em> on Trendorabay</h3>
          <p>Activate more profiles to unlock everything the platform offers — and go Pro for unlimited listings, featured spots and priority support.</p>
          <div className="promo-actions">
            <button className="btn btn-outline btn-sm promo-ghost" onClick={() => navigate('/profile')}>Activate profiles</button>
          </div>
        </div>
      </div>
    </div>

    <div className="grid-2">
      <div className="card card-pad">
        <div className="card-head">
          <div>
            <h2>Quick Actions</h2>
            <p>Common tasks to manage your presence</p>
          </div>
        </div>
        <div className="quick-actions">
          {hasStore && (
            <div className="qa" onClick={onAddListing} style={{ cursor: 'pointer' }}>
              <div className="qa-icon">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              </div>
              <span>Add Listing</span>
              <small>Product or service</small>
            </div>
          )}
          <div className="qa" onClick={() => navigate('/profile')} style={{ cursor: 'pointer' }}>
            <div className="qa-icon">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            </div>
            <span>Edit Profile</span>
            <small>Update your info</small>
          </div>
          <div className="qa" onClick={onSubmitPitch} style={{ cursor: 'pointer', pointerEvents: 'auto' }}>
            <div className="qa-icon">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
            </div>
            <span>Submit Pitch</span>
            <small>Pitch a story</small>
          </div>
          {(hasCap('business') || hasCap('seller')) && (
            <div className="qa" onClick={onViewStore} style={{ cursor: 'pointer' }}>
              <div className="qa-icon">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/></svg>
              </div>
              <span>View Store</span>
              <small>Manage listings</small>
            </div>
          )}
        </div>
      </div>

      <div className="card card-pad">
        <div className="card-head">
          <div>
            <h2>Recent Activity</h2>
            <p>Latest interactions with your content</p>
          </div>
        </div>
        <div className="activity-list">
          {activity && activity.length > 0 ? (
            activity.map((item) => (
              <div className="act" key={item.id}>
                <div className="act-icon">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                </div>
                <div className="act-body">
                  <strong>{activityLabel(item.activity_type)}</strong>
                  <span>{item.activity_text}</span>
                </div>
                <div className="act-time">{timeAgo(item.created_at)}</div>
              </div>
            ))
          ) : (
            <div className="act">
              <div className="act-body">
                <span>No recent activity yet. Your latest interactions will appear here.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  </section>
  );
};

const normalizePitchStatus = (status) => {
  const map = {
    'pending': 'in-review',
    'reviewed': 'in-review',
    'in-review': 'in-review',
    'draft': 'draft',
    'accepted': 'accepted',
    'rejected': 'rejected',
    'published': 'published'
  };
  return map[status] || 'draft';
};

const mapPitch = (p) => ({
  id: p.id,
  title: p.pitch_title || p.title || 'Untitled pitch',
  category: p.topic || p.category || 'General',
  summary: p.pitch_description || p.pitch_content || '',
  wordCount: p.word_count || '',
  timeline: p.timeline || '',
  status: normalizePitchStatus(p.status),
  submittedAt: (p.submitted_at || p.created_at || '').slice(0, 10) || null,
  feedback: p.editor_feedback || ''
});

const PitchesPanel = () => {
  const [pitches, setPitches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    const fetchPitches = async () => {
      try {
        const res = await pitchService.getMyPitches();
        if (res.success) setPitches(res.data.map(mapPitch));
      } catch (error) {
        console.error('Failed to load pitches:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPitches();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this pitch? This cannot be undone.')) return;
    try {
      await pitchService.deletePitch(id);
      setPitches((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error('Failed to delete pitch:', error);
    }
  };

  const categories = [...new Set(pitches.map((p) => p.category).filter(Boolean))];

  const filtered = pitches.filter((pitch) => {
    const matchesSearch = !search ||
      pitch.title.toLowerCase().includes(search.toLowerCase()) ||
      pitch.summary.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !categoryFilter || pitch.category === categoryFilter;
    const matchesStatus = !statusFilter || pitch.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const badges = {
      'in-review': { class: 'in-review', label: 'In Review' },
      'accepted': { class: 'accepted', label: 'Accepted' },
      'published': { class: 'published', label: 'Published' },
      'rejected': { class: 'rejected', label: 'Rejected' },
      'draft': { class: 'draft', label: 'Draft' }
    };
    return badges[status] || { class: 'draft', label: status };
  };

  return (
    <section className="panel active">
      <div className="page-title">My Pitches</div>
      <div className="page-sub">Submit and track your story pitches to the Trendorabay editorial team</div>

      <div className="toolbar">
        <div className="search-box">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input
            type="text"
            placeholder="Search pitches..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="in-review">In Review</option>
          <option value="accepted">Accepted</option>
          <option value="published">Published</option>
          <option value="rejected">Rejected</option>
        </select>
        <button className="btn btn-solid" onClick={() => setFormOpen(true)}>+ Submit Pitch</button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--muted)', padding: '20px 0' }}>Loading pitches...</p>
      ) : filtered.length === 0 ? (
        <p style={{ color: 'var(--muted)', padding: '20px 0' }}>
          {pitches.length === 0
            ? "You haven't submitted any pitches yet. Submit your first pitch to the editorial team."
            : 'No pitches match your filters.'}
        </p>
      ) : null}

      <div className="pitch-grid">
        {filtered.map((pitch) => {
          const badge = getStatusBadge(pitch.status);
          return (
            <div key={pitch.id} className="pitch-card">
              <div className="pitch-head">
                <span className="pitch-date">{pitch.submittedAt || 'Draft'}</span>
                <span className="pitch-cat">{pitch.category}</span>
              </div>
              <h3 className="pitch-title">{pitch.title}</h3>
              <p className="pitch-excerpt">{pitch.summary}</p>
              <div className="pitch-meta">
                {pitch.wordCount && (
                  <span>
                    <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                    {pitch.wordCount}
                  </span>
                )}
                {pitch.timeline && (
                  <span>
                    <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/><polyline points="12 18 12 12 8 10"/></svg>
                    {pitch.timeline}
                  </span>
                )}
              </div>
              {pitch.feedback && (
                <div className="pitch-feedback">
                  <strong>Editor feedback</strong>
                  {pitch.feedback}
                </div>
              )}
              <div className="pitch-foot">
                <span className={`status-badge ${badge.class}`}>{badge.label}</span>
                <div className="listing-actions">
                  <button className="la-btn" title="View">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 0 3-3h6z"/></svg>
                  </button>
                  <button className="la-btn" title="Edit">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                  </button>
                  <button className="la-btn danger" title="Delete" onClick={() => handleDelete(pitch.id)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {formOpen && (
        <div className="modal-overlay" onClick={() => setFormOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Submit a Pitch</h3>
              <button className="modal-close" onClick={() => setFormOpen(false)}>×</button>
            </div>
            <div className="modal-body">
              <PitchForm onSuccess={() => { setFormOpen(false); }} onCancel={() => setFormOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

const PitchForm = ({ onSuccess, onCancel }) => {
  const [form, setForm] = useState({
    title: '',
    category: '',
    summary: '',
    content: '',
    status: 'draft'
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const res = await pitchService.createPitch(form);
      if (res.success) {
        onSuccess?.();
      } else {
        setError(res.message || 'Failed to submit pitch');
      }
    } catch {
      setError('Failed to submit pitch. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="form-error">{error}</div>}
      <div className="field">
        <label>Pitch Title *</label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
          placeholder="Enter a compelling title for your pitch"
        />
      </div>
      <div className="field">
        <label>Category *</label>
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          required
        >
          <option value="">Select a category</option>
          <option value="Creators & craft">Creators & craft</option>
          <option value="Business & entrepreneurship">Business & entrepreneurship</option>
          <option value="Travel & place">Travel & place</option>
          <option value="Culture & identity">Culture & identity</option>
          <option value="Technology & innovation">Technology & innovation</option>
          <option value="Food & design">Food & design</option>
        </select>
      </div>
      <div className="field">
        <label>Summary *</label>
        <textarea
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          required
          rows={3}
          placeholder="Brief summary of your pitch (1-2 sentences)"
        />
      </div>
      <div className="field">
        <label>Full Pitch *</label>
        <textarea
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          required
          rows={8}
          placeholder="Describe your story idea in detail. What's the angle? Why is it timely? What makes it compelling?"
        />
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-solid" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Pitch'}
        </button>
      </div>
    </form>
  );
};

const LISTING_STATUS_LABELS = {
  published: 'Published',
  draft: 'Draft',
  pending: 'Pending review',
  rejected: 'Rejected',
  promoted: 'Promoted',
  archived: 'Archived'
};

const parseListingImages = (imageUrls, imageUrl) => {
  if (Array.isArray(imageUrls) && imageUrls.length) return imageUrls;
  if (typeof imageUrls === 'string' && imageUrls) {
    try {
      const parsed = JSON.parse(imageUrls);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch {
      return [imageUrls];
    }
  }
  return imageUrl ? [imageUrl] : [];
};

const emptyListingForm = {
  title: '',
  listingType: 'product',
  category: '',
  location: '',
  price: '',
  salePrice: '',
  imageUrls: [],
  audioUrl: '',
  description: '',
  status: 'pending',
  showcase: false
};

const ListingsPanel = ({ forceFormOpen = false }) => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(forceFormOpen);
  const [editingListing, setEditingListing] = useState(null);
  const [form, setForm] = useState(emptyListingForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [categories, setCategories] = useState([]);
  const [storeLocation, setStoreLocation] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [listingsRes, categoriesRes, storeRes] = await Promise.all([
          listingService.getMyListings(),
          listingService.getCategories(),
          storeService.getMyStore().catch(() => null)
        ]);
        if (listingsRes.success) setListings(listingsRes.data);
        if (categoriesRes.success) setCategories(categoriesRes.data);
        if (storeRes?.success) setStoreLocation(storeRes.data?.location || '');
      } catch (error) {
        console.error('Failed to load listings:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const startCreate = () => {
    setEditingListing(null);
    setForm({ ...emptyListingForm, location: storeLocation });
    setMessage('');
    setShowForm(true);
  };

  const startEdit = (listing) => {
    setEditingListing(listing);
    setForm({
      title: listing.title || '',
      listingType: listing.listing_type || 'product',
      category: listing.category || '',
      location: listing.location || '',
      price: listing.price ?? '',
      salePrice: listing.sale_price ?? '',
      imageUrls: parseListingImages(listing.image_urls, listing.image_url),
      audioUrl: listing.audio_url || '',
      description: listing.description || '',
      status: listing.status || 'draft',
      showcase: !!listing.showcase
    });
    setMessage('');
    setShowForm(true);
  };

  const handleFormChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleImagesSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    setUploading(true);
    setMessage('');
    try {
      const res = await listingService.uploadImages(files);
      if (res.success) {
        const urls = res.data.urls || [res.data.url];
        setForm((prev) => ({
          ...prev,
          imageUrls: [...prev.imageUrls, ...urls.filter((u) => u && !prev.imageUrls.includes(u))]
        }));
      } else {
        setMessage('Image upload failed.');
      }
    } catch (error) {
      console.error('Failed to upload images:', error);
      setMessage(error.response?.data?.error || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleAudioSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setMessage('');
    try {
      const res = await listingService.uploadAudio(file);
      if (res.success) {
        setForm((prev) => ({ ...prev, audioUrl: res.data.url }));
      } else {
        setMessage('Audio upload failed.');
      }
    } catch (error) {
      console.error('Failed to upload audio:', error);
      setMessage(error.response?.data?.error || 'Audio upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      setMessage('Title is required.');
      return;
    }
    setSaving(true);
    setMessage('');
    const payload = {
      title: form.title.trim(),
      listingType: form.listingType,
      category: form.category || null,
      location: form.location || null,
      price: form.showcase ? 0 : (form.price === '' ? 0 : Number(form.price)),
      salePrice: form.showcase ? null : (form.salePrice === '' ? null : Number(form.salePrice)),
      imageUrl: form.imageUrls[0] || null,
      imageUrls: form.imageUrls,
      audioUrl: form.audioUrl || null,
      description: form.description || null,
      status: form.status,
      showcase: form.showcase ? 1 : 0
    };
    try {
      const res = editingListing
        ? await listingService.updateListing(editingListing.id, payload)
        : await listingService.createListing(payload);
      if (res.success) {
        if (editingListing) {
          setListings((prev) => prev.map((l) => (l.id === editingListing.id ? res.data : l)));
        } else {
          setListings((prev) => [res.data, ...prev]);
        }
        setShowForm(false);
        setEditingListing(null);
        setMessage(editingListing ? 'Listing updated.' : 'Listing created.');
      } else {
        setMessage(res.error || 'Failed to save listing.');
      }
    } catch (error) {
      console.error('Failed to save listing:', error);
      setMessage(error.response?.data?.error || 'Failed to save listing.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    try {
      await listingService.deleteListing(id);
      setListings((prev) => prev.filter((l) => l.id !== id));
    } catch (error) {
      console.error('Failed to delete listing:', error);
    }
  };

  const filtered = listings.filter((listing) => {
    const matchesSearch = !search ||
      listing.title.toLowerCase().includes(search.toLowerCase()) ||
      (listing.category || '').toLowerCase().includes(search.toLowerCase());
    const matchesType = !typeFilter || listing.listing_type === typeFilter;
    const matchesStatus = !statusFilter || listing.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <section className="panel active">
      <div className="page-title">My Listings</div>
      <div className="page-sub">Manage your products and services</div>

      <div className="toolbar">
        <div className="search-box">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input
            type="text"
            placeholder="Search listings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All Categories</option>
          <option value="product">Products</option>
          <option value="service">Services</option>
        </select>
        <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="pending">Pending review</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="rejected">Rejected</option>
          <option value="promoted">Promoted</option>
          <option value="archived">Archived</option>
        </select>
        <button className="btn btn-solid" onClick={startCreate}>+ Add Listing</button>
      </div>

      {showForm && (
        <div className="settings-group">
          <div className="settings-head">
            <h3>{editingListing ? 'Edit Listing' : 'New Listing'}</h3>
            <p>{editingListing ? 'Update your listing details' : 'Add a product or service to your store'}</p>
          </div>
          <div className="settings-body">
            <div className="form-grid">
              <div className="field">
                <label>Title *</label>
                <input type="text" value={form.title} onChange={handleFormChange('title')} placeholder="e.g. Modern Sofa Set" />
              </div>
              <div className="field">
                <label>Type</label>
                <select value={form.listingType} onChange={handleFormChange('listingType')}>
                  <option value="product">Product</option>
                  <option value="service">Service</option>
                </select>
              </div>
              <div className="field">
                <label>Category</label>
                <select value={form.category} onChange={handleFormChange('category')}>
                  <option value="">Select category</option>
                  {form.category && !categories.some((c) => c.name === form.category) && (
                    <option value={form.category}>{form.category}</option>
                  )}
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Location</label>
                <input type="text" value={form.location} onChange={handleFormChange('location')} placeholder="e.g. Nairobi" />
              </div>
              <div className="field">
                <label>Price (KES)</label>
                <input type="number" min="0" value={form.price} onChange={handleFormChange('price')} placeholder="0" disabled={form.showcase} />
              </div>
              <div className="field">
                <label>Sale Price (KES, optional)</label>
                <input type="number" min="0" value={form.salePrice} onChange={handleFormChange('salePrice')} placeholder="Leave empty for none" disabled={form.showcase} />
              </div>
              <div className="field full">
                <label className="showcase-toggle" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 500 }}>
                  <input
                    type="checkbox"
                    checked={form.showcase}
                    onChange={(e) => setForm((prev) => ({ ...prev, showcase: e.target.checked }))}
                    style={{ width: '15px', height: '15px', accentColor: 'var(--accent)', margin: 0 }}
                  />
                  Showcase only — display this work without a price (enquiries instead of buying)
                </label>
                <span className="hint">For portfolio pieces — visitors see an Enquire button instead of price and Buy Now.</span>
              </div>
              <div className="field full">
                <label>Images <span style={{ fontWeight: 400, color: 'var(--muted)' }}>(first image is the cover — up to 10)</span></label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  {form.imageUrls.map((url, i) => (
                    <div key={url} style={{ position: 'relative' }}>
                      <img
                        src={url}
                        alt={`Listing ${i + 1}`}
                        style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '8px', border: i === 0 ? '2px solid var(--accent)' : '1px solid var(--line-soft)', display: 'block' }}
                      />
                      {i === 0 && (
                        <span style={{ position: 'absolute', bottom: '2px', left: '2px', fontSize: '9px', fontWeight: 700, background: 'var(--accent)', color: '#fff', padding: '1px 5px', borderRadius: '4px' }}>Cover</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, imageUrls: prev.imageUrls.filter((_, j) => j !== i) }))}
                        style={{ position: 'absolute', top: '-6px', right: '-6px', width: '18px', height: '18px', borderRadius: '50%', border: 'none', background: '#d32f2f', color: '#fff', fontSize: '11px', lineHeight: 1, cursor: 'pointer' }}
                        aria-label="Remove image"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {form.imageUrls.length < 10 && (
                    <label className="btn btn-outline btn-sm" style={{ cursor: uploading ? 'wait' : 'pointer', margin: 0, alignSelf: 'center' }}>
                      {uploading ? 'Uploading...' : form.imageUrls.length ? 'Add Images' : 'Choose Images'}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImagesSelect}
                        style={{ display: 'none' }}
                        disabled={uploading}
                      />
                    </label>
                  )}
                </div>
              </div>
              <div className="field full">
                <label>Audio <span style={{ fontWeight: 400, color: 'var(--muted)' }}>(optional — e.g. producer beats, instrumentals)</span></label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {form.audioUrl && (
                    <audio src={form.audioUrl} controls style={{ height: '36px', maxWidth: '280px' }} />
                  )}
                  <label className="btn btn-outline btn-sm" style={{ cursor: uploading ? 'wait' : 'pointer', margin: 0 }}>
                    {uploading ? 'Uploading...' : form.audioUrl ? 'Change Audio' : 'Choose Audio'}
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioSelect}
                      style={{ display: 'none' }}
                      disabled={uploading}
                    />
                  </label>
                  {form.audioUrl && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setForm((prev) => ({ ...prev, audioUrl: '' }))}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <div className="field full">
                <label>Description *</label>
                <textarea rows="3" value={form.description} onChange={handleFormChange('description')} placeholder="Describe your product or service..."></textarea>
              </div>
              <div className="field">
                <label>Status</label>
                <select value={form.status} onChange={handleFormChange('status')}>
                  <option value="draft">Draft</option>
                  <option value="pending">Submit for review</option>
                  {form.status && !['draft', 'pending'].includes(form.status) && (
                    <option value={form.status} disabled>
                      {LISTING_STATUS_LABELS[form.status] || form.status} (managed by admin)
                    </option>
                  )}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {message && (
        <p style={{ fontSize: '13px', color: message.includes('required') || message.includes('Failed') ? 'var(--red)' : 'var(--green, #2e7d32)', marginTop: '8px' }}>
          {message}
        </p>
      )}

      {showForm && (
        <div className="form-actions">
          <button className="btn btn-ghost" onClick={() => { setShowForm(false); setEditingListing(null); setMessage(''); }}>Cancel</button>
          <button className="btn btn-solid" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : editingListing ? 'Save Changes' : 'Create Listing'}
          </button>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--muted)', padding: '20px 0' }}>Loading listings...</p>
      ) : filtered.length === 0 ? (
        <p style={{ color: 'var(--muted)', padding: '20px 0' }}>
          {listings.length === 0
            ? "You don't have any listings yet. Add your first product or service to get started."
            : 'No listings match your filters.'}
        </p>
      ) : null}

      <div className="listing-grid">
        {filtered.map((listing) => (
          <div className="listing-card" key={listing.id}>
            <div
              className="listing-img"
              style={listing.image_url ? { backgroundImage: `url(${listing.image_url})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
            >
              <div className={`listing-badge ${listing.status}`}>
                {LISTING_STATUS_LABELS[listing.status] || listing.status}
              </div>
            </div>
            <div className="listing-body">
              <div className="listing-cat">{listing.listing_type === 'service' ? 'Service' : 'Product'}</div>
              <div className="listing-title">{listing.title}</div>
              <div className="listing-meta">
                {[listing.category, listing.location].filter(Boolean).join(' • ') || 'Uncategorized'}
              </div>
              <div className="listing-price">
                {listing.showcase ? (
                  <small style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Showcase</small>
                ) : (
                  <>
                    <small>{listing.currency || 'KES'}</small>
                    {Number(listing.sale_price ?? listing.price ?? 0).toLocaleString()}
                    {listing.sale_price != null && Number(listing.price) > Number(listing.sale_price) && (
                      <span className="strike">{Number(listing.price).toLocaleString()}</span>
                    )}
                  </>
                )}
              </div>
            </div>
            <div className="listing-foot">
              <div className="listing-actions">
                <button className="la-btn" title="Edit" onClick={() => startEdit(listing)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                </button>
                <button className="la-btn danger" title="Delete" onClick={() => handleDelete(listing.id)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

const ProfilePanel = ({ user }) => {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ bio: '', phone: '', website: '', location: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await dashboardService.getProfile();
        if (res.success) {
          setProfile(res.data);
          setForm({
            bio: res.data.bio || '',
            phone: res.data.phone || '',
            website: res.data.website || '',
            location: res.data.location || ''
          });
        }
      } catch (error) {
        console.error('Failed to load profile:', error);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      const res = await dashboardService.updateProfile(form);
      if (res.success) {
        setProfile(res.data);
        setMessage('Profile updated successfully.');
      } else {
        setMessage(res.error || 'Failed to update profile.');
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
      setMessage('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({
      bio: profile?.bio || '',
      phone: profile?.phone || '',
      website: profile?.website || '',
      location: profile?.location || ''
    });
    setMessage('');
  };

  const displayName = profile?.username || user?.username || 'User';
  const displayEmail = profile?.email || user?.email || '';

  return (
  <section className="panel active">
    <div className="page-title">My Profile</div>
    <div className="page-sub">Update your profile information</div>

    <div className="profile-banner">
      <div className="avatar avatar-lg">
        {profile?.profile_image
          ? <img src={profile.profile_image} alt={displayName} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
          : displayName.substring(0, 2).toUpperCase()}
      </div>
      <div className="profile-banner-info">
        <h2>{displayName}</h2>
        <p>{displayEmail}</p>
      </div>
    </div>

    <div className="settings-group">
      <div className="settings-head">
        <h3>Basic Information</h3>
        <p>Your personal details</p>
      </div>
      <div className="settings-body">
        <div className="form-grid">
          <div className="field">
            <label>Username</label>
            <input type="text" value={displayName} readOnly disabled />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" value={displayEmail} readOnly disabled />
          </div>
          <div className="field full">
            <label>Bio</label>
            <textarea
              rows="3"
              value={form.bio}
              onChange={handleChange('bio')}
              placeholder="Tell people about yourself..."
            ></textarea>
          </div>
        </div>
      </div>
    </div>

    <div className="settings-group">
      <div className="settings-head">
        <h3>Contact Information</h3>
        <p>How people can reach you</p>
      </div>
      <div className="settings-body">
        <div className="form-grid">
          <div className="field">
            <label>Phone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={handleChange('phone')}
              placeholder="+254 700 000 000"
            />
          </div>
          <div className="field">
            <label>Website</label>
            <input
              type="url"
              value={form.website}
              onChange={handleChange('website')}
              placeholder="https://yourwebsite.com"
            />
          </div>
          <div className="field full">
            <label>Location</label>
            <input
              type="text"
              value={form.location}
              onChange={handleChange('location')}
              placeholder="City, Country"
            />
          </div>
        </div>
      </div>
    </div>

    {message && (
      <p style={{ fontSize: '13px', color: message.includes('success') ? 'var(--green, #2e7d32)' : 'var(--red)' }}>
        {message}
      </p>
    )}

    <div className="form-actions">
      <button className="btn btn-ghost" onClick={handleCancel}>Cancel</button>
      <button className="btn btn-solid" onClick={handleSave} disabled={saving}>
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  </section>
  );
};

const STORE_CATEGORIES = [
  { value: 'fashion', label: 'Fashion & Apparel' },
  { value: 'art', label: 'Art & Prints' },
  { value: 'home', label: 'Home Decor' },
  { value: 'digital', label: 'Digital Products' },
  { value: 'photography', label: 'Photography' },
  { value: 'design', label: 'Design Services' },
  { value: 'music', label: 'Music & Audio' },
  { value: 'other', label: 'Other' }
];

const emptyStoreForm = {
  name: '',
  sellerType: 'creator',
  category: '',
  description: '',
  email: '',
  phone: '',
  whatsapp: '',
  location: '',
  website: '',
  socialMedia: '',
  logoUrl: '',
  coverUrl: ''
};

const StorePanel = ({ user, onStoreSaved }) => {
  const [store, setStore] = useState(null);
  const [bizCap, setBizCap] = useState({});
  const [sellerCap, setSellerCap] = useState({});
  const [allCaps, setAllCaps] = useState({});
  const [creatorImgs, setCreatorImgs] = useState({});
  const [categories, setCategories] = useState(STORE_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyStoreForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [message, setMessage] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);
  const imageInputRef = useRef(null);
  const imageFieldRef = useRef(null);

  const openImagePicker = (key) => {
    imageFieldRef.current = key;
    imageInputRef.current?.click();
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const key = imageFieldRef.current;
    if (!file || !key) return;
    setUploading(key);
    try {
      const res = await dashboardService.uploadImage(file);
      const url = res?.data?.url;
      if (url) setForm((prev) => ({ ...prev, [key]: url }));
    } catch (error) {
      setMessage(error.response?.data?.error || 'Image upload failed.');
    } finally {
      setUploading('');
    }
  };

  useEffect(() => {
    const fetchStore = async () => {
      try {
        const [res, profileRes, categoriesRes] = await Promise.all([
          storeService.getMyStore(),
          dashboardService.getProfile(),
          listingService.getCategories().catch(() => null)
        ]);
        if (res.success) setStore(res.data);
        if (categoriesRes?.success && categoriesRes.data?.length) {
          setCategories(categoriesRes.data.map((c) => ({ value: c.name, label: c.name })));
        }
        const raw = profileRes?.data?.capabilities;
        const caps = typeof raw === 'string' ? JSON.parse(raw) : (raw || {});
        setAllCaps(caps);
        setBizCap(caps.business || {});
        setSellerCap(caps.seller || {});
        const creatorCap = caps.creator || {};
        setCreatorImgs({
          photo: creatorCap.photo || profileRes?.data?.profile_image || '',
          cover: creatorCap.cover || profileRes?.data?.cover_image || ''
        });
      } catch (error) {
        console.error('Failed to load store:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStore();
  }, []);

  const sellerCategoryMatch = () => {
    const wanted = String(sellerCap.categories || '')
      .split(',')
      .map((c) => c.trim().toLowerCase())
      .filter(Boolean);
    if (!wanted.length) return '';
    const match = categories.find((c) =>
      wanted.includes(String(c.value).toLowerCase()) ||
      wanted.includes(String(c.label).toLowerCase())
    );
    return match ? match.value : '';
  };

  const sellerPrefill = () => {
    if (!sellerCap?.active) return {};
    return {
      name: sellerCap.storeName || '',
      description: sellerCap.description || '',
      location: sellerCap.location || '',
      whatsapp: sellerCap.whatsapp || '',
      logoUrl: sellerCap.logo || '',
      coverUrl: sellerCap.cover || '',
      category: sellerCategoryMatch()
    };
  };

  const startSetup = () => {
    const defaultSellerType = allCaps.business?.active ? 'business' : 'creator';
    setForm({ ...emptyStoreForm, ...sellerPrefill(), sellerType: defaultSellerType, email: user?.email || '', name: store?.name || sellerCap.storeName || '' });
    if (store) {
      setForm({
        name: store.name || '',
        sellerType: store.seller_type || defaultSellerType,
        category: store.category || '',
        description: store.description || '',
        email: store.email || user?.email || '',
        phone: store.phone || '',
        whatsapp: store.whatsapp || '',
        location: store.location || '',
        website: store.website || '',
        socialMedia: store.social_media || '',
        logoUrl: store.logo_url || '',
        coverUrl: store.cover_url || ''
      });
    }
    setMessage('');
    setShowForm(true);
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async () => {
    const required = [
      ['logoUrl', 'Store logo'],
      ['coverUrl', 'Store cover'],
      ['name', 'Store name'],
      ['category', 'Category'],
      ['email', 'Contact email'],
      ['description', 'Description'],
      ['phone', 'Phone'],
      ['location', 'Location']
    ];
    const missing = required.find(([key]) => !String(form[key] || '').trim());
    if (missing) {
      setMessage(`${missing[1]} is required.`);
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const res = store
        ? await storeService.updateStore(form)
        : await storeService.createStore(form);
      if (res.success) {
        if (!store) {
          const categoryLabel = categories.find((c) => c.value === form.category)?.label || form.category;
          const capPayload = form.sellerType === 'business'
            ? {
                name: form.name,
                description: form.description,
                category: categoryLabel,
                location: form.location,
                email: form.email,
                phone: form.phone,
                whatsapp: form.whatsapp || form.phone,
                website: form.website,
                logo: form.logoUrl,
                cover: form.coverUrl,
                active: true
              }
            : {
                storeName: form.name,
                description: form.description,
                categories: categoryLabel,
                location: form.location,
                whatsapp: form.whatsapp || form.phone,
                logo: form.logoUrl,
                cover: form.coverUrl,
                active: true
              };
          const capType = form.sellerType === 'business' ? 'business' : 'seller';
          Object.keys(capPayload).forEach((k) => {
            if (k !== 'active' && !String(capPayload[k] || '').trim()) delete capPayload[k];
          });
          dashboardService.updateCapability(capType, capPayload).catch(() => {});
        }
        setStore(res.data);
        setShowForm(false);
        setMessage(store ? 'Store updated.' : 'Your store is now set up.');
        onStoreSaved?.();
      } else {
        setMessage(res.error || 'Failed to save store.');
      }
    } catch (error) {
      console.error('Failed to save store:', error);
      setMessage(error.response?.data?.error || 'Failed to save store.');
    } finally {
      setSaving(false);
    }
  };

  const storeUrl = store?.slug ? `${window.location.origin}/store/${store.slug}` : '';

  const copyStoreUrl = async () => {
    if (!storeUrl) return;
    try {
      await navigator.clipboard.writeText(storeUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setMessage(storeUrl);
    }
  };

  if (loading) {
    return (
      <section className="panel active">
        <div className="page-title">My Store</div>
        <div className="page-sub">Manage your store settings and products</div>
        <p style={{ color: 'var(--muted)', padding: '20px 0' }}>Loading store...</p>
      </section>
    );
  }

  const renderForm = () => (
    <div className="settings-group">
      <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageSelect} style={{ display: 'none' }} />
      <div className="settings-head">
        <h3>{store ? 'Edit Store' : 'Store Details'}</h3>
        <p>{store ? 'Update your store information' : 'Tell buyers about your store'}</p>
      </div>
      <div className="settings-body">
        <div className="form-grid">
          <div className="field">
            <label>Store Logo *</label>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              {form.logoUrl && (
                <img src={form.logoUrl} alt="Logo" style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--line-soft)' }} />
              )}
              <button type="button" className="btn btn-outline btn-sm" onClick={() => openImagePicker('logoUrl')} disabled={uploading === 'logoUrl'}>
                {uploading === 'logoUrl' ? 'Uploading…' : form.logoUrl ? 'Change logo' : 'Upload logo'}
              </button>
              {bizCap.logo && form.logoUrl !== bizCap.logo && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm((prev) => ({ ...prev, logoUrl: bizCap.logo }))}>
                  Use business logo
                </button>
              )}
              {creatorImgs.photo && form.logoUrl !== creatorImgs.photo && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm((prev) => ({ ...prev, logoUrl: creatorImgs.photo }))}>
                  Use creator photo
                </button>
              )}
              {sellerCap.logo && form.logoUrl !== sellerCap.logo && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm((prev) => ({ ...prev, logoUrl: sellerCap.logo }))}>
                  Use seller logo
                </button>
              )}
            </div>
            <span className="hint">Square image, shown on your store page</span>
          </div>
          <div className="field">
            <label>Store Cover *</label>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              {form.coverUrl && (
                <img src={form.coverUrl} alt="Cover" style={{ width: '160px', height: '72px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--line-soft)' }} />
              )}
              <button type="button" className="btn btn-outline btn-sm" onClick={() => openImagePicker('coverUrl')} disabled={uploading === 'coverUrl'}>
                {uploading === 'coverUrl' ? 'Uploading…' : form.coverUrl ? 'Change cover' : 'Upload cover'}
              </button>
              {bizCap.cover && form.coverUrl !== bizCap.cover && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm((prev) => ({ ...prev, coverUrl: bizCap.cover }))}>
                  Use business cover
                </button>
              )}
              {creatorImgs.cover && form.coverUrl !== creatorImgs.cover && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm((prev) => ({ ...prev, coverUrl: creatorImgs.cover }))}>
                  Use creator cover
                </button>
              )}
              {sellerCap.cover && form.coverUrl !== sellerCap.cover && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm((prev) => ({ ...prev, coverUrl: sellerCap.cover }))}>
                  Use seller cover
                </button>
              )}
            </div>
            <span className="hint">Wide banner image at the top of your store page</span>
          </div>
          <div className="field">
            <label>Store Name *</label>
            <input type="text" value={form.name} onChange={handleChange('name')} placeholder="Your brand or creator name" />
          </div>
          <div className="field">
            <label>Seller Type</label>
            <select value={form.sellerType} disabled>
              <option value="creator">Creator (Individual)</option>
              <option value="business">Business (Company)</option>
            </select>
            <span className="hint">Set by your active profile — business profile → business store, creator → individual seller.</span>
          </div>
          <div className="field">
            <label>Category *</label>
            <select value={form.category} onChange={handleChange('category')}>
              <option value="">Select category</option>
              {form.category && !categories.some((c) => c.value === form.category) && (
                <option value={form.category}>{form.category}</option>
              )}
              {categories.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Contact Email *</label>
            <input type="email" value={form.email} onChange={handleChange('email')} placeholder="your@email.com" />
          </div>
          <div className="field full">
            <label>Description *</label>
            <textarea rows="3" value={form.description} onChange={handleChange('description')} placeholder="Tell buyers what you sell and what makes you unique..."></textarea>
          </div>
          <div className="field">
            <label>Phone *</label>
            <input type="tel" value={form.phone} onChange={handleChange('phone')} placeholder="+254 700 000 000" />
          </div>
          <div className="field">
            <label>WhatsApp Number</label>
            <input type="tel" value={form.whatsapp} onChange={handleChange('whatsapp')} placeholder="+254 700 000 000" />
            <span className="hint">Used for "Chat on WhatsApp" buttons on your store — falls back to phone if blank</span>
          </div>
          <div className="field">
            <label>Location *</label>
            <input type="text" value={form.location} onChange={handleChange('location')} placeholder="Nairobi, Kenya" />
            <span className="hint">Shown on your public store page</span>
          </div>
          <div className="field">
            <label>Website (optional)</label>
            <input type="url" value={form.website} onChange={handleChange('website')} placeholder="https://yourwebsite.com" />
          </div>
          <div className="field full">
            <label>Social Media (optional)</label>
            <input type="url" value={form.socialMedia} onChange={handleChange('socialMedia')} placeholder="https://instagram.com/yourhandle" />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section className="panel active">
      <div className="page-title">My Store</div>
      <div className="page-sub">Manage your store settings and products</div>

      {!store && !showForm && (
        <div className="store-setup">
          <div className="store-setup-icon">
            <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/>
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
              <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/>
              <path d="M2 7h20"/>
              <path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/>
            </svg>
          </div>
          <h3>Store not set up</h3>
          <p>Configure your store to start selling products and services. Set up your store details, add products, and start accepting orders.</p>
          {sellerCap?.active && (
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              Your Individual seller profile is active — its details will be used to set up your store.
            </p>
          )}
          <div className="store-setup-actions">
            <button className="btn btn-solid" onClick={startSetup}>Set Up Store</button>
          </div>
        </div>
      )}

      {showForm && renderForm()}

      {store && !showForm && (
        <>
          <div className="profile-banner">
            {store.logo_url
              ? <img src={store.logo_url} alt={store.name} style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '12px', border: '1px solid var(--line-soft)', flexShrink: 0 }} />
              : <div className="avatar avatar-lg">{store.name?.substring(0, 2).toUpperCase() || 'S'}</div>}
            <div className="profile-banner-info">
              <h2>{store.name}</h2>
              <p>
                {store.seller_type === 'business' ? 'Business' : 'Creator'} · {store.status}
                {store.category ? ` · ${STORE_CATEGORIES.find((c) => c.value === store.category)?.label || store.category}` : ''}
              </p>
            </div>
            <button className="btn btn-outline btn-sm btn-hero" onClick={startSetup}>Edit Store</button>
          </div>

          <div className="settings-group">
            <div className="settings-head">
              <h3>Store Information</h3>
              <p>Your public store details</p>
            </div>
            <div className="settings-body">
              <div className="setting-row">
                <div>
                  <div className="setting-label">Store URL</div>
                  <div className="setting-desc" style={{ wordBreak: 'break-all' }}>{storeUrl}</div>
                </div>
                <button type="button" className="btn btn-outline btn-sm btn-hero" onClick={copyStoreUrl}>
                  {linkCopied ? 'Copied!' : 'Copy link'}
                </button>
              </div>
              {store.description && (
                <div className="setting-row">
                  <div>
                    <div className="setting-label">Description</div>
                    <div className="setting-desc">{store.description}</div>
                  </div>
                </div>
              )}
              <div className="setting-row">
                <div>
                  <div className="setting-label">Contact</div>
                  <div className="setting-desc">
                    {[store.email, store.phone, store.whatsapp && `WhatsApp: ${store.whatsapp}`].filter(Boolean).join(' · ') || 'Not provided'}
                  </div>
                </div>
              </div>
              {store.location && (
                <div className="setting-row">
                  <div>
                    <div className="setting-label">Location</div>
                    <div className="setting-desc">{store.location}</div>
                  </div>
                </div>
              )}
              {(store.website || store.social_media) && (
                <div className="setting-row">
                  <div>
                    <div className="setting-label">Links</div>
                    <div className="setting-desc">
                      {[store.website, store.social_media].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {message && (
        <p style={{ fontSize: '13px', color: message.includes('required') || message.includes('Failed') ? 'var(--red)' : 'var(--green, #2e7d32)', marginTop: '8px' }}>
          {message}
        </p>
      )}

      {showForm && (
        <div className="form-actions">
          <button className="btn btn-ghost" onClick={() => { setShowForm(false); setMessage(''); }}>Cancel</button>
          <button className="btn btn-solid" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : store ? 'Save Changes' : 'Create Store'}
          </button>
        </div>
      )}
    </section>
  );
};

const PromotionsPanel = () => (
  <section className="panel active">
    <div className="page-title">Promotions</div>
    <div className="page-sub">Boost your listings with paid promotions</div>

    <div className="pkg-grid">
      <div className="pkg">
        <h3>Basic Boost</h3>
        <p className="pkg-desc">Get your listing featured for 7 days</p>
        <div className="pkg-price">KES 500<small>/week</small></div>
        <ul className="pkg-features">
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Featured in search
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            2x visibility
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Basic analytics
          </li>
        </ul>
        <button className="btn btn-outline w-full">Purchase</button>
      </div>

      <div className="pkg featured">
        <div className="pkg-ribbon">Best Value</div>
        <h3>Premium Boost</h3>
        <p className="pkg-desc">Maximum exposure for 14 days</p>
        <div className="pkg-price">KES 1,500<small>/2 weeks</small></div>
        <ul className="pkg-features">
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Homepage featured
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            5x visibility
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Advanced analytics
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Priority support
          </li>
        </ul>
        <button className="btn btn-solid w-full">Purchase</button>
      </div>

      <div className="pkg">
        <h3>Enterprise</h3>
        <p className="pkg-desc">Custom promotion packages</p>
        <div className="pkg-price">Custom</div>
        <ul className="pkg-features">
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Dedicated campaign
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Unlimited duration
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Account manager
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Custom reporting
          </li>
        </ul>
        <button className="btn btn-outline w-full">Contact Us</button>
      </div>
    </div>
  </section>
);

const BillingPanel = () => (
  <section className="panel active">
    <div className="page-title">Plans & Billing</div>
    <div className="page-sub">Manage your subscription and payment methods</div>

    <div className="billing-toggle">
      <button className="active">Monthly</button>
      <button>Yearly <span className="save">Save 20%</span></button>
    </div>

    <div className="plans-grid">
      <div className="plan">
        <h3>Starter</h3>
        <p className="plan-desc">Perfect for individuals getting started</p>
        <div className="plan-price">KES 0<small>/mo</small></div>
        <div className="plan-price-note">Free forever</div>
        <ul className="plan-features">
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Up to 5 listings
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Basic analytics
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Community support
          </li>
        </ul>
        <button className="btn btn-outline w-full">Get Started</button>
      </div>

      <div className="plan current">
        <div className="plan-ribbon">Popular</div>
        <h3>Pro</h3>
        <p className="plan-desc">For growing businesses and creators</p>
        <div className="plan-price">KES 2,500<small>/mo</small></div>
        <div className="plan-price-note">Billed monthly</div>
        <ul className="plan-features">
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Unlimited listings
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Advanced analytics
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Priority support
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Featured listings
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Custom branding
          </li>
        </ul>
        <button className="btn btn-solid w-full">Upgrade to Pro</button>
      </div>

      <div className="plan">
        <h3>Enterprise</h3>
        <p className="plan-desc">For large teams and organizations</p>
        <div className="plan-price">KES 10,000<small>/mo</small></div>
        <div className="plan-price-note">Billed monthly</div>
        <ul className="plan-features">
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Everything in Pro
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Team collaboration
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            API access
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Dedicated support
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Custom integrations
          </li>
        </ul>
        <button className="btn btn-outline w-full">Contact Sales</button>
      </div>
    </div>
  </section>
);

const SettingsPanel = () => (
  <section className="panel active">
    <div className="page-title">Settings</div>
    <div className="page-sub">Manage your account preferences</div>

    <div className="settings-group">
      <div className="settings-head">
        <h3>Notifications</h3>
        <p>Manage how you receive updates</p>
      </div>
      <div className="settings-body">
        <div className="setting-row">
          <div>
            <div className="setting-label">Email notifications</div>
            <div className="setting-desc">Receive updates about your listings and inquiries</div>
          </div>
          <label className="toggle">
            <input type="checkbox" defaultChecked />
            <span className="toggle-track"></span>
          </label>
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Push notifications</div>
            <div className="setting-desc">Get notified about new messages and activity</div>
          </div>
          <label className="toggle">
            <input type="checkbox" defaultChecked />
            <span className="toggle-track"></span>
          </label>
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Marketing emails</div>
            <div className="setting-desc">Receive promotional content and updates</div>
          </div>
          <label className="toggle">
            <input type="checkbox" />
            <span className="toggle-track"></span>
          </label>
        </div>
      </div>
    </div>

    <div className="settings-group">
      <div className="settings-head">
        <h3>Privacy</h3>
        <p>Control your profile visibility</p>
      </div>
      <div className="settings-body">
        <div className="setting-row">
          <div>
            <div className="setting-label">Public profile</div>
            <div className="setting-desc">Allow others to view your profile</div>
          </div>
          <label className="toggle">
            <input type="checkbox" defaultChecked />
            <span className="toggle-track"></span>
          </label>
        </div>
        <div className="setting-row">
          <div>
            <div className="setting-label">Show contact info</div>
            <div className="setting-desc">Display your email and phone on profile</div>
          </div>
          <label className="toggle">
            <input type="checkbox" />
            <span className="toggle-track"></span>
          </label>
        </div>
      </div>
    </div>

    <div className="settings-group danger-card">
      <div className="settings-head">
        <h3>Danger Zone</h3>
        <p>Irreversible actions</p>
      </div>
      <div className="settings-body">
        <div className="setting-row">
          <div>
            <div className="setting-label">Delete account</div>
            <div className="setting-desc">Permanently delete your account and all data</div>
          </div>
          <button className="btn btn-danger btn-sm">Delete Account</button>
        </div>
      </div>
    </div>
  </section>
);

export default DashboardPage;
