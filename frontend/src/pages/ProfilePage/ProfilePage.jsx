import React, { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import storeService from '../../services/storeService';
import { logout } from '../../store/slices/authSlice';
import {
  LayoutDashboard,
  User,
  Layers,
  Lock,
  Settings,
  Eye,
  Pencil,
  Hash,
  Copy,
  Mail,
  MapPin,
  Calendar,
  BadgeCheck,
  Palette,
  Building2,
  ShoppingBag,
  Check,
  ChevronRight,
  X,
  Plus,
  CheckCircle2,
  Circle,
  AlertCircle
} from 'lucide-react';
import './ProfilePage.css';
import ProfilePageSkeleton from './ProfilePageSkeleton';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [currentPanel, setCurrentPanel] = useState('overview');
  const [toast, setToast] = useState(null);
  const [modalOpen, setModalOpen] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [storeSlug, setStoreSlug] = useState(null);
  const [contentData, setContentData] = useState(null);
  const [openContentRow, setOpenContentRow] = useState(null);
  const [passwordDraft, setPasswordDraft] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [deletePassword, setDeletePassword] = useState('');
  const photoInputRef = useRef(null);
  const capImageInputRef = useRef(null);
  const capImageFieldRef = useRef(null);

  // State matching HTML structure
  const [state, setState] = useState({
    user: {
      id: '',
      membershipNumber: '',
      createdAt: '',
      emailVerified: true
    },
    personal: {
      fullName: '',
      username: '',
      email: '',
      photo: '',
      cover: '',
      phone: '',
      country: '',
      city: '',
      bio: '',
      website: '',
      social: {
        instagram: '',
        x: '',
        linkedin: '',
        facebook: ''
      }
    },
    creator: {
      active: false,
      displayName: '',
      title: '',
      photo: '',
      cover: '',
      bio: '',
      skills: '',
      expertise: '',
      location: '',
      portfolio: '',
      website: '',
      instagram: '',
      linkedin: ''
    },
    business: {
      active: false,
      name: '',
      logo: '',
      cover: '',
      category: '',
      description: '',
      location: '',
      email: '',
      phone: '',
      whatsapp: '',
      website: '',
      instagram: '',
      linkedin: ''
    },
    seller: {
      active: false,
      storeName: '',
      logo: '',
      cover: '',
      description: '',
      categories: '',
      location: '',
      whatsapp: ''
    },
    privacy: {
      publicProfile: true,
      showEmail: false,
      showPhone: false,
      showLocation: true,
      allowHire: true,
      directory: true,
      showCreator: true,
      showBusiness: true,
      showSeller: true
    }
  });

  const [personalDraft, setPersonalDraft] = useState(null);
  const [capDraft, setCapDraft] = useState(null);
  const [capDraftId, setCapDraftId] = useState(null);

  // Capability metadata from HTML
  const CAP_META = {
    creator: {
      name: 'Creator profile',
      kicker: 'Become a creator',
      icon: Palette,
      blurb: 'A professional identity for your creative work — portfolio, skills, and hire requests.',
      includes: ['Creator/display name', 'Professional title', 'Profile & cover images', 'Professional biography', 'Skills & expertise', 'Portfolio link', 'Social links'],
      fields: [
        { key:'displayName', label:'Creator / display name', type:'text', placeholder:'Your professional name', required:true },
        { key:'title',       label:'Professional title',      type:'text', placeholder:'e.g. Brand & Logo Designer', required:true },
        { key:'photo',       label:'Profile image',           type:'image', kind:'avatar' },
        { key:'cover',       label:'Cover image',             type:'image', kind:'cover' },
        { key:'bio',         label:'Short professional biography', type:'textarea', placeholder:'What you make and who you make it for.', required:true },
        { key:'skills',      label:'Skills',                  type:'text', placeholder:'Comma separated', hint:'These become your searchable tags.', required:true },
        { key:'expertise',   label:'Areas of expertise',      type:'text', placeholder:'Comma separated' },
        { key:'location',    label:'Location',                type:'text', placeholder:'City, Country' },
        { key:'portfolio',   label:'Portfolio link',          type:'text', placeholder:'yoursite.com/portfolio' },
        { key:'website',     label:'Website',                 type:'text', placeholder:'yoursite.com' },
        { key:'instagram',   label:'Instagram',               type:'text', placeholder:'@handle' },
        { key:'linkedin',    label:'LinkedIn',                type:'text', placeholder:'in/handle' }
      ]
    },
    business: {
      name: 'Business profile',
      kicker: 'Register a business',
      icon: Building2,
      blurb: 'A business listing for companies and teams — discoverable in the Business Directory.',
      includes: ['Business name', 'Business logo', 'Cover image', 'Business category', 'Business description', 'Location & contacts', 'Website & socials'],
      fields: [
        { key:'name',        label:'Business name',         type:'text', placeholder:'e.g. Kikoi Studio', required:true },
        { key:'logo',        label:'Business logo',         type:'image', kind:'avatar' },
        { key:'cover',       label:'Cover image',           type:'image', kind:'cover' },
        { key:'category',    label:'Business category',     type:'select', options:['Hospitality','Fashion & Apparel','Food & Beverage','Retail','Travel & Tourism','Culture & Arts','Technology','Professional Services','Other'], required:true },
        { key:'description', label:'Business description',  type:'textarea', placeholder:'What the business does and who it serves.', required:true },
        { key:'location',    label:'Location',              type:'text', placeholder:'City, Country' },
        { key:'email',       label:'Business email',        type:'email', placeholder:'hello@business.com' },
        { key:'phone',       label:'Business phone',        type:'tel', placeholder:'+254 700 000 000' },
        { key:'whatsapp',    label:'WhatsApp number',       type:'tel', placeholder:'+254 700 000 000', hint:'Customers will contact you via WhatsApp.' },
        { key:'website',     label:'Website',               type:'text', placeholder:'business.com' },
        { key:'instagram',   label:'Instagram',             type:'text', placeholder:'@handle' },
        { key:'linkedin',    label:'LinkedIn',              type:'text', placeholder:'company/handle' }
      ]
    },
    seller: {
      name: 'Individual seller',
      kicker: 'Become a seller',
      icon: ShoppingBag,
      blurb: 'A storefront for your own products — customers discover you and buy via WhatsApp.',
      includes: ['Store name', 'Store logo', 'Cover image', 'Store description', 'Product categories', 'Location', 'WhatsApp number'],
      fields: [
        { key:'storeName',   label:'Seller / store name',   type:'text', placeholder:'e.g. Kikoi Studio Shop', required:true },
        { key:'logo',        label:'Store logo',            type:'image', kind:'avatar' },
        { key:'cover',       label:'Cover image',           type:'image', kind:'cover' },
        { key:'description', label:'Store description',     type:'textarea', placeholder:'What you sell and who it is for.', required:true },
        { key:'categories',  label:'Product categories',    type:'text', placeholder:'Comma separated', hint:'e.g. Home & Living, Art Prints, Fashion', required:true },
        { key:'location',    label:'Location',              type:'text', placeholder:'City, Country' },
        { key:'whatsapp',    label:'WhatsApp contact number', type:'tel', placeholder:'+254 700 000 000', hint:'Customers will contact you via WhatsApp.', required:true }
      ]
    }
  };

  // Fetch user profile from backend
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/users/profile');
        const userData = response.data.data || response.data;

        const fullName = userData.first_name && userData.last_name
          ? `${userData.first_name} ${userData.last_name}`
          : (userData.full_name || userData.name || userData.username || '');

        const parseJson = (v) => {
          if (!v) return null;
          if (typeof v === 'object') return v;
          try { return JSON.parse(v); } catch { return null; }
        };
        const caps = parseJson(userData.capabilities) || {};
        const savedPrivacy = parseJson(userData.privacy_settings);

        setState(prev => ({
          ...prev,
          user: {
            id: userData.id,
            membershipNumber: userData.membership_number || `TBY-${userData.id?.toString().padStart(6, '0') || '000000'}`,
            createdAt: userData.created_at || new Date().toISOString().split('T')[0],
            emailVerified: !!userData.verified
          },
          personal: {
            fullName: fullName,
            username: userData.username || '',
            email: userData.email || '',
            photo: userData.profile_image || '',
            cover: userData.cover_image || '',
            phone: userData.phone || '',
            country: userData.country || '',
            city: userData.city || '',
            bio: userData.bio || '',
            website: userData.website || '',
            social: {
              instagram: userData.instagram || '',
              x: userData.twitter || '',
              linkedin: userData.linkedin || '',
              facebook: userData.facebook || ''
            }
          },
          creator: { ...prev.creator, ...(caps.creator || {}) },
          business: { ...prev.business, ...(caps.business || {}) },
          seller: { ...prev.seller, ...(caps.seller || {}) },
          privacy: { ...prev.privacy, ...(savedPrivacy || {}) }
        }));
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }

      // Secondary data loads in the background — never blocks the page
      storeService.getMyStore()
        .then(storeRes => {
          if (storeRes.success && storeRes.data?.slug) {
            setStoreSlug(storeRes.data.slug);
          }
        })
        .catch(() => { /* no store */ });

      api.get('/users/content')
        .then(contentRes => {
          if (contentRes.data?.success) {
            setContentData(contentRes.data.data);
          }
        })
        .catch(() => { /* content summary unavailable */ });
    };

    fetchProfile();
  }, []);

  // Initialize the personal info draft when the personal panel opens
  useEffect(() => {
    if (currentPanel === 'personal' && !personalDraft && state.personal.email) {
      setPersonalDraft(JSON.parse(JSON.stringify(state.personal)));
    }
  }, [currentPanel, personalDraft, state.personal]);

  // Helpers
  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  };

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  const copyText = (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast('Copied to clipboard.', 'success'))
        .catch(() => showToast(text, 'info'));
    } else {
      showToast(text, 'info');
    }
  };

  const getAvatarHTML = (size, name, img) => {
    if (img) {
      return <img src={img} alt="" className={`avatar avatar-${size}`} />;
    }
    return <div className={`avatar avatar-${size}`}>{getInitials(name)}</div>;
  };

  const completionTasks = () => {
    const p = state.personal;
    const tasks = [
      { key:'photo',    label:'Upload a profile picture',      desc:'A clear photo helps people recognise you.',       done: !!p.photo,                     goto: 'personal' },
      { key:'bio',      label:'Add a short biography',         desc:'Tell people what you do in a sentence or two.',   done: !!p.bio.trim(),                goto: 'personal' },
      { key:'location', label:'Add your location',             desc:'Country and city so people know where you are.',  done: !!(p.country && p.city),       goto: 'personal' },
      { key:'contact',  label:'Add contact information',       desc:'Phone number for enquiries and hire requests.',   done: !!p.phone.trim(),              goto: 'personal' }
    ];
    if (state.creator.active){
      tasks.push({
        key:'creator',
        label:'Complete your creator profile',
        desc:'Portfolio, skills and professional bio.',
        done: !!(state.creator.bio.trim() && state.creator.portfolio.trim() && state.creator.skills.trim()),
        goto: 'cap:creator'
      });
    }
    if (state.business.active){
      tasks.push({
        key:'business',
        label:'Complete your business profile',
        desc:'Category, description and contact details.',
        done: !!(state.business.category && state.business.description.trim() && state.business.whatsapp.trim()),
        goto: 'cap:business'
      });
    }
    if (state.seller.active){
      tasks.push({
        key:'seller',
        label:'Complete your seller profile',
        desc:'Store description, categories and WhatsApp.',
        done: !!(state.seller.description.trim() && state.seller.categories.trim() && state.seller.whatsapp.trim()),
        goto: 'cap:seller'
      });
    }
    return tasks;
  };

  const completionPct = () => {
    const t = completionTasks();
    const done = t.filter(x => x.done).length;
    return { done, total: t.length, pct: Math.round((done / t.length) * 100) };
  };

  const runTask = (goto) => {
    if (goto.startsWith('cap:')) {
      const capId = goto.slice(4);
      setCapDraftId(capId);
      setCapDraft(JSON.parse(JSON.stringify(state[capId])));
      setModalOpen('cap');
    } else {
      setCurrentPanel(goto);
    }
  };

  const openCapModal = (id) => {
    setCapDraftId(id);
    setCapDraft(JSON.parse(JSON.stringify(state[id])));
    setModalOpen('cap');
  };

  const saveCap = async (e) => {
    e.preventDefault();
    if (!capDraft) return;
    const meta = CAP_META[capDraftId];
    for (const f of meta.fields) {
      if (f.required && !String(capDraft[f.key] || '').trim()) {
        showToast(`${f.label} is required.`, 'error');
        return;
      }
    }
    setSaving(true);
    try {
      const payload = { ...capDraft, active: true };
      const res = await api.put(`/users/capabilities/${capDraftId}`, payload);
      const saved = res.data?.data || payload;
      setState(prev => ({
        ...prev,
        [capDraftId]: JSON.parse(JSON.stringify(saved))
      }));
      setModalOpen(null);
      setCapDraft(null);
      setCapDraftId(null);
      showToast(`${meta.name} activated.`, 'success');
    } catch (error) {
      showToast(error.response?.data?.error || `Failed to save ${meta.name}.`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const capHasData = (id) =>
    Object.entries(state[id] || {}).some(([k, v]) => k !== 'active' && String(v || '').trim() !== '');

  const reactivateCap = async (id) => {
    const meta = CAP_META[id];
    const payload = { ...state[id], active: true };
    try {
      const res = await api.put(`/users/capabilities/${id}`, payload);
      const saved = res.data?.data || payload;
      setState(prev => ({ ...prev, [id]: JSON.parse(JSON.stringify(saved)) }));
      showToast(`${meta.name} turned back on.`, 'success');
    } catch (error) {
      showToast(error.response?.data?.error || `Failed to turn on ${meta.name}.`, 'error');
    }
  };

  const deactivateCap = (id) => {
    const meta = CAP_META[id];
    setConfirmModal({
      title: `Turn off ${meta.name.toLowerCase()}?`,
      message: 'Your data will be kept. You can turn it back on at any time.',
      label: 'Turn off',
      danger: true,
      onConfirm: async () => {
        const payload = { ...state[id], active: false };
        try {
          await api.put(`/users/capabilities/${id}`, payload);
          setState(prev => ({
            ...prev,
            [id]: payload
          }));
          showToast(`${meta.name} turned off.`, 'info');
        } catch (error) {
          showToast(error.response?.data?.error || `Failed to turn off ${meta.name}.`, 'error');
        }
      }
    });
    setModalOpen('confirm');
  };

  const openCapImagePicker = (fieldKey) => {
    capImageFieldRef.current = fieldKey;
    capImageInputRef.current?.click();
  };


  const handleCapImageSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const fieldKey = capImageFieldRef.current;
    if (!file || !fieldKey) return;
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/users/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const url = res.data?.data?.url;
      if (url) {
        setCapDraft(prev => ({ ...prev, [fieldKey]: url }));
      }
    } catch (error) {
      showToast(error.response?.data?.error || 'Image upload failed.', 'error');
    }
  };

  const handlePersonalImageSelected = (field) => async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append(field, file);
      const res = await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const updated = res.data?.data;
      if (updated) {
        setState(prev => ({
          ...prev,
          personal: {
            ...prev.personal,
            photo: updated.profile_image ?? prev.personal.photo,
            cover: updated.cover_image ?? prev.personal.cover
          }
        }));
        showToast(field === 'profile_image' ? 'Profile picture updated.' : 'Cover image updated.', 'success');
      }
    } catch (error) {
      showToast(error.response?.data?.error || 'Image upload failed.', 'error');
    }
  };

  const removeSavedItem = async (sectionKey, id) => {
    try {
      await api.delete(`/users/saved/${id}`);
      setContentData(prev => prev ? {
        ...prev,
        [sectionKey]: prev[sectionKey].filter(item => item.id !== id)
      } : prev);
      showToast('Removed from saved items.', 'success');
    } catch {
      showToast('Could not remove item.', 'error');
    }
  };

  const startPersonalEdit = () => {
    setPersonalDraft(JSON.parse(JSON.stringify(state.personal)));
    setCurrentPanel('personal');
  };

  const updatePersonal = (key, value) => {
    setPersonalDraft(prev => ({ ...prev, [key]: value }));
  };

  const updateSocial = (key, value) => {
    setPersonalDraft(prev => ({ ...prev, social: { ...prev.social, [key]: value } }));
  };

  const savePersonal = async () => {
    if (!personalDraft) return;
    const d = personalDraft;
    const nameParts = d.fullName.trim().split(/\s+/);
    const first_name = nameParts.shift() || '';
    const last_name = nameParts.join(' ');

    setSaving(true);
    try {
      const res = await api.put('/users/profile', {
        first_name,
        last_name,
        phone: d.phone,
        country: d.country,
        city: d.city,
        location: [d.city, d.country].filter(Boolean).join(', '),
        bio: d.bio,
        website: d.website,
        instagram: d.social.instagram,
        twitter: d.social.x,
        linkedin: d.social.linkedin,
        facebook: d.social.facebook
      });
      const updated = res.data?.data;
      if (updated) {
        setState(prev => ({
          ...prev,
          personal: {
            ...prev.personal,
            fullName: d.fullName,
            phone: updated.phone ?? d.phone,
            country: updated.country ?? d.country,
            city: updated.city ?? d.city,
            bio: updated.bio ?? d.bio,
            website: updated.website ?? d.website,
            social: {
              instagram: updated.instagram ?? d.social.instagram,
              x: updated.twitter ?? d.social.x,
              linkedin: updated.linkedin ?? d.social.linkedin,
              facebook: updated.facebook ?? d.social.facebook
            }
          }
        }));
      }
      showToast('Profile saved.', 'success');
    } catch (error) {
      showToast(error.response?.data?.error || 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const runConfirm = () => {
    if (confirmModal && confirmModal.onConfirm) {
      confirmModal.onConfirm();
    }
    setModalOpen(null);
    setConfirmModal(null);
  };

  const viewPublicProfile = (capId) => {
    if (capId === 'seller' && storeSlug) {
      navigate(`/store/${storeSlug}`);
      return;
    }
    const routes = { creator: '/creators', business: '/business' };
    if (routes[capId]) {
      navigate(routes[capId]);
      return;
    }
    if (storeSlug) {
      navigate(`/store/${storeSlug}`);
    } else {
      showToast('Set up a store or activate a profile to see your public page.', 'info');
    }
  };

  const changePassword = async () => {
    const { currentPassword, newPassword, confirmPassword } = passwordDraft;
    if (!currentPassword || !newPassword) {
      showToast('Enter your current and new password.', 'error');
      return;
    }
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.post('/users/change-password', { currentPassword, newPassword });
      setModalOpen(null);
      setPasswordDraft({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated.', 'success');
    } catch (error) {
      showToast(error.response?.data?.error || 'Failed to change password.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deactivateAccount = () => {
    setConfirmModal({
      title: 'Deactivate account?',
      message: 'Your profile will be hidden until you log back in. Nothing is deleted.',
      label: 'Deactivate',
      danger: true,
      onConfirm: async () => {
        try {
          await api.post('/users/deactivate');
          dispatch(logout());
          navigate('/login');
        } catch (error) {
          showToast(error.response?.data?.error || 'Failed to deactivate account.', 'error');
        }
      }
    });
    setModalOpen('confirm');
  };

  const deleteAccount = () => {
    setDeletePassword('');
    setConfirmModal({
      title: 'Delete account permanently?',
      message: 'This permanently removes your profile, listings and data. Enter your password to confirm.',
      label: 'Delete account',
      danger: true,
      passwordConfirm: true,
      onConfirm: async () => {
        try {
          await api.delete('/users/account', { data: { password: deletePassword } });
          dispatch(logout());
          navigate('/');
        } catch (error) {
          showToast(error.response?.data?.error || 'Failed to delete account.', 'error');
        }
      }
    });
    setModalOpen('confirm');
  };

  if (loading) {
    return <ProfilePageSkeleton />;
  }

  const p = state.personal;
  const comp = completionPct();
  const tasks = completionTasks();
  const joined = new Date(state.user.createdAt).toLocaleDateString('en-GB', { month:'long', year:'numeric' });
  const loc = [p.city, p.country].filter(Boolean).join(', ');
  const activeCaps = ['creator','business','seller'].filter(k => state[k].active);

  return (
    <main className="wrap profile-page" style={{ marginTop: '60px' }}>
      {/* Tabs */}
      <div className="tabs-wrap">
        <div className="tabs">
          <button className={`tab ${currentPanel === 'overview' ? 'active' : ''}`} onClick={() => setCurrentPanel('overview')}>
            <LayoutDashboard size={14} /> Overview
          </button>
          <button className={`tab ${currentPanel === 'personal' ? 'active' : ''}`} onClick={() => setCurrentPanel('personal')}>
            <User size={14} /> Personal information
          </button>
          <button className={`tab ${currentPanel === 'profiles' ? 'active' : ''}`} onClick={() => setCurrentPanel('profiles')}>
            <Layers size={14} /> My profiles
          </button>
          <button className={`tab ${currentPanel === 'privacy' ? 'active' : ''}`} onClick={() => setCurrentPanel('privacy')}>
            <Lock size={14} /> Privacy & visibility
          </button>
          <button className={`tab ${currentPanel === 'account' ? 'active' : ''}`} onClick={() => setCurrentPanel('account')}>
            <Settings size={14} /> Account settings
          </button>
        </div>
      </div>

      {/* Overview Panel */}
      {currentPanel === 'overview' && (
        <section className="panel active">
          <div className="hero-profile">
            <div className="hero-body">
              <div className="hero-avatar">{getAvatarHTML('lg', p.fullName, p.photo)}</div>
              <div className="hero-info">
                <div className="hero-name">{p.fullName}<BadgeCheck className="verified" /></div>
                <div className="hero-handle">@{p.username}</div>
                <div className="hero-meta">
                  <button className="membership" onClick={() => copyText(state.user.membershipNumber)} title="Copy membership number">
                    <Hash size={13} /> {state.user.membershipNumber}
                  </button>
                  {loc && <span><MapPin size={13} /> {loc}</span>}
                  <span><Calendar size={13} /> Joined {joined}</span>
                </div>
                <p className="hero-bio">{p.bio || 'Add a short biography so people know who you are.'}</p>
              </div>
              <div className="hero-actions">
                <button className="btn btn-solid btn-sm" onClick={startPersonalEdit}>
                  <Pencil size={14} /> Edit profile
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => viewPublicProfile()}>
                  <Eye size={14} /> View public
                </button>
              </div>
            </div>
          </div>

          <div className="ov-grid">
            <div className="card">
              <div className="card-head">
                <div><h3>Profile completion</h3><p>{comp.done} of {comp.total} steps done — optional fields can be skipped.</p></div>
              </div>
              <div className="card-body">
                <div className="completion-head">
                  <strong>{comp.pct}%</strong>
                  <span>{comp.done}/{comp.total} complete</span>
                </div>
                <div className="completion-bar"><i style={{ width: `${comp.pct}%` }}></i></div>
                <div className="task-list">
                  {tasks.map((t, i) => (
                    <button key={i} className={`task ${t.done ? 'done' : ''}`} onClick={() => runTask(t.goto)}>
                      <span className="task-check">{t.done ? <Check size={11} /> : ''}</span>
                      <span className="task-info">
                        <strong>{t.label}</strong>
                        <span>{t.desc}</span>
                      </span>
                      <ChevronRight size={14} className="task-arrow" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="card">
                <div className="card-head"><div><h3>Active profiles</h3><p>Your identities on Trendorabay.</p></div></div>
                <div className="card-body">
                  <div className="profile-row on">
                    <div className="profile-icon"><User size={16} /></div>
                    <div className="profile-info"><strong>Personal</strong><span>Active</span></div>
                  </div>
                  {['creator','business','seller'].map(id => {
                    const meta = CAP_META[id];
                    const cap = state[id];
                    const Icon = meta.icon;
                    return (
                      <div key={id} className={`profile-row ${cap.active ? 'on' : ''}`}>
                        <div className="profile-icon"><Icon size={16} /></div>
                        <div className="profile-info">
                          <strong>{meta.name.replace(' profile', '')}</strong>
                          <span>{cap.active ? 'Active' : 'Not activated'}</span>
                        </div>
                        <button className="btn btn-ghost btn-xs" onClick={() => cap.active ? navigate('/dashboard', { state: { panel: { creator: 'creator', business: 'business', seller: 'store' }[id] || 'overview' } }) : (capHasData(id) ? reactivateCap(id) : openCapModal(id))}>
                          {cap.active ? 'Manage' : (capHasData(id) ? 'Turn back on' : 'Activate')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card">
                <div className="card-head"><div><h3>Account</h3><p>Your membership on Trendorabay.</p></div></div>
                <div className="card-body">
                  <div className="acct-row">
                    <span className="acct-row-label">Membership</span>
                    <span className="acct-row-val" style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: '11.5px' }}>{state.user.membershipNumber}</span>
                  </div>
                  <div className="acct-row">
                    <span className="acct-row-label">Email</span>
                    <span className="acct-row-val">{p.email}</span>
                  </div>
                  <div className="acct-row">
                    <span className="acct-row-label">Capabilities</span>
                    <span className="acct-row-val">{activeCaps.length ? activeCaps.join(' · ') : 'Personal'}</span>
                  </div>
                  <div className="acct-row">
                    <span className="acct-row-label">Joined</span>
                    <span className="acct-row-val">{joined}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content & activity */}
          <div className="card content-card">
            <div className="card-head">
              <div>
                <h3>Content &amp; activity</h3>
                <p>Everything you've created, saved or applied to on Trendorabay. Sections appear based on your active capabilities.</p>
              </div>
            </div>
            <div className="card-body">
              {[
                { key: 'articles', label: 'My Articles', items: contentData?.articles, link: () => '/dashboard', dateKey: 'created_at' },
                { key: 'briefs', label: 'My Briefs', items: contentData?.briefs, link: () => '/dashboard', dateKey: 'created_at' },
                { key: 'briefApplications', label: 'My Brief Applications', items: contentData?.briefApplications, link: () => '/dashboard', dateKey: 'created_at' },
                { key: 'communities', label: 'My Communities', items: contentData?.communities, link: (i) => `/community/${i.id}`, dateKey: 'joined_at', titleKey: 'name' },
                { key: 'savedStories', label: 'Saved Stories', items: contentData?.savedStories, link: (i) => `/stories/${i.item_id}`, dateKey: 'saved_at', removable: true },
                { key: 'savedOpportunities', label: 'Saved Opportunities', items: contentData?.savedOpportunities, link: (i) => `/opportunities/${i.item_id}`, dateKey: 'saved_at', removable: true },
                { key: 'savedPosts', label: 'Saved Posts', items: contentData?.savedPosts, link: (i) => `/community/${i.community_id || i.item_id}`, dateKey: 'saved_at', removable: true },
                { key: 'opportunities', label: 'My Opportunities', items: contentData?.opportunities, link: (i) => `/opportunities/${i.id}`, dateKey: 'created_at' }
              ].map((row) => {
                const items = row.items || [];
                const isOpen = openContentRow === row.key;
                return (
                  <div className={`content-row ${isOpen ? 'open' : ''}`} key={row.key}>
                    <button className="content-row-head" onClick={() => setOpenContentRow(isOpen ? null : row.key)}>
                      <span className="content-row-name">{row.label}</span>
                      <span className="content-row-meta">
                        {contentData ? `${items.length} item${items.length === 1 ? '' : 's'}` : 'Loading…'}
                        <ChevronRight size={15} />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="content-items">
                        {!contentData ? (
                          <div className="content-empty">Loading…</div>
                        ) : items.length === 0 ? (
                          <div className="content-empty">Nothing here yet.</div>
                        ) : items.map((item) => (
                          <div className="content-item" key={item.id}>
                            <button className="content-item-link" onClick={() => navigate(row.link(item))}>
                              <span className="content-item-title">{item[row.titleKey || 'title'] || 'Untitled'}</span>
                              <span className="content-item-meta">
                                {item.status && <em className={`ci-status s-${item.status}`}>{item.status}</em>}
                                {item.review_status && <em className={`ci-status s-${item.review_status}`}>{item.review_status}</em>}
                                {item[row.dateKey] && new Date(item[row.dateKey]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </span>
                            </button>
                            {row.removable && (
                              <button className="content-item-del" onClick={() => removeSavedItem(row.key, item.id)} title="Remove from saved">
                                <X size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Personal Panel */}
      {currentPanel === 'personal' && (
        <section className="panel active">
          <div className="section-head">
            <h2>Personal information</h2>
            <p>This is what other people see when they discover you. Optional fields can be filled in whenever you like.</p>
          </div>
          <div className="card">
            <div className="card-head"><div><h3>Profile photo</h3><p>Your photo appears on your public profile.</p></div></div>
            <div className="card-body">
              <div className="form-grid">
                <div className="field full">
                  <label>Profile picture</label>
                  <input ref={photoInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePersonalImageSelected('profile_image')} />
                  <div className="upload-row" onClick={() => photoInputRef.current?.click()}>
                    <div className="upload-preview avatar-prev" style={p.photo ? { backgroundImage: `url(${p.photo})` } : {}}>{p.photo ? '' : <User size={20} />}</div>
                    <div className="upload-info">
                      <strong>{p.photo ? 'Replace profile picture' : 'Upload profile picture'}</strong>
                      <span>Square image · JPG or PNG · up to 5MB</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><div><h3>Account details</h3><p>Your username and email on Trendorabay.</p></div></div>
            <div className="card-body">
              <div className="form-grid">
                <div className="field">
                  <label>Username</label>
                  <input type="text" value={p.username} readOnly />
                  <div className="hint">Your public profile link: trendorabay.com/u/{p.username}</div>
                </div>
                <div className="field">
                  <label>Email address</label>
                  <div className="row">
                    <input type="email" value={p.email} readOnly />
                    <span className="cap-status on" style={{ flex: 'none' }}><CheckCircle2 size={11} /> Verified</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><div><h3>Basic information</h3><p>Your name and where you're based.</p></div></div>
            <div className="card-body">
              <div className="form-grid">
                <div className="field"><label>Full name</label><input type="text" value={(personalDraft || p).fullName} onChange={(e) => updatePersonal('fullName', e.target.value)} /></div>
                <div className="field"><label>Phone number</label><input type="tel" value={(personalDraft || p).phone} onChange={(e) => updatePersonal('phone', e.target.value)} placeholder="+254 700 000 000" /></div>
                <div className="field"><label>Country</label><input type="text" value={(personalDraft || p).country} onChange={(e) => updatePersonal('country', e.target.value)} placeholder="Kenya" /></div>
                <div className="field"><label>City</label><input type="text" value={(personalDraft || p).city} onChange={(e) => updatePersonal('city', e.target.value)} placeholder="Nairobi" /></div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><div><h3>About you</h3><p>A short biography and website.</p></div></div>
            <div className="card-body">
              <div className="form-grid">
                <div className="field full">
                  <label>Short biography</label>
                  <textarea rows={3} placeholder="Tell people who you are and what you do." value={(personalDraft || p).bio} onChange={(e) => updatePersonal('bio', e.target.value)}></textarea>
                  <div className="hint">Appears under your name. 160 characters max.</div>
                </div>
                <div className="field full"><label>Website</label><input type="text" value={(personalDraft || p).website} onChange={(e) => updatePersonal('website', e.target.value)} placeholder="yoursite.com" /></div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><div><h3>Social media</h3><p>Links displayed on your public profile.</p></div></div>
            <div className="card-body">
              <div className="form-grid">
                <div className="field"><label>Instagram</label><input type="text" value={(personalDraft || p).social.instagram} onChange={(e) => updateSocial('instagram', e.target.value)} placeholder="@handle" /></div>
                <div className="field"><label>X (Twitter)</label><input type="text" value={(personalDraft || p).social.x} onChange={(e) => updateSocial('x', e.target.value)} placeholder="@handle" /></div>
                <div className="field"><label>LinkedIn</label><input type="text" value={(personalDraft || p).social.linkedin} onChange={(e) => updateSocial('linkedin', e.target.value)} placeholder="in/handle" /></div>
                <div className="field"><label>Facebook</label><input type="text" value={(personalDraft || p).social.facebook} onChange={(e) => updateSocial('facebook', e.target.value)} placeholder="@handle" /></div>
              </div>
            </div>
          </div>

          <div className="form-actions" style={{ marginTop: 0 }}>
            <button className="btn btn-ghost" onClick={() => setPersonalDraft(JSON.parse(JSON.stringify(state.personal)))}>Cancel</button>
            <button className="btn btn-solid" onClick={savePersonal} disabled={saving}><Check size={14} /> {saving ? 'Saving...' : 'Save changes'}</button>
          </div>
        </section>
      )}

      {/* Profiles Panel */}
      {currentPanel === 'profiles' && (
        <section className="panel active">
          <div className="profiles-layout">
            <div className="section-head">
              <h2>My profiles</h2>
              <p>One account, many capabilities. Activate the profiles you need — you can turn any of them on or off at any time. All profiles belong to your single Trendorabay account.</p>
            </div>
            <div className="profiles-grid">
            {['creator', 'business', 'seller'].map(id => {
              const meta = CAP_META[id];
              const cap = state[id];
              const active = cap.active;
              const Icon = meta.icon;
              return (
                <div key={id} className={`cap-card ${active ? 'active' : ''}`}>
                  <div className="cap-top">
                    <div className="cap-icon"><Icon size={20} /></div>
                    <div className="cap-body-info">
                      <h3>{meta.name}</h3>
                      <p>{meta.blurb}</p>
                    </div>
                    <div className={`cap-status ${active ? 'on' : ''}`}>
                      {active ? <CheckCircle2 size={11} /> : <Circle size={11} />} {active ? 'Active' : 'Not activated'}
                    </div>
                  </div>
                  <div className="cap-includes">
                    {meta.includes.map((item, i) => (
                      <span key={i}>{active ? <Check size={12} /> : <Circle size={12} style={{ color: 'var(--muted)' }} />} {item}</span>
                    ))}
                  </div>
                  <div className="cap-actions">
                    <div className="cap-actions-left">
                      {active && <button className="btn btn-outline btn-sm" onClick={() => viewPublicProfile(id)}><Eye size={14} /> View public</button>}
                    </div>
                    <div className="cap-actions-right">
                      {active ? (
                        <>
                          <button className="btn btn-ghost btn-sm" onClick={() => deactivateCap(id)}>Turn off</button>
                          <button className="btn btn-solid btn-sm" onClick={() => openCapModal(id)}><Pencil size={14} /> Manage</button>
                        </>
                      ) : capHasData(id) ? (
                        <button className="btn btn-solid btn-sm" onClick={() => reactivateCap(id)}>Turn back on</button>
                      ) : (
                        <button className="btn btn-solid btn-sm" onClick={() => openCapModal(id)}><Plus size={14} /> {meta.kicker}</button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        </section>
      )}

      {/* Privacy Panel */}
      {currentPanel === 'privacy' && (
        <section className="panel active">
          <div className="section-head">
            <h2>Privacy & visibility</h2>
            <p>Control who can see your profile and how people can reach you. These settings apply across all your profiles.</p>
          </div>

          <div className="card">
            <div className="card-head"><div><h3>Public profile</h3><p>Control whether your profile is visible to visitors.</p></div></div>
            <div className="card-body">
              <div className="setting-row">
                <div className="setting-info">
                  <strong>Public profile</strong>
                  <span>Your profile is visible to anyone on the internet.</span>
                </div>
                <button className="btn btn-outline btn-sm" disabled style={{ opacity: 0.5 }}>Soon</button>
              </div>
              <div className="setting-row">
                <div className="setting-info">
                  <strong>Appear in directory</strong>
                  <span>Your profile shows up in Trendorabay searches and directories.</span>
                </div>
                <button className="btn btn-outline btn-sm" disabled style={{ opacity: 0.5 }}>Soon</button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><div><h3>Personal information visibility</h3><p>Choose which personal details to display publicly.</p></div></div>
            <div className="card-body">
              <div className="setting-row">
                <div className="setting-info">
                  <strong>Show email address</strong>
                  <span>Display your email on your public profile.</span>
                </div>
                <button className="btn btn-outline btn-sm" disabled style={{ opacity: 0.5 }}>Soon</button>
              </div>
              <div className="setting-row">
                <div className="setting-info">
                  <strong>Show phone number</strong>
                  <span>Display your phone number on your public profile.</span>
                </div>
                <button className="btn btn-outline btn-sm" disabled style={{ opacity: 0.5 }}>Soon</button>
              </div>
              <div className="setting-row">
                <div className="setting-info">
                  <strong>Show location</strong>
                  <span>Display your city and country on your public profile.</span>
                </div>
                <button className="btn btn-outline btn-sm" disabled style={{ opacity: 0.5 }}>Soon</button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><div><h3>Profile visibility</h3><p>Choose which profiles are visible publicly.</p></div></div>
            <div className="card-body">
              <div className="setting-row">
                <div className="setting-info">
                  <strong>Creator profile</strong>
                  <span>Show your creator profile in the Creators directory.</span>
                </div>
                <button className="btn btn-outline btn-sm" disabled style={{ opacity: 0.5 }}>Soon</button>
              </div>
              <div className="setting-row">
                <div className="setting-info">
                  <strong>Business profile</strong>
                  <span>Show your business in the Business Directory.</span>
                </div>
                <button className="btn btn-outline btn-sm" disabled style={{ opacity: 0.5 }}>Soon</button>
              </div>
              <div className="setting-row">
                <div className="setting-info">
                  <strong>Seller store</strong>
                  <span>Show your store publicly on the marketplace.</span>
                </div>
                <button className="btn btn-outline btn-sm" disabled style={{ opacity: 0.5 }}>Soon</button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><div><h3>Contact preferences</h3><p>Control how people can reach you.</p></div></div>
            <div className="card-body">
              <div className="setting-row">
                <div className="setting-info">
                  <strong>Allow hire requests</strong>
                  <span>Anyone can send you a hire request from your profile.</span>
                </div>
                <button className="btn btn-outline btn-sm" disabled style={{ opacity: 0.5 }}>Soon</button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Account Panel */}
      {currentPanel === 'account' && (
        <section className="panel active">
          <div className="section-head">
            <h2>Account settings</h2>
            <p>Manage your login details, security and account.</p>
          </div>

          <div className="card">
            <div className="card-head"><div><h3>Login & security</h3><p>Your account credentials.</p></div></div>
            <div className="card-body">
              <div className="setting-row">
                <div className="setting-info"><strong>Email address</strong><span>{p.email} · Verified</span></div>
                <button className="btn btn-outline btn-sm" onClick={() => setCurrentPanel('personal')}>Change</button>
              </div>
              <div className="setting-row">
                <div className="setting-info"><strong>Password</strong><span>Last changed 3 months ago</span></div>
                <button className="btn btn-outline btn-sm" onClick={() => { setPasswordDraft({ currentPassword: '', newPassword: '', confirmPassword: '' }); setModalOpen('password'); }}>Change</button>
              </div>
              <div className="setting-row">
                <div className="setting-info"><strong>Two-factor authentication</strong><span>Coming soon — add an extra layer of security to your account.</span></div>
                <button className="btn btn-outline btn-sm" disabled style={{ opacity: 0.5 }}>Soon</button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><div><h3>Membership</h3><p>Your unique Trendorabay identifier.</p></div></div>
            <div className="card-body">
              <div className="setting-row">
                <div className="setting-info">
                  <strong>Membership number</strong>
                  <span style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: '11.5px' }}>{state.user.membershipNumber}</span>
                </div>
                <button className="btn btn-outline btn-sm" onClick={() => copyText(state.user.membershipNumber)}><Copy size={14} /> Copy</button>
              </div>
              <div className="setting-row">
                <div className="setting-info"><strong>Member since</strong><span>{new Date(state.user.createdAt).toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' })}</span></div>
              </div>
            </div>
          </div>

          <div className="card danger-card">
            <div className="card-head"><div><h3>Danger zone</h3><p>These actions affect access to your account.</p></div></div>
            <div className="card-body">
              <div className="danger-row">
                <div className="danger-row-info"><strong>Deactivate account</strong><span>Hide your profile until you reactivate. Nothing is deleted.</span></div>
                <button className="btn btn-outline btn-sm" onClick={deactivateAccount}>Deactivate</button>
              </div>
              <div className="danger-row">
                <div className="danger-row-info"><strong>Delete account</strong><span>Permanently remove your profile, listings and data.</span></div>
                <button className="btn btn-danger btn-sm" onClick={deleteAccount}>Delete account</button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast show ${toast.type}`}>
          {toast.type === 'error' && <AlertCircle size={15} />}
          {toast.type === 'success' && <CheckCircle2 size={15} />}
          {toast.type === 'info' && <Circle size={15} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Hidden input for capability image uploads */}
      <input ref={capImageInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleCapImageSelected} />

      {/* Capability Modal */}
      {modalOpen === 'cap' && (
        <div className="overlay open" onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(null); }}>
          <div className="modal" role="dialog" aria-modal="true">
            <button className="modal-close" onClick={() => setModalOpen(null)}><X size={14} /></button>
            <div className="modal-body">
              <h2>{CAP_META[capDraftId].name}</h2>
              <p>{state[capDraftId].active ? 'Update your details below. Changes go live on your public profile immediately.' : 'Complete the details below to activate this profile. You can edit everything later.'}</p>
              <form onSubmit={saveCap}>
                <div className="form-grid">
                  {CAP_META[capDraftId].fields.map(field => (
                    <div key={field.key} className={field.type === 'image' ? 'field full' : 'field'}>
                      <label>{field.label}{field.required ? ' *' : ''}</label>
                      {field.type === 'image' ? (
                        <div className="upload-row" onClick={() => openCapImagePicker(field.key)}>
                          <div className={`upload-preview ${field.kind === 'cover' ? 'cover-prev' : 'avatar-prev'}`} style={capDraft[field.key] ? { backgroundImage: `url(${capDraft[field.key]})` } : {}}>
                            {capDraft[field.key] ? '' : <User size={20} />}
                          </div>
                          <div className="upload-info">
                            <strong>{capDraft[field.key] ? 'Replace image' : 'Upload image'}</strong>
                            <span>{field.kind === 'cover' ? 'Wide image · at least 1200×400' : 'Square image · JPG or PNG · up to 5MB'}</span>
                          </div>
                        </div>
                      ) : field.type === 'select' ? (
                        <select value={capDraft[field.key] || ''} onChange={(e) => setCapDraft(prev => ({ ...prev, [field.key]: e.target.value }))}>
                          <option value="">Select…</option>
                          {field.options.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : field.type === 'textarea' ? (
                        <textarea rows={3} placeholder={field.placeholder || ''} value={capDraft[field.key] || ''} onChange={(e) => setCapDraft(prev => ({ ...prev, [field.key]: e.target.value }))}></textarea>
                      ) : (
                        <input type={field.type || 'text'} value={capDraft[field.key] || ''} placeholder={field.placeholder || ''} onChange={(e) => setCapDraft(prev => ({ ...prev, [field.key]: e.target.value }))} />
                      )}
                      {field.hint && <div className="hint">{field.hint}</div>}
                    </div>
                  ))}
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(null)}>Cancel</button>
                  <button type="submit" className="btn btn-solid">{state[capDraftId].active ? 'Save changes' : 'Activate'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Password Change Modal */}
      {modalOpen === 'password' && (
        <div className="overlay open" onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(null); }}>
          <div className="modal modal-sm" role="dialog" aria-modal="true">
            <button className="modal-close" onClick={() => setModalOpen(null)}><X size={14} /></button>
            <div className="modal-body">
              <h2>Change password</h2>
              <p>Enter your current password and choose a new one.</p>
              <div className="form-grid">
                <div className="field full">
                  <label>Current password</label>
                  <input type="password" value={passwordDraft.currentPassword} onChange={(e) => setPasswordDraft(prev => ({ ...prev, currentPassword: e.target.value }))} />
                </div>
                <div className="field full">
                  <label>New password</label>
                  <input type="password" value={passwordDraft.newPassword} onChange={(e) => setPasswordDraft(prev => ({ ...prev, newPassword: e.target.value }))} />
                </div>
                <div className="field full">
                  <label>Confirm new password</label>
                  <input type="password" value={passwordDraft.confirmPassword} onChange={(e) => setPasswordDraft(prev => ({ ...prev, confirmPassword: e.target.value }))} />
                </div>
              </div>
              <div className="modal-actions">
                <button className="btn btn-ghost" onClick={() => setModalOpen(null)}>Cancel</button>
                <button className="btn btn-solid" onClick={changePassword} disabled={saving}>{saving ? 'Updating...' : 'Update password'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal */}
      {modalOpen === 'confirm' && (
        <div className="overlay open" onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(null); }}>
          <div className="modal modal-sm" role="dialog" aria-modal="true">
            <div className="modal-body">
              <h2>{confirmModal.title}</h2>
              <p>{confirmModal.message}</p>
              {confirmModal.passwordConfirm && (
                <div className="field full" style={{ marginBottom: '14px' }}>
                  <label>Password</label>
                  <input type="password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} placeholder="Enter your password" />
                </div>
              )}
              <div className="modal-actions">
                <button className="btn btn-ghost" onClick={() => setModalOpen(null)}>Cancel</button>
                <button className={`btn ${confirmModal.danger ? 'btn-danger' : 'btn-solid'}`} onClick={runConfirm}>{confirmModal.label}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default ProfilePage;
