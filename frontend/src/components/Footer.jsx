import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Mail, Phone, MapPin, Instagram, Twitter, Facebook, Linkedin,
  ArrowUp
} from 'lucide-react';
import '../styles/Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (id) => {
    if (location.pathname === '/') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 250);
    }
  };

  const scrollToTop = () => {
    const start = window.scrollY;
    if (start === 0) return;
    const duration = 600;
    const startTime = performance.now();
    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      window.scrollTo(0, start * (1 - ease));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    if (location.pathname === '/') {
      scrollToTop();
    } else {
      window.scrollTo(0, 0);
      navigate('/');
    }
  };

  const dead = (e) => e.preventDefault();

  return (
    <footer className="site-footer">
      <div className="sf-main">
        <div className="wrap">
          <div className="sf-grid">

            {/* Brand */}
            <div className="sf-brand">
              <Link className="sf-logo" to="/" onClick={handleLogoClick}>
                <img className="sf-logo-img sf-logo-dark-text" src="/weblogo1.png" alt="Trendorabay" />
                <img className="sf-logo-img sf-logo-light-text" src="/chrismaslogo.jpeg" alt="Trendorabay" />
              </Link>
              <p className="sf-tagline">The digital media and business platform where Africa's audiences, creators, businesses and opportunities meet.</p>

              <div className="sf-contact">
                <a href="mailto:trendorabay@trendorabay.com">
                  <Mail />
                  <span>trendorabay@trendorabay.com</span>
                </a>
                <a href="tel:0111773508">
                  <Phone />
                  <span>011 177 3508</span>
                </a>
                <a href="tel:0787809638">
                  <Phone />
                  <span>078 780 9638</span>
                </a>
                <div>
                  <MapPin />
                  <span>Ruiru, Kenya</span>
                </div>
              </div>

              <div className="sf-socials">
                <a href="https://www.instagram.com/trendorabayafric/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram /></a>
                <a href="https://x.com/Trendorabayke" target="_blank" rel="noopener noreferrer" aria-label="X"><Twitter /></a>
                <a href="https://www.facebook.com/profile.php?id=61584702823004" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Facebook /></a>
                <a href="https://www.linkedin.com/in/kingsley-george-006b1628b/?isSelfProfile=true" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin /></a>
                <a href="https://bsky.app/profile/trendorabay.bsky.social" target="_blank" rel="noopener noreferrer" aria-label="Bluesky" className="sf-bsky">🦋</a>
                <a href="https://trendorabay.com" target="_blank" rel="noopener noreferrer" aria-label="Trendorabay">
                  <img className="sf-social-logo sf-logo-dark-text" src="/weblogo1.png" alt="Trendorabay" />
                  <img className="sf-social-logo sf-logo-light-text" src="/weblogo.png" alt="Trendorabay" />
                </a>
              </div>
            </div>

            {/* Discover */}
            <div className="sf-col">
              <h5>Discover</h5>
              <ul>
                <li><Link to="/stories">Stories</Link></li>
                <li><Link to="/magazines">Magazines</Link></li>
                <li><a href="#nl-podcasts" onClick={(e) => { e.preventDefault(); scrollToSection('nl-podcasts'); }}>Podcasts <span className="new-tag">New</span></a></li>
                <li><Link to="/gallery">Gallery</Link></li>
                <li><Link to="/business">Marketplace <span className="new-tag">New</span></Link></li>
                <li><Link to="/merchandise">Merchandise</Link></li>
              </ul>
            </div>

            {/* For Creators */}
            <div className="sf-col">
              <h5>For Creators</h5>
              <ul>
                <li><Link to="/creators">Creators <span className="new-tag">New</span></Link></li>
                <li><Link to="/business">Businesses <span className="new-tag">New</span></Link></li>
                <li><Link to="/opportunities">Opportunities</Link></li>
                <li><Link to="/writers">Write for Us</Link></li>
                <li><Link to="/advertise">Advertise <span className="new-tag">New</span></Link></li>
                <li><Link to="/subscribe">Subscribe</Link></li>
              </ul>
            </div>

            {/* Company */}
            <div className="sf-col">
              <h5>Company</h5>
              <ul>
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/partner">Partners</Link></li>
                <li><Link to="/opportunities">Careers</Link></li>
                <li><Link to="/contact">Help Center</Link></li>
              </ul>
            </div>

            {/* Resources */}
            <div className="sf-col">
              <h5>Resources</h5>
              <ul>
                <li><Link to="/writers">Writer Guidelines</Link></li>
                <li><Link to="/communities">Community Guidelines</Link></li>
              </ul>
            </div>

          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="sf-bottom">
        <div className="wrap">
          <div className="sf-bottom-inner">
            <div className="sf-bottom-left">
              <span className="sf-copyright">&copy; {currentYear} Trendorabay. All rights reserved.</span>
              <nav className="sf-legal">
                <Link to="/terms">Terms of Service</Link>
                <Link to="/privacy">Privacy Policy</Link>
                <a href="#" onClick={dead}>Cookie Policy</a>
              </nav>
            </div>
            <div className="sf-bottom-right">
              <button className="sf-back-top" onClick={scrollToTop} aria-label="Back to top">
                <ArrowUp />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
