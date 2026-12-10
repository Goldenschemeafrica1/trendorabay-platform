import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './StoriesPage.css';
import StoriesPageSkeleton from './StoriesPageSkeleton';

const StoriesPage = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [showAll, setShowAll] = useState(false);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const INITIAL_SHOW = 9;

  // Helper function to strip HTML tags
  const stripHtml = (html) => {
    if (!html) return '';
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  // Fallback sample data
  const SAMPLE_STORIES = useMemo(() => [
    { id: 1, title: 'The designers rebuilding Swahili typography from scratch',
      cat: 'Creators & craft', author: 'Amara Kimani', city: 'Nairobi',
      date: '2025-11-04', readTime: '12 min', views: 2840, art: 'art-3', featured: true,
      dek: 'Inside the small Mombasa studio turning historical manuscripts and carved door lintels into a modern Swahili type system — and why it matters for how the coast represents itself.',
      body: ['For decades, Swahili visual identity has lived on borrowed forms. Colonial-era typefaces. Imported design systems. A visual language that was never quite right for the sounds and rhythms of the coast.'],
      bio: 'Writer and cultural critic covering design, craft and East African identity for a decade.'
    },
    { id: 2, title: 'What Lagos looks like from a bicycle',
      cat: 'Travel & place', author: 'Tunde Adeyemi', city: 'Lagos',
      date: '2025-10-30', readTime: '9 min', views: 1980, art: 'art-5',
      dek: 'A photo essay on the two-wheeled revolution quietly changing how people move through Lagos — from delivery riders to weekend cyclists reclaiming the roads.',
      body: ['Lagos was not built for bicycles. Its roads, its traffic, its weather — none of it cooperates. And yet, quietly, cycling is growing.'],
      bio: 'Photojournalist based in Lagos. His work has appeared in several African and international publications.'
    },
    { id: 3, title: 'The cooperative that outgrew its founder',
      cat: 'Business & entrepreneurship', author: 'Njeri Waweru', city: 'Mombasa',
      date: '2025-10-24', readTime: '14 min', views: 2210, art: 'art-1',
      dek: 'How a small weaving collective in Kilifi became a template for worker-owned business on the Kenyan coast — and the tensions that came with scaling past the person who started it.',
      body: ['When Halima started weaving kikoi in her home workshop in Kilifi, she wasn\'t thinking about worker-owned cooperatives.'],
      bio: 'Njeri writes about business, cooperatives and the East African coast. She lives in Mombasa.'
    },
    { id: 4, title: 'Inside the Mombasa studios turning dhow wood into furniture',
      cat: 'Food & design', author: 'Fatuma Omar', city: 'Mombasa',
      date: '2025-10-18', readTime: '8 min', views: 1560, art: 'art-4',
      dek: 'The furniture makers giving retired dhows a second life — and the design language emerging from that material reuse.',
      body: ['Every dhow that reaches the end of its working life becomes material. The mahogany hulls, the masts, the decking — all of it gets reclaimed.'],
      bio: 'Fatuma is a design writer based in Mombasa, covering craft, material and the coastal visual scene.'
    },
    { id: 5, title: 'The podcast boom nobody saw coming',
      cat: 'Culture & identity', author: 'David Kimani', city: 'Nairobi',
      date: '2025-10-12', readTime: '10 min', views: 1890, art: 'art-8',
      dek: 'In the last two years, East African podcasting has grown from a niche hobby into a real industry. Here\'s who\'s building it — and who\'s funding it.',
      body: ['Two years ago, there were maybe a dozen active East African podcasts worth listening to. Today there are hundreds.'],
      bio: 'David covers culture and media in Nairobi. He is also a podcast producer.'
    },
    { id: 6, title: "Kenya's quiet fintech revolution is happening in Kisumu",
      cat: 'Technology & innovation', author: 'Sarah Wanjiku', city: 'Kisumu',
      date: '2025-10-06', readTime: '11 min', views: 1720, art: 'art-2',
      dek: 'While everyone watches Nairobi, a new generation of fintech startups is building in Kisumu. And their products look nothing like what\'s coming out of the capital.',
      body: ['Nairobi gets the attention. But the fintech products being built for Kisumu and the surrounding region solve a different set of problems.'],
      bio: 'Sarah is a technology writer covering the East African startup ecosystem.'
    },
    { id: 7, title: 'The chefs putting Swahili coastal cuisine back on the map',
      cat: 'Food & design', author: 'Amina Mwinyi', city: 'Mombasa',
      date: '2025-09-29', readTime: '9 min', views: 2140, art: 'art-7',
      dek: 'A generation of chefs is reclaiming the Swahili kitchen — moving it from the domestic space to the restaurant, and rebuilding its reputation along the way.',
      body: ['For a long time, Swahili coastal cuisine was treated as home food — something you ate in the domestic space, not something you ordered in a restaurant.'],
      bio: 'Amina is a food writer based in Mombasa. She runs a supper club focused on coastal cooking.'
    },
    { id: 8, title: 'How M-Pesa changed what a bank looks like',
      cat: 'Business & entrepreneurship', author: 'Joseph Mwangi', city: 'Nairobi',
      date: '2025-09-22', readTime: '13 min', views: 3080, art: 'art-6',
      dek: 'Twenty years after M-Pesa launched, its influence on banking across Africa is impossible to overstate. But the next wave of innovation may be happening without it.',
      body: ['When M-Pesa launched in 2007, nobody predicted it would reshape banking across Africa. Twenty years on, the platform processes more transactions than any traditional bank in the region.'],
      bio: 'Joseph writes about business and finance across East Africa. He was previously a banking analyst.'
    },
    { id: 9, title: "The Kigali studio building Africa's next typefaces",
      cat: 'Creators & craft', author: 'Élise Niyonsaba', city: 'Kigali',
      date: '2025-09-15', readTime: '10 min', views: 1420, art: 'art-3',
      dek: 'How a small Kigali type studio became the unlikely home of some of the continent\'s most ambitious independent type projects.',
      body: ['Type design in Africa is a small field — but a growing one. And right now, some of the most ambitious work is coming out of Kigali.'],
      bio: 'Élise is a Kigali-based writer and designer covering East African visual culture.'
    },
    { id: 10, title: 'Photo essay: The matatu artists of Nairobi',
      cat: 'Culture & identity', author: 'Brian Ochieng', city: 'Nairobi',
      date: '2025-09-08', readTime: '7 min', views: 2650, art: 'art-5',
      dek: 'A portrait of the painters, airbrushers and graphic designers who turn matatus into moving canvases — and the visual language they\'ve built.',
      body: ['The matatu is more than transport. It\'s a canvas. And the artists who paint them have built one of the most distinctive visual languages in African design.'],
      bio: 'Brian is a photojournalist working across culture and urban life in Nairobi.'
    },
    { id: 11, title: 'Why African fashion weeks are moving inland',
      cat: 'Culture & identity', author: 'Zawadi Kimani', city: 'Nairobi',
      date: '2025-08-31', readTime: '8 min', views: 1310, art: 'art-4',
      dek: 'Lagos and Cape Town are still fashion capitals. But the fastest-growing fashion scenes are now inland — in cities that never had a fashion week until recently.',
      body: ['For decades, African fashion week circuits orbited Lagos and Cape Town. Not anymore. Kampala. Kigali. Nairobi. Windhoek.'],
      bio: 'Zawadi covers fashion and culture across East Africa. She has reported from fashion weeks on three continents.'
    },
    { id: 12, title: 'The architects designing for heat',
      cat: 'Travel & place', author: 'Hassan Ali', city: 'Zanzibar',
      date: '2025-08-24', readTime: '11 min', views: 1740, art: 'art-1',
      dek: 'With temperatures rising across East Africa, a new generation of architects is looking back at traditional coastal design for answers.',
      body: ['Zanzibar has been designing for heat for centuries. Thick coral stone walls, deep verandas, high ceilings, cross-ventilation — all of it developed long before the term "passive cooling" existed.'],
      bio: 'Hassan is an architect and writer based in Zanzibar, focused on traditional coastal building.'
    },
    { id: 13, title: "Inside the cooperative making Kilifi's famous sisal baskets",
      cat: 'Creators & craft', author: 'Fatuma Yusuf', city: 'Kilifi',
      date: '2025-08-17', readTime: '8 min', views: 1180, art: 'art-8',
      dek: 'A visit to the women\'s cooperative that has been weaving sisal baskets in Kilifi for three generations — and how they\'re bringing the craft online.',
      body: ['The baskets are everywhere in Kilifi. Tourists buy them, hotels order them in bulk, and the weaving tradition itself has been passed down through families for over a century.'],
      bio: 'Fatuma writes about craft and cooperative business on the Kenyan coast.'
    },
    { id: 14, title: 'The fintech startups rebuilding remittances',
      cat: 'Technology & innovation', author: 'Élise Niyonsaba', city: 'Kigali',
      date: '2025-08-10', readTime: '10 min', views: 1490, art: 'art-2',
      dek: 'Sending money home to East Africa is expensive, slow and confusing. A new crop of startups is trying to change that — starting with the diaspora.',
      body: ['Roughly $100 billion flows into Africa every year in remittances. But the cost of sending it remains one of the highest in the world.'],
      bio: 'Élise covers technology and innovation across East Africa.'
    },
    { id: 15, title: 'What the next generation of African publishers looks like',
      cat: 'Business & entrepreneurship', author: 'Njeri Waweru', city: 'Mombasa',
      date: '2025-08-03', readTime: '12 min', views: 1320, art: 'art-6',
      dek: 'Independent publishers across East Africa are building new models for what publishing can be — and they look nothing like the legacy houses.',
      body: ['Publishing in Africa has always been fragile. Small print runs, expensive distribution, thin margins, limited access to capital. The independent publishers surviving today are the ones that found a way around those constraints.'],
      bio: 'Njeri writes about business, cooperatives and the East African coast. She lives in Mombasa.'
    }
  ], []);

  // Fetch stories from API
  useEffect(() => {
    const fetchStories = async () => {
      try {
        setLoading(true);
        const response = await api.get('/stories?limit=100');
        const storiesData = response.data?.data || response.data || [];
        
        // Transform API data to match the expected format
        const transformedStories = storiesData.map((story, index) => ({
          id: story.id || index + 1,
          title: story.title || 'Untitled Story',
          cat: story.categoryName || 'General',
          author: (story.author?.name && story.author.name !== 'Unknown Author' ? story.author.name : null) || story.author_name || 'Trendorabay',
          authorAvatar: story.author?.avatar || story.author_avatar || null,
          city: story.country || story.author?.location || '',
          date: story.publishedDate || story.createdAt || new Date().toISOString(),
          readTime: (story.readTime || '5 min').replace(/\s*read\s*$/i, ''),
          views: story.views || 0,
          art: `art-${(index % 8) + 1}`,
          image: story.image || story.imageUrl || null,
          featured: story.featured === 1 || story.featured === true || index === 0,
          dek: story.content ? stripHtml(story.content).substring(0, 200) + '...' : 'No description available.',
          body: story.content ? [stripHtml(story.content)] : ['No content available.'],
          bio: story.author?.bio || 'Contributing writer'
        }));
        
        setStories(transformedStories);
      } catch (err) {
        console.error('Error fetching stories:', err);
        setStories(SAMPLE_STORIES);
        setError(null); // Don't show error, just use fallback
      } finally {
        setLoading(false);
      }
    };

    fetchStories();
  }, [SAMPLE_STORIES]);

  // Extract categories dynamically from stories
  const CATEGORIES = ['All', ...new Set(stories.map(s => s.cat))];

  const AV_COLORS = [
    'linear-gradient(135deg,#7c5aa8,#4a3470)',
    'linear-gradient(135deg,#3f8f7a,#1f5f5a)',
    'linear-gradient(135deg,#c08a3e,#8a5c1e)',
    'linear-gradient(135deg,#3f6f9c,#22415f)',
    'linear-gradient(135deg,#a8503f,#6d2a20)',
    'linear-gradient(135deg,#3f6f6b,#1f4a44)'
  ];

  // Helper functions
  const initials = (name) => {
    return String(name || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
  };

  const avatarColor = (name) => {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return AV_COLORS[h % AV_COLORS.length];
  };

  const fmtDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  // Filter and sort
  const getFiltered = () => {
    let arr = [...stories];

    if (activeCategory !== 'All') {
      arr = arr.filter(s => s.cat === activeCategory);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      arr = arr.filter(s =>
        s.title.toLowerCase().includes(q) ||
        s.dek.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.cat.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'newest') arr.sort((a, b) => new Date(b.date) - new Date(a.date));
    else if (sortBy === 'oldest') arr.sort((a, b) => new Date(a.date) - new Date(b.date));
    else if (sortBy === 'popular') arr.sort((a, b) => b.views - a.views);
    else if (sortBy === 'quickest') arr.sort((a, b) => parseInt(a.readTime) - parseInt(b.readTime));

    return arr;
  };

  const filtered = getFiltered();
  const featured = stories.find(s => s.featured);
  const showFeatured = activeCategory === 'All' && !searchTerm && sortBy === 'newest';
  const gridStories = (showFeatured && featured) ? filtered.filter(s => s.id !== featured.id) : filtered;
  const toShow = showAll ? gridStories : gridStories.slice(0, INITIAL_SHOW);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setShowAll(false);
    // Scroll to toolbar
    document.querySelector('.toolbar-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSearch = (v) => {
    setSearchTerm(v);
    setShowAll(false);
  };

  const handleSort = (v) => {
    setSortBy(v);
    setShowAll(false);
  };

  const clearFilters = () => {
    setActiveCategory('All');
    setSearchTerm('');
    setSortBy('newest');
    setShowAll(false);
  };

  const openStory = (story) => {
    navigate(`/stories/${story.slug || story.id}`);
  };

  // Close modal on escape
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        // No modal to close anymore
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, []);


  // Show loading state
  if (loading) {
    return <StoriesPageSkeleton />;
  }

  // Show error state
  if (error) {
    return (
      <div className="stories-page">
        <div className="wrap" style={{ padding: '100px 20px', textAlign: 'center' }}>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="btn btn-solid">Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="stories-page">
      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">Trendorabay Stories</div>
            <h1>Every corner of the culture has a <em>story.</em></h1>
            <p>Features, interviews and photo essays from creators, communities and businesses across Africa — published through our magazine and community.</p>
            <div className="hero-cta">
              <Link to="/magazines" className="dark-btn">Read the magazine</Link>
              <Link to="/writers" className="light-btn">Write for us</Link>
              <Link to="/communities" className="light-btn">Join the community</Link>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta"><img src="/landing-hero-3.jpeg" alt="African fashion" /></div>
            <div className="tile tb"><img src="/landing-hero-1.jpeg" alt="Creator" /></div>
            <div className="tile tc"><img src="/landing-hero-2.jpeg" alt="Art" /></div>
          </div>
        </div>
      </section>

      {/* FEATURED STORY */}
      {showFeatured && featured && (
        <section className="featured-wrap">
          <div className="wrap">
            <div className="featured" onClick={() => openStory(featured)}>
              <div className="featured-img">
                {featured.image ? (
                  <img src={featured.image} alt={featured.title} />
                ) : (
                  <div className={`featured-img-placeholder ${featured.art}`}></div>
                )}
                <span className="featured-badge">Featured story</span>
                <div className="featured-num">01</div>
              </div>
              <div className="featured-body">
                <span className="featured-cat">{featured.cat}</span>
                <h2 className="featured-title">{featured.title}</h2>
                <p className="featured-dek">{featured.dek}</p>
                <div className="featured-byline">
                  <div className="av" style={{ background: avatarColor(featured.author) }}>
                    {featured.authorAvatar ? <img src={featured.authorAvatar} alt={featured.author} /> : initials(featured.author)}
                  </div>
                  <div className="byline-info">
                    <strong>{featured.author}</strong>
                    <span>{[featured.city, fmtDate(featured.date), `${featured.readTime} read`].filter(Boolean).join(' · ')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TOOLBAR + GRID */}
      <section className="toolbar-section">
        <div className="wrap">
          <div className="toolbar-row-top">
            <div className="chip-row">
              {CATEGORIES.map(cat => {
                const count = cat === 'All' ? stories.length : stories.filter(s => s.cat === cat).length;
                return (
                  <button
                    key={cat}
                    className={`chip ${activeCategory === cat ? 'active' : ''}`}
                    onClick={() => handleCategoryChange(cat)}
                  >
                    {cat}<span className="count">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="toolbar-row-bottom">
            <div className="results-count">
              {gridStories.length === 0 ? (
                ''
              ) : searchTerm.trim() ? (
                <><strong>{gridStories.length}</strong> result{gridStories.length === 1 ? '' : 's'} for "{searchTerm}"</>
              ) : (
                <>Showing <strong>{Math.min(showAll ? gridStories.length : INITIAL_SHOW, gridStories.length)}</strong> of <strong>{gridStories.length}</strong> {activeCategory === 'All' ? 'stories' : 'in ' + activeCategory}</>
              )}
            </div>
            <div className="toolbar-controls">
              <div className="search-box">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="text"
                  placeholder="Search stories, authors..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => handleSort(e.target.value)}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="popular">Most read</option>
                <option value="quickest">Quickest reads</option>
              </select>
            </div>
          </div>

          {gridStories.length === 0 ? (
            <div className="empty">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
                <path d="M8 8h.01" />
              </svg>
              <h3>No stories match</h3>
              <p>{searchTerm ? `We couldn't find any stories matching "${searchTerm}". Try a different search or browse all categories.` : 'There are no stories in this category yet. Try another one.'}</p>
              <button className="btn btn-outline btn-sm" onClick={clearFilters}>Clear filters</button>
            </div>
          ) : (
            <>
              <div className="stories-grid">
                {toShow.map(story => (
                  <article key={story.id} className="story-card" onClick={() => openStory(story)}>
                    <div className="story-img">
                      {story.image ? (
                        <img src={story.image} alt={story.title} />
                      ) : (
                        <div className={`story-img-placeholder ${story.art}`}></div>
                      )}
                    </div>
                    <div className="story-body">
                      <span className="story-cat">{story.cat}</span>
                      <h3 className="story-title">{story.title}</h3>
                      <p className="story-dek">{story.dek}</p>
                      <div className="story-byline">
                        <div className="av" style={{ background: avatarColor(story.author) }}>
                          {story.authorAvatar ? <img src={story.authorAvatar} alt={story.author} /> : initials(story.author)}
                        </div>
                        <div className="byline-text">
                          <strong>{story.author}</strong>
                          <span>{fmtDate(story.date)}</span>
                        </div>
                        <span className="story-readtime">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 6v6l4 2" />
                          </svg>
                          {story.readTime}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="load-more-wrap">
                {!showAll && gridStories.length > INITIAL_SHOW ? (
                  <button className="btn btn-outline" onClick={() => setShowAll(true)}>
                    Load {gridStories.length - INITIAL_SHOW} more stories
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 5v14" />
                      <path d="m19 12-7 7-7-7" />
                    </svg>
                  </button>
                ) : showAll && gridStories.length > INITIAL_SHOW ? (
                  <button className="btn btn-ghost btn-sm" onClick={() => { setShowAll(false); document.querySelector('.toolbar-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
                    Show fewer
                  </button>
                ) : null}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default StoriesPage;
