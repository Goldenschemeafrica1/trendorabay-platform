import React from 'react';

const CommunityList = ({ 
  communities, 
  loading, 
  categories, 
  selectedCategory, 
  setSelectedCategory, 
  searchQuery, 
  setSearchQuery, 
  openCommunity, 
  joinedCommunities 
}) => {
  const getFilteredCommunities = () => {
    let list = [...communities];
    if (selectedCategory !== 'All') {
      list = list.filter(c => c.category === selectedCategory);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c =>
        (c.name + ' ' + c.category + ' ' + c.desc).toLowerCase().includes(q)
      );
    }
    return list;
  };

  if (loading) {
    return (
      <div className="page-hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow skeleton-text"></div>
            <h1 className="skeleton-text"></h1>
            <p className="skeleton-text"></p>
          </div>
          <div className="hero-art">
            <div className="tile ta skeleton-image"></div>
            <div className="tile tb skeleton-image"></div>
            <div className="tile tc skeleton-image"></div>
          </div>
        </div>
      </div>
    );
  }

  const filteredCommunities = getFilteredCommunities();

  return (
    <div className="page-hero">
      <div className="container hero-grid">
        <div>
          <div className="eyebrow">Communities</div>
          <h1>Find your people.</h1>
          <p>Join communities around your interests, connect with creators, and discover opportunities.</p>
          
          <div className="category-bar">
            <input
              type="text"
              placeholder="Search communities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-bar"
            />
            <div className="category-chips">
              {categories.map(category => (
                <button
                  key={category}
                  className={`category-chip ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="hero-art">
          <div className="tile ta"><img src="/landing-hero-3.jpeg" alt="Music" /></div>
          <div className="tile tb"><img src="/landing-hero-1.jpeg" alt="Technology" /></div>
          <div className="tile tc"><img src="/landing-hero-2.jpeg" alt="Fashion" /></div>
        </div>
      </div>

      <div className="container">
        <div className="community-grid">
          {filteredCommunities.map(community => (
            <div
              key={community.id}
              className="community-card"
              onClick={() => openCommunity(community.dbId)}
            >
              <div className="card-image">
                <img src={community.cover} alt={community.name} />
                {joinedCommunities.has(community.dbId) && (
                  <span className="badge">✓ Joined</span>
                )}
              </div>
              <div className="card-body">
                <h3 className="card-title">{community.name}</h3>
                <div className="card-meta">
                  <span className="badge category-badge">{community.category}</span>
                  <span className="card-desc">{community.shortDesc}</span>
                  <span className="card-desc">{community.members} members</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CommunityList;
