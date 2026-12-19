import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CommunityPageSkeleton from '../../components/CommunityPageSkeleton';
import api from '../../services/api';
import './CommunityPage.css';

const CommunityPage = () => {
  const navigate = useNavigate();
  const API_BASE = '/api';

  const [communities, setCommunities] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('Newest');
  const [joinedCommunities, setJoinedCommunities] = useState(() => {
    // Initialize from localStorage
    const saved = localStorage.getItem('joinedCommunities');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const [categories, setCategories] = useState(['All']);
  const [activeMembers, setActiveMembers] = useState([]);


  useEffect(() => {
    fetchCommunities();
    fetchUserJoinedCommunities();
    fetchCategories();
    fetchDiscussions();
    fetchActiveMembers();
  }, []);

  const fetchActiveMembers = async () => {
    try {
      const response = await fetch(`${API_BASE}/communities/members/recent`);
      const data = await response.json();
      if (data.success && data.data) {
        setActiveMembers(data.data);
      }
    } catch (error) {
      console.error('Error fetching active members:', error);
    }
  };

  const fetchDiscussions = async () => {
    try {
      const response = await fetch(`${API_BASE}/community-discussions?limit=5`);
      const data = await response.json();
      if (data.success && data.data) {
        setDiscussions(data.data);
      }
    } catch (error) {
      console.error('Error fetching discussions:', error);
    }
  };

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m} min ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} hr${h > 1 ? 's' : ''} ago`;
    const d = Math.floor(h / 24);
    return d === 1 ? '1 day ago' : `${d} days ago`;
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_BASE}/communities/categories`);
      const data = await response.json();
      if (data.success && data.data) {
        setCategories(['All', ...data.data]);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchUserJoinedCommunities = async () => {
    try {
      const userStr = localStorage.getItem('trendorabay-user');
      if (!userStr) return;
      
      const user = JSON.parse(userStr);
      const response = await fetch(`${API_BASE}/communities/user/${user.id}`);
      const data = await response.json();
      if (data.success && data.data) {
        const joinedIds = new Set(data.data.map(c => c.id));
        setJoinedCommunities(joinedIds);
      }
    } catch (error) {
      console.error('Error fetching joined communities:', error);
    }
  };

  const fetchCommunities = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/communities?limit=100`);
      const data = await response.json();
      if (data.success && data.data) {
        const transformed = data.data.map(community => ({
          id: community.id,
          dbId: community.id,
          name: community.name,
          category: community.category || 'General',
          shortDesc: community.short_description || community.description || 'A community for creative professionals',
          members: community.member_count || community.members || 0,
          cover: community.cover_image_url || community.cover || '',
          createdAt: community.created_at || null,
        }));
        setCommunities(transformed);
      }
    } catch {
      // Use mock data if API fails
      const mockCommunities = [
        { id: 1, dbId: 1, name: 'Art Community', category: 'Art', shortDesc: 'Drawing, painting, digital art and critique circles.', members: 4820, cover: '' },
        { id: 2, dbId: 2, name: 'Technology Community', category: 'Technology', shortDesc: 'Developers, designers and product builders.', members: 6140, cover: '' },
        { id: 3, dbId: 3, name: 'Fashion Community', category: 'Fashion', shortDesc: 'Designers, stylists, textile makers and photographers.', members: 3210, cover: '' },
        { id: 4, dbId: 4, name: 'Music Community', category: 'Music', shortDesc: 'Producers, musicians, engineers and composers.', members: 2880, cover: '' },
        { id: 5, dbId: 5, name: 'Photography Community', category: 'Photography', shortDesc: 'Weekly photo walks, critiques, gear talk and documentary projects.', members: 3560, cover: '' },
        { id: 6, dbId: 6, name: 'Writing Community', category: 'Writing', shortDesc: 'Essayists, journalists, poets and copywriters.', members: 2140, cover: '' },
      ];
      setCommunities(mockCommunities);
    } finally {
      setLoading(false);
    }
  };

  const openCommunity = (community) => {
    navigate(`/community/${community.id}`);
  };

  const toggleJoin = async (community) => {
    try {
      // Get user ID from localStorage
      const userStr = localStorage.getItem('trendorabay-user');
      if (!userStr) {
        localStorage.setItem('redirectAfterLogin', window.location.pathname);
        navigate('/login');
        return;
      }
      const user = JSON.parse(userStr);
      const userId = user.id;

      const endpoint = joinedCommunities.has(community.dbId) ? 'leave' : 'join';
      const response = await api.post(`/communities/${community.dbId}/${endpoint}`, {
        user_id: userId,
      });
      const data = response.data;
      if (data.success) {
        const newJoined = new Set(joinedCommunities);
        if (joinedCommunities.has(community.dbId)) {
          newJoined.delete(community.dbId);
        } else {
          newJoined.add(community.dbId);
        }
        setJoinedCommunities(newJoined);
        // Persist to localStorage
        localStorage.setItem('joinedCommunities', JSON.stringify(Array.from(newJoined)));
      } else {
        alert(data.error || 'Failed to update membership');
      }
    } catch (error) {
      console.error('Error toggling join:', error);
      alert('Failed to update membership');
    }
  };

  const filteredCommunities = communities.filter(community => {
    const matchesCategory = selectedCategory === 'All' || community.category === selectedCategory;
    const matchesSearch = community.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         community.shortDesc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  }).sort((a, b) => {
    // If user has joined communities, show joined ones first
    const aJoined = joinedCommunities.has(a.dbId);
    const bJoined = joinedCommunities.has(b.dbId);
    
    if (aJoined && !bJoined) return -1;
    if (!aJoined && bJoined) return 1;

    // Sort within joined/unjoined groups by the selected criterion
    switch (sortBy) {
      case 'Most members': return b.members - a.members;
      case 'Newest': {
        const at = new Date(a.createdAt || 0).getTime();
        const bt = new Date(b.createdAt || 0).getTime();
        if (at !== bt) return bt - at;
        return b.id - a.id;
      }
      case 'Small & close-knit': return a.members - b.members;
      default: return b.members - a.members; // Most active ≈ largest membership
    }
  });

  if (loading) {
    return <CommunityPageSkeleton />;
  }

  return (
    <div className="community-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">Africa's creative communities</div>
            <h1>Find your people. <em>Build your space.</em></h1>
            <p>Join communities built around your discipline. Share work-in-progress, discuss ideas, find collaborators, ask for feedback and grow alongside people who understand the craft.</p>
            <div className="hero-cta">
              <button className="dark-btn">Browse Communities</button>
              <button className="light-btn">Start a Community</button>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta"><img src="/landing-hero-3.jpeg" alt="African fashion" /></div>
            <div className="tile tb"><img src="/landing-hero-1.jpeg" alt="Creator" /></div>
            <div className="tile tc"><img src="/landing-hero-2.jpeg" alt="Art" /></div>
          </div>
        </div>
      </section>

      {/* Featured Communities */}
      <section className="section alt" id="featured">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Featured</span>
              <h2 style={{marginTop: '11px'}}>Communities to Join</h2>
              <p>The most active and welcoming communities on Trendorabay — each with its own rhythm, culture and conversations.</p>
            </div>
          </div>
          <div className="featured-grid">
            {communities
              .filter(community => !joinedCommunities.has(community.dbId))
              .sort((a, b) => b.members - a.members)
              .slice(0, 3)
              .map((community, index) => (
              <div key={community.id} className="community-tile" onClick={() => openCommunity(community)}>
                <div className="community-tile-cover">
                  {community.cover ? (
                    <img src={community.cover} alt={community.name} />
                  ) : (
                    <div className={`art art-${(index % 14) + 1}`}></div>
                  )}
                </div>
                <div className="community-tile-name">{community.name}</div>
                <p className="community-tile-desc">{community.shortDesc}</p>
                <div className="community-tile-meta">
                  <div className="members">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    <strong>{community.members}</strong>
                  </div>
                  <button 
                    className={`join-btn ${joinedCommunities.has(community.dbId) ? 'joined' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleJoin(community);
                    }}
                  >
                    {joinedCommunities.has(community.dbId) ? 'Member' : 'Join'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* All Communities */}
      <section className="section alt" id="browse">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">All Communities</span>
              <h2 style={{marginTop: '11px'}}>Browse Everything</h2>
              <p>Filter by discipline, size or activity level. Every community shows its member count, activity and moderators.</p>
            </div>
          </div>

          <div className="chips">
            <span className="chip-label">Category</span>
            {categories.map(category => (
              <button
                key={category}
                className={`chip ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="filter-bar">
            <div className="field">
              <label>Search</label>
              <input 
                type="text" 
                placeholder="Community name, topic or keyword" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Sort by</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option>Most active</option>
                <option>Most members</option>
                <option>Newest</option>
                <option>Small & close-knit</option>
              </select>
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => { setSelectedCategory('All'); setSearchQuery(''); setSortBy('Newest'); }}>Reset</button>
          </div>

          <div className="results-head">
            <p><b>{filteredCommunities.length}</b> communities found</p>
          </div>

          <div className="communities-grid">
            {filteredCommunities.map((community, index) => (
              <div key={community.id} className="community-tile" onClick={() => openCommunity(community)}>
                <div className="community-tile-cover">
                  {community.cover ? (
                    <img src={community.cover} alt={community.name} />
                  ) : (
                    <div className={`art art-${(index % 14) + 1}`}></div>
                  )}
                </div>
                <div className="community-tile-name">{community.name}</div>
                <p className="community-tile-desc">{community.shortDesc}</p>
                <div className="community-tile-meta">
                  <div className="members">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    <strong>{community.members}</strong>
                  </div>
                  <button 
                    className={`join-btn ${joinedCommunities.has(community.dbId) ? 'joined' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleJoin(community);
                    }}
                  >
                    {joinedCommunities.has(community.dbId) ? 'Member' : 'Join'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Discussion Feed */}
      <section className="section" id="discussions">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Discussions</span>
              <h2 style={{marginTop: '11px'}}>What the Community Is Talking About</h2>
              <p>Recent threads from across the platform — questions, critiques, project updates and shared work-in-progress.</p>
            </div>
            <button className="btn btn-outline btn-sm">All discussions →</button>
          </div>

          <div className="discussion-grid">
            <div className="feed">
              {discussions.length > 0 ? discussions.map((discussion, index) => {
                const name = discussion.first_name ? `${discussion.first_name} ${discussion.last_name || ''}` : discussion.username;
                const initial = (discussion.first_name || discussion.username || 'U').substring(0, 2).toUpperCase();
                return (
                  <article key={discussion.id} className="discussion-card" style={{cursor: 'pointer'}} onClick={() => navigate(`/community/${discussion.community_id}`)}>
                    <div className="disc-top">
                      {discussion.profile_image ? (
                        <img src={discussion.profile_image} alt="" className="av av-img" style={{width: 36, height: 36, borderRadius: '50%', objectFit: 'cover'}} />
                      ) : (
                        <div className={`av av-${(index % 6) + 1}`}>{initial}</div>
                      )}
                      <div className="disc-author">
                        <strong>{name}</strong>
                        <span>Member</span>
                      </div>
                      <div className="disc-time">{timeAgo(discussion.created_at)}</div>
                    </div>
                    <h3 className="disc-title">{discussion.title}</h3>
                    <p className="disc-excerpt">{discussion.content}</p>
                    <div className="disc-tags">
                      <span className="tag">{discussion.tag === 'wip' ? 'WIP' : (discussion.tag || 'General')}</span>
                    </div>
                    <div className="disc-foot">
                      <div className="stat">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                        {discussion.replies_count || 0} replies
                      </div>
                      <div className="stat">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        {discussion.views || 0} views
                      </div>
                      <span className="disc-community">{discussion.community_name || 'General'}</span>
                    </div>
                  </article>
                );
              }) : (
                <p style={{color: 'var(--muted)', fontSize: '13px'}}>No discussions yet — start one in your community.</p>
              )}
            </div>

            <aside className="sidebar">
              <div className="side-card">
                <h4>Trending Topics</h4>
                <div className="side-trend"><span className="tag-name">#kerning</span><span className="tag-count">128 posts</span></div>
                <div className="side-trend"><span className="tag-name">#ai-and-design</span><span className="tag-count">94 posts</span></div>
                <div className="side-trend"><span className="tag-name">#portfolio-review</span><span className="tag-count">76 posts</span></div>
                <div className="side-trend"><span className="tag-name">#client-redflags</span><span className="tag-count">62 posts</span></div>
                <div className="side-trend"><span className="tag-name">#afrofuturism</span><span className="tag-count">48 posts</span></div>
              </div>

              <div className="side-card">
                <h4>Active Members</h4>
                <div className="side-members">
                  {activeMembers.length > 0 ? activeMembers.map((member, i) => {
                    const name = member.first_name || member.username || 'Member';
                    const initials = name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
                    return (
                      <span key={member.id} className="side-member">
                        <div className={`av av-${(i % 6) + 1}`} style={{ position: 'relative', overflow: 'hidden' }}>
                          {initials}
                          {member.avatar && (
                            <img src={member.avatar} alt={name} onError={(e) => e.currentTarget.remove()} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                          )}
                        </div>
                        {name}
                      </span>
                    );
                  }) : (
                    <p style={{ fontSize: '11.5px', color: 'var(--muted)' }}>No members yet.</p>
                  )}
                </div>
              </div>

              <div className="side-card">
                <h4>Community Rules</h4>
                <div style={{fontSize: '11.5px', color: 'var(--ink-soft)', lineHeight: '1.7', display: 'flex', flexDirection: 'column', gap: '8px'}}>
                  <div>1. Be generous with feedback — crit the work, not the person.</div>
                  <div>2. Give credit. Always tag the maker, model or collaborator.</div>
                  <div>3. No promotional spam. Share work, not sales pitches.</div>
                  <div>4. Ask for permission before using someone's work in progress.</div>
                  <div>5. Keep it kind — this is a place to grow, not to flex.</div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Events */}
      <section className="section alt" id="events">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Events & Meetups</span>
              <h2 style={{marginTop: '11px'}}>Meet in Person — or Online</h2>
              <p>Workshops, meetups, critiques, studio tours and talks organized by communities across the continent.</p>
            </div>
            <button className="btn btn-outline btn-sm">Full calendar →</button>
          </div>

          <div className="events-grid">
            {[1, 2, 3].map((_, index) => (
              <article key={index} className="event-card">
                <div className="event-cover">
                  <div className={`art art-${(index % 14) + 1}`}></div>
                  <div className="event-date">
                    <div className="month">NOV</div>
                    <div className="day">15</div>
                  </div>
                  <div className="event-live">
                    <span className="pill live">Live</span>
                  </div>
                </div>
                <div className="event-body">
                  <div className="event-cat">Workshop</div>
                  <div className="event-name">Design Systems Workshop</div>
                  <div className="event-info">
                    <div className="row">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      2:00 PM EAT
                    </div>
                    <div className="row">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      Virtual
                    </div>
                  </div>
                  <p className="event-desc">Learn how to build scalable design systems for your projects.</p>
                  <div className="event-foot">
                    <div className="event-attendees">
                      <div className={`av av-${(index % 6) + 1}`}>A</div>
                      <div className={`av av-${(index + 1) % 6 + 1}`}>B</div>
                      <div className={`av av-${(index + 2) % 6 + 1}`}>C</div>
                      <span className="count">+24 attending</span>
                    </div>
                    <button className="btn btn-solid btn-sm">Register</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default CommunityPage;
