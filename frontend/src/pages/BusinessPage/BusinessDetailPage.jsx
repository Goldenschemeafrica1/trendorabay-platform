import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  CheckCircle, Mail, Phone, MapPin, Globe, Instagram, Linkedin, 
  Star, ShoppingCart, ExternalLink, Plus, X, ChevronRight,
  MessageCircle, Heart, Share2
} from 'lucide-react';
import axios from 'axios';
import BusinessDetailPageSkeleton from './BusinessDetailPageSkeleton';
import useSEO, { absoluteUrl, toPlainText } from '../../hooks/useSEO';
import './BusinessDetailPage.css';

const BusinessDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('overview');
  const [following, setFollowing] = useState(false);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const seoImage = absoluteUrl(business?.coverUrl || business?.logoUrl);

  useSEO({
    title: business?.name ? `${business.name} | Trendorabay` : 'Business | Trendorabay',
    description: business ? toPlainText(business.tagline || business.about) : undefined,
    path: `/business/${business?.slug || id}`,
    image: seoImage,
    jsonLd: business ? {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: business.name,
      description: toPlainText(business.about, 160),
      image: seoImage || undefined,
      url: `https://www.trendorabay.com/business/${business.slug || id}`,
      ...(business.contact?.email || business.contact?.phone ? {
        contactPoint: {
          '@type': 'ContactPoint',
          email: business.contact?.email || undefined,
          telephone: business.contact?.phone || undefined,
        },
      } : {}),
    } : null,
  });

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        setLoading(true);

        // Directory cards link here with the owner's user id; storefronts link
        // with the store slug. Resolve either into store + capability data.
        const isNumeric = /^\d+$/.test(id);
        let storeData = null;
        let entry = null;

        if (isNumeric) {
          const entryRes = await axios.get(`/api/users/directory/business/${id}`);
          entry = entryRes.data?.data || null;
          if (entry?.store_slug) {
            const storeRes = await axios.get(`/api/stores/${entry.store_slug}`);
            storeData = storeRes.data?.data || null;
          }
        } else {
          const storeRes = await axios.get(`/api/stores/${id}`);
          storeData = storeRes.data?.data || null;
        }

        const cap = entry?.capability || {};
        const found = storeData || entry;
        if (found) {
          // Merge store row (if any) with the public capability profile —
          // capability fields are the fallback so store-less businesses still render.
          const capLocation = [cap.city, cap.country].filter(Boolean).join(', ');
          const merged = {
            ...(storeData || {}),
            name: cap.name || storeData?.name || entry?.name,
            category: cap.category || storeData?.category,
            description: cap.description || storeData?.description,
            location: capLocation || storeData?.location || entry?.location,
            email: cap.email || storeData?.email,
            phone: cap.phone || storeData?.phone,
            whatsapp: cap.whatsapp || storeData?.whatsapp,
            website: cap.website || storeData?.website,
            logo_url: cap.logo || storeData?.logo_url,
            cover_url: cap.cover || storeData?.cover_url,
            owner_verified: storeData?.owner_verified ?? entry?.verified,
            owner_first_name: storeData?.owner_first_name || entry?.first_name,
            owner_last_name: storeData?.owner_last_name || entry?.last_name,
            owner_username: storeData?.owner_username || entry?.username,
            owner_image: storeData?.owner_image || entry?.profile_image,
            listings: storeData?.listings || []
          };

          // Transform store data to business detail format
          storeData = merged;
          const transformedBusiness = {
            id: storeData.id || entry?.user_id,
            initials: (storeData.name || 'S').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase(),
            name: storeData.name,
            industry: storeData.category || 'Business',
            tagline: cap.shortDescription || storeData.description || 'A trusted business offering quality products and services.',
            verified: storeData.owner_verified ?? entry?.verified ?? cap.verified ?? false,
            size: '1-10 employees',
            status: storeData.status === 'active' ? 'Open for business' : 'Not available',
            role: `${storeData.seller_type || 'Business'} · ${storeData.location || 'Kenya'}`,
            stats: {
              projects: storeData.listings?.length || 0,
              rating: 4.5,
              products: storeData.listings?.filter(l => l.listing_type !== 'service').length || 0,
              responseTime: '~24 hrs'
            },
            about: storeData.description || 'This business offers quality products and services.',
            about2: `Founded by ${storeData.owner_first_name || ''} ${storeData.owner_last_name || ''}, this business is committed to excellence.`,
            about3: 'Contact us for more information about our products and services.',
            industries: [storeData.category || 'General'],
            clients: [],
            facts: {
              founded: cap.founded || (storeData.created_at ? new Date(storeData.created_at).getFullYear() : 'N/A'),
              teamSize: '1-10 employees',
              headquarters: storeData.location || storeData.owner_city || 'Kenya',
              languages: 'English',
              avgProject: '1-2 weeks',
              responseTime: '~24 hours'
            },
            services: storeData.listings?.filter(l => l.listing_type === 'service').map(l => ({
              name: l.title,
              duration: '1-2 weeks',
              price: l.price ? `KES ${Number(l.price).toLocaleString()}` : 'Contact for pricing'
            })) || [],
            contact: {
              email: storeData.email || storeData.owner_email || '',
              phone: storeData.phone || '',
              whatsapp: storeData.whatsapp || storeData.phone || '',
              address: cap.address || capLocation || storeData.location || storeData.owner_city || 'Kenya',
              website: storeData.website || '',
              instagram: cap.instagram || storeData.social_media || '',
              linkedin: cap.linkedin || ''
            },
            socials: {
              instagram: cap.instagram || storeData.social_media || '',
              facebook: cap.facebook || '',
              twitter: cap.twitter || '',
              tiktok: cap.tiktok || '',
              linkedin: cap.linkedin || ''
            },
            operations: {
              serviceAreas: cap.serviceAreas || '',
              deliveryAvailable: cap.deliveryAvailable || '',
              locationType: cap.locationType || '',
              serviceAvailability: cap.serviceAvailability || '',
              hours: cap.hours || {}
            },
            offerings: cap.offeringType || '',
            listings: storeData.listings || [],
            logoUrl: storeData.logo_url,
            coverUrl: storeData.cover_url,
            owner: {
              username: storeData.owner_username,
              firstName: storeData.owner_first_name,
              lastName: storeData.owner_last_name,
              image: storeData.owner_image
            }
          };
          
          setBusiness(transformedBusiness);
        } else {
          setError('Business not found');
        }
      } catch (err) {
        console.error('Error fetching business:', err);
        setError(err.response?.status === 404 ? 'Business not found' : 'Failed to load business details');
      } finally {
        setLoading(false);
      }
    };

    fetchBusiness();
  }, [id]);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(`sec-${sectionId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(sectionId);
    }
  };

  const toggleFollow = () => {
    setFollowing(!following);
  };

  if (loading) {
    return <BusinessDetailPageSkeleton />;
  }

  if (error || !business) {
    return <div className="error">{error || 'Business not found'}</div>;
  }

  const socialLinks = [
    ['Instagram', business.socials.instagram, `https://instagram.com/${(business.socials.instagram || '').replace('@', '')}`],
    ['Facebook', business.socials.facebook, `https://facebook.com/${(business.socials.facebook || '').replace('@', '')}`],
    ['X (Twitter)', business.socials.twitter, `https://x.com/${(business.socials.twitter || '').replace('@', '')}`],
    ['TikTok', business.socials.tiktok, `https://tiktok.com/@${(business.socials.tiktok || '').replace('@', '')}`],
    ['LinkedIn', business.socials.linkedin, `https://linkedin.com/company/${business.socials.linkedin}`]
  ].filter(([, v]) => v);

  const opLabels = {
    deliveryAvailable: { yes: 'Delivery available', no: 'No delivery' },
    locationType: { physical: 'Physical location', online: 'Online only', both: 'Physical & online' },
    serviceAvailability: { local: 'Local', national: 'National', international: 'International' }
  };
  const ops = business.operations;
  const opFacts = [
    ['Service areas', ops.serviceAreas],
    ['Delivery', opLabels.deliveryAvailable[ops.deliveryAvailable]],
    ['Location type', opLabels.locationType[ops.locationType]],
    ['Availability', opLabels.serviceAvailability[ops.serviceAvailability]]
  ].filter(([, v]) => v);
  const opHours = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    .map((d) => [d, ops.hours?.[d]]).filter(([, v]) => v);
  const offeringChips = business.offerings === 'both'
    ? ['Products', 'Services']
    : business.offerings ? [business.offerings.charAt(0).toUpperCase() + business.offerings.slice(1)] : [];

  return (
    <div className="business-detail-page">
      {/* STORE HERO */}
      <section className="store-hero">
        <div className="hero-grid">
          <div className="hero-left">
            <div className="hero-left-main">
              {business.logoUrl ? (
                <div className="hero-logo">
                  <img src={business.logoUrl} alt={business.name} />
                </div>
              ) : (
                <div className="hero-logo bl-1">{business.initials}</div>
              )}
              <div className="hero-info">
                <div className="eyebrow">{business.industry || 'Business'}</div>
                <h1>{business.name}</h1>
                <p>{business.tagline}</p>
              </div>
            </div>
            <div className="hero-cta">
              {business.contact.whatsapp && (
                <a 
                  className="dark-btn" 
                  href={`https://wa.me/${business.contact.whatsapp.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={12} /> Contact on WhatsApp
                </a>
              )}
              <button className={`light-btn ${following ? 'following' : ''}`} onClick={toggleFollow}>
                <Heart size={12} /> {following ? 'Following' : 'Follow'}
              </button>
              <button className="light-btn" onClick={() => scrollToSection('contact')}>
                <Share2 size={12} /> Share
              </button>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta">
              {business.coverUrl ? (
                <img src={business.coverUrl} alt={business.name} />
              ) : (
                <div className="art art-1"></div>
              )}
            </div>
            <div className="tile tb">
              {business.listings && business.listings[0] && business.listings[0].image_url ? (
                <img src={business.listings[0].image_url} alt="Featured product" />
              ) : (
                <div className="art art-2"></div>
              )}
            </div>
            <div className="tile tc">
              {business.listings && business.listings[1] && business.listings[1].image_url ? (
                <img src={business.listings[1].image_url} alt="Product" />
              ) : (
                <div className="art art-3"></div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Nav */}
      <div className="nav-wrap">
        <div className="nav-inner">
          <button 
            className={`nav-btn ${activeSection === 'overview' ? 'active' : ''}`}
            onClick={() => scrollToSection('overview')}
          >
            Overview
          </button>
          <button 
            className={`nav-btn ${activeSection === 'services' ? 'active' : ''}`}
            onClick={() => scrollToSection('services')}
          >
            Services <span className="nav-count">5</span>
          </button>
          <button 
            className={`nav-btn ${activeSection === 'store' ? 'active' : ''}`}
            onClick={() => scrollToSection('store')}
          >
            Store <span className="nav-count">6</span>
          </button>
          <button 
            className={`nav-btn ${activeSection === 'work' ? 'active' : ''}`}
            onClick={() => scrollToSection('work')}
          >
            Work <span className="nav-count">3</span>
          </button>
          <button 
            className={`nav-btn ${activeSection === 'team' ? 'active' : ''}`}
            onClick={() => scrollToSection('team')}
          >
            Team <span className="nav-count">6</span>
          </button>
          <button 
            className={`nav-btn ${activeSection === 'reviews' ? 'active' : ''}`}
            onClick={() => scrollToSection('reviews')}
          >
            Reviews <span className="nav-count">47</span>
          </button>
          <button 
            className={`nav-btn ${activeSection === 'contact' ? 'active' : ''}`}
            onClick={() => scrollToSection('contact')}
          >
            Contact
          </button>
        </div>
      </div>

      {/* Overview */}
      <section className="biz-section" id="sec-overview">
        <div className="wrap">
          <div className="ov-grid">
            <div className="ov-main">
              <div className="ov-block">
                <h3>About</h3>
                <p>{business.about}</p>
                <p>{business.about2}</p>
                <p>{business.about3}</p>
              </div>

              <div className="ov-block">
                <h3>Industries Served</h3>
                <div className="clients">
                  {business.industries.map((industry, i) => (
                    <span key={i} className="client-chip">
                      <span className="dot"></span>{industry}
                    </span>
                  ))}
                </div>
              </div>

              <div className="ov-block">
                <h3>Selected Clients</h3>
                <div className="clients">
                  {business.clients.map((client, i) => (
                    <span key={i} className="client-chip">
                      <span className="dot"></span>{client}
                    </span>
                  ))}
                </div>
              </div>

              <div className="ov-block">
                <h3>Fast Facts</h3>
                <div className="facts-grid">
                  <div className="fact"><span>Founded</span><strong>{business.facts.founded}</strong></div>
                  <div className="fact"><span>Team size</span><strong>{business.facts.teamSize}</strong></div>
                  <div className="fact"><span>Headquarters</span><strong>{business.facts.headquarters}</strong></div>
                  <div className="fact"><span>Languages</span><strong>{business.facts.languages}</strong></div>
                  <div className="fact"><span>Avg. project</span><strong>{business.facts.avgProject}</strong></div>
                  <div className="fact"><span>Response time</span><strong>{business.facts.responseTime}</strong></div>
                </div>
              </div>

              {opFacts.length > 0 && (
                <div className="ov-block">
                  <h3>Business Operations</h3>
                  <div className="facts-grid">
                    {opFacts.map(([label, value]) => (
                      <div className="fact" key={label}><span>{label}</span><strong>{value}</strong></div>
                    ))}
                  </div>
                  {opHours.length > 0 && (
                    <div className="facts-grid" style={{ marginTop: '10px' }}>
                      {opHours.map(([day, hrs]) => (
                        <div className="fact" key={day}><span>{day}</span><strong>{hrs}</strong></div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {offeringChips.length > 0 && (
                <div className="ov-block">
                  <h3>Business Offerings</h3>
                  <div className="clients">
                    {offeringChips.map((o) => (
                      <span key={o} className="client-chip"><span className="dot"></span>{o}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="ov-side">
              <div className="side-card">
                <h4>Services at a Glance</h4>
                {business.services.map((service, i) => (
                  <div key={i} className="quick-svc">
                    <div>
                      <strong>{service.name}</strong>
                      <span>{service.duration}</span>
                    </div>
                    <b>{service.price}</b>
                  </div>
                ))}
                <button 
                  className="btn btn-outline btn-sm" 
                  style={{ width: '100%', marginTop: '12px' }}
                  onClick={() => scrollToSection('services')}
                >
                  See all services <ChevronRight size={12} />
                </button>
              </div>

              <div className="side-card">
                <h4>Contact</h4>
                <div className="contact-mini">
                  <a href={`mailto:${business.contact.email}`}>
                    <Mail size={14} />
                    {business.contact.email}
                  </a>
                  <a href={`tel:${business.contact.phone}`}>
                    <Phone size={14} />
                    {business.contact.phone}
                  </a>
                  <a href="#">
                    <MapPin size={14} />
                    {business.contact.address}
                  </a>
                </div>
              </div>

              {(business.contact.website || socialLinks.length > 0) && (
                <div className="side-card">
                  <h4>Also Found On</h4>
                  <div className="contact-mini">
                    {business.contact.website && (
                      <a href={`https://${business.contact.website}`} target="_blank" rel="noopener noreferrer">
                        <Globe size={14} />
                        {business.contact.website}
                      </a>
                    )}
                    {socialLinks.map(([label, value, href]) => (
                      <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                        {label === 'Instagram' ? <Instagram size={14} /> : label === 'LinkedIn' ? <Linkedin size={14} /> : <Globe size={14} />}
                        {value}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="biz-section alt" id="sec-services">
        <div className="wrap">
          <div className="sec-head">
            <h2>Services</h2>
            <p>What this business offers</p>
          </div>
          {business.services && business.services.length > 0 ? (
            <div className="svc-grid">
              {business.services.map((service, i) => (
                <div key={i} className="svc-card">
                  <span className="svc-cat">{business.industry}</span>
                  <h4>{service.name}</h4>
                  <p>Professional service with quality delivery.</p>
                  <div className="svc-delivs">
                    <span className="tag">Quality</span>
                    <span className="tag">Reliable</span>
                  </div>
                  <div className="svc-foot">
                    <div className="svc-price">
                      <small>Starting at</small>
                      <strong>{service.price}</strong>
                    </div>
                    <button className="btn btn-outline btn-sm">View</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--muted)' }}>No services listed yet.</p>
          )}
        </div>
      </section>

      {/* Store */}
      <section className="biz-section" id="sec-store">
        <div className="wrap">
          <div className="store-banner">
            <div>
              <div className="store-icon">
                <ShoppingCart size={18} />
              </div>
              <div>
                <h3>{business.name} Store</h3>
                <p>{business.stats.products} products available</p>
              </div>
            </div>
            <button className="btn btn-sm">Visit Full Store</button>
          </div>
          {business.listings && business.listings.filter(l => l.listing_type !== 'service').length > 0 ? (
            <div className="product-grid">
              {business.listings.filter(l => l.listing_type !== 'service').map((product, i) => (
                <div key={product.id || i} className="product-card">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.title} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }} />
                  ) : (
                    <div className="art art-1" style={{ aspectRatio: '4/3' }}></div>
                  )}
                  <div className="product-body">
                    <span className="product-cat">{product.category || 'General'}</span>
                    <span className="product-name">{product.title}</span>
                    <div className="product-foot">
                      <span className="product-price">
                        <small>KES</small>{Number(product.price || 0).toLocaleString()}
                      </span>
                      <button className="product-add">
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--muted)' }}>No products listed yet.</p>
          )}
        </div>
      </section>

      {/* Work */}
      <section className="biz-section alt" id="sec-work">
        <div className="wrap">
          <div className="sec-head">
            <h2>Work</h2>
            <p>Recent projects and portfolio</p>
          </div>
          {business.listings && business.listings.length > 0 ? (
            <div className="work-grid">
              {business.listings.slice(0, 4).map((item, i) => (
                <div key={item.id || i} className="work-card">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.title} style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} />
                  ) : (
                    <div className="art art-1" style={{ aspectRatio: '16/9' }}></div>
                  )}
                  <div className="work-body">
                    <span className="work-cat">{item.category || 'General'} <span className="year">{item.created_at ? new Date(item.created_at).getFullYear() : '2024'}</span></span>
                    <h4>{item.title}</h4>
                    <p>{item.description || 'Quality product/service from this business.'}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--muted)' }}>No work samples available yet.</p>
          )}
        </div>
      </section>

      {/* Team */}
      <section className="biz-section" id="sec-team">
        <div className="wrap">
          <div className="sec-head">
            <h2>Team</h2>
            <p>Meet the people behind this business</p>
          </div>
          <div className="team-grid">
            {business.owner ? (
              <div className="team-card">
                {business.owner.image ? (
                  <img src={business.owner.image} alt={business.owner.firstName} style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }} />
                ) : (
                  <div className="av av-1">{(business.owner.firstName || business.owner.username || 'U').substring(0, 2).toUpperCase()}</div>
                )}
                <span className="team-name">{business.owner.firstName} {business.owner.lastName}</span>
                <span className="team-role">Owner</span>
                <p className="team-bio">Business owner and operator.</p>
              </div>
            ) : (
              <p style={{ color: 'var(--muted)' }}>No team information available.</p>
            )}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="biz-section alt" id="sec-reviews">
        <div className="wrap">
          <div className="sec-head">
            <h2>Reviews</h2>
            <p>What clients are saying</p>
          </div>
          <div className="reviews-list">
            {[1, 2, 3].map((i) => (
              <div key={i} className="review-card">
                <div className="review-head">
                  <div className="av av-2">JD</div>
                  <div className="review-author">
                    <div className="review-name">
                      John Doe
                      <CheckCircle className="tick" size={12} />
                    </div>
                    <div className="review-role">Verified Client</div>
                  </div>
                </div>
                <p className="review-text">
                  Excellent work on our rebrand. Amina and her team delivered beyond expectations. Highly recommend for any branding project.
                </p>
                <div className="review-tags">
                  <span className="review-tag">Brand Identity</span>
                  <span className="review-tag">Professional</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="biz-section" id="sec-contact">
        <div className="wrap">
          <div className="sec-head">
            <h2>Contact</h2>
            <p>Get in touch with this business</p>
          </div>
          <div className="contact-grid">
            <div className="contact-form-card">
              <h3>Send a message</h3>
              <p>Fill out the form below and the business will get back to you.</p>
              <div className="form-row">
                <div className="field">
                  <label>Name</label>
                  <input type="text" placeholder="Your name" />
                </div>
                <div className="field">
                  <label>Email</label>
                  <input type="email" placeholder="your@email.com" />
                </div>
              </div>
              <div className="form-row full">
                <div className="field">
                  <label>Subject</label>
                  <input type="text" placeholder="What's this about?" />
                </div>
              </div>
              <div className="form-row full">
                <div className="field">
                  <label>Message</label>
                  <textarea rows={5} placeholder="Tell them about your project..."></textarea>
                </div>
              </div>
              <button className="btn btn-solid btn-lg">Send Message</button>
            </div>
            <div className="contact-side">
              <div className="contact-info-card">
                <h4>Contact Information</h4>
                {business.contact.email && (
                  <div className="contact-item">
                    <div className="contact-icon">
                      <Mail size={13} />
                    </div>
                    <div className="contact-item-body">
                      <strong>Email</strong>
                      <span>{business.contact.email}</span>
                    </div>
                  </div>
                )}
                {business.contact.phone && (
                  <div className="contact-item">
                    <div className="contact-icon">
                      <Phone size={13} />
                    </div>
                    <div className="contact-item-body">
                      <strong>Phone</strong>
                      <span>{business.contact.phone}</span>
                    </div>
                  </div>
                )}
                {business.contact.address && (
                  <div className="contact-item">
                    <div className="contact-icon">
                      <MapPin size={13} />
                    </div>
                    <div className="contact-item-body">
                      <strong>Address</strong>
                      <span>{business.contact.address}</span>
                    </div>
                  </div>
                )}
              </div>
              {(business.contact.website || socialLinks.length > 0) && (
                <div className="contact-info-card">
                  <h4>Social Media</h4>
                  {business.contact.website && (
                    <div className="social-list">
                      <a href={`https://${business.contact.website}`} target="_blank" rel="noopener noreferrer">
                        <span>Website</span>
                        <span><ExternalLink size={10} /></span>
                      </a>
                    </div>
                  )}
                  {socialLinks.map(([label, , href]) => (
                    <div className="social-list" key={label}>
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        <span>{label}</span>
                        <span><ExternalLink size={10} /></span>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Similar */}
      <section className="biz-section alt" id="sec-similar">
        <div className="wrap">
          <div className="sec-head">
            <h2>Similar Businesses</h2>
            <p>You might also like</p>
          </div>
          <div className="similar-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="similar-card">
                <div className="similar-head">
                  <div className="blogo bl-2">AB</div>
                  <div>
                    <span className="similar-name">
                      Another Business
                      <CheckCircle className="tick" size={12} />
                    </span>
                    <span className="similar-cat">Design Studio</span>
                  </div>
                </div>
                <span className="similar-loc">Nairobi, Kenya</span>
                <p className="similar-desc">Creative design studio specializing in brand identity and digital experiences.</p>
                <div className="similar-foot">
                  <span className="similar-rating">
                    <Star size={12} /> 4.8
                  </span>
                  <span>32 projects</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="biz-section" id="sec-cta">
        <div className="wrap">
          <div className="cta">
            <div>
              <h2>Ready to start your project?</h2>
              <p>Contact {business.name} today to discuss your branding needs and get a custom quote.</p>
              <div className="cta-actions">
                <button className="btn btn-solid">Contact Business</button>
                <button className="btn btn-outline">View Portfolio</button>
              </div>
            </div>
            <ul className="cta-list">
              <li><span className="check">✓</span> Verified business</li>
              <li><span className="check">✓</span> 4.9 star rating</li>
              <li><span className="check">✓</span> Fast response time</li>
              <li><span className="check">✓</span> 47 positive reviews</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Footer Bar */}
      <div className="foot-bar">
        <Link to="/business">← Back to Businesses</Link>
        <span>© 2024 Trendorabay</span>
      </div>
    </div>
  );
};

export default BusinessDetailPage;
