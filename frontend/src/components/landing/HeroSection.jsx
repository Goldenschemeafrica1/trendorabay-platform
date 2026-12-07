import { Link } from 'react-router-dom';

const HeroSection = ({ heroStory, latestStories }) => {
  return (
    <section className="hero">
      <div className="hero-grid">
        <div>
          <div className="eyebrow">Africa's first digital magazine with street vibe </div>
          <h1>The home of <em>Africa's creators.</em></h1>
          <p>Trendorabay is where Africa's stories are told, its products are discovered, and its opportunities are shared. A magazine, a marketplace, and a community — all in one place.-from mtaa to Global</p>
          <div className="hero-cta">
            <Link to="/store" className="dark-btn">Explore the store</Link>
            <Link to="/magazines" className="light-btn">Read the magazine</Link>
            <Link to="/writers" className="light-btn">Write for us</Link>
          </div>
        </div>
        <div className="hero-art">
          <div className="tile ta"><img src="/landing-hero-3.jpeg" alt="African fashion" /></div>
          <div className="tile tb"><img src="/landing-hero-1.jpeg" alt="Creator" /></div>
          <div className="tile tc"><img src="/landing-hero-2.jpeg" alt="Art" /></div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
