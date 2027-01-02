import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import './CategoryDetailPage.css';

const CategoryDetailPage = () => {
  const { category } = useParams();
  const navigate = useNavigate();

  const categories = {
    'businesses-startups': {
      name: 'Businesses & Startups',
      desc: 'Innovative ventures & enterprises',
      businesses: [
        { id: 1, name: 'GreenHarvest Farms', category: 'Agriculture', location: 'Nairobi, Kenya', verified: true, cover: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=400&auto=format&fit=crop' },
        { id: 2, name: 'Urban Threads', category: 'Fashion', location: 'Lagos, Nigeria', verified: true, cover: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&auto=format&fit=crop' },
        { id: 3, name: 'Blett', category: 'Technology', location: 'Kampala, Uganda', verified: false, cover: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=400&auto=format&fit=crop' },
        { id: 4, name: 'Creative Space Studio', category: 'Creative Agency', location: 'Cape Town, South Africa', verified: false, cover: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&auto=format&fit=crop' },
        { id: 5, name: 'SwiftMove Logistics', category: 'Transport', location: 'Kigali, Rwanda', verified: true, cover: 'https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=400&auto=format&fit=crop' }
      ]
    },
    'creators-artists': {
      name: 'Creators & Artists',
      desc: 'Visual artists & creative minds',
      creators: [
        { id: 1, name: 'Amara Okafor', profession: 'Illustrator & Artist', location: 'Lagos, Nigeria', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1887&auto=format&fit=crop' },
        { id: 2, name: 'Kwame Asante', profession: 'Photographer', location: 'Accra, Ghana', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1887&auto=format&fit=crop' },
        { id: 3, name: 'Zanele Dlamini', profession: 'Graphic Designer', location: 'Johannesburg, South Africa', avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=1974&auto=format&fit=crop' },
        { id: 4, name: 'Tunde Adeyemi', profession: 'Videographer', location: 'Nairobi, Kenya', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1887&auto=format&fit=crop' }
      ]
    },
    'graphic-designers': {
      name: 'Graphic Designers',
      desc: 'Branding & visual identity',
      creators: [
        { id: 1, name: 'Zanele Dlamini', profession: 'Graphic Designer', location: 'Johannesburg, South Africa', avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=1974&auto=format&fit=crop' },
        { id: 2, name: 'Amara Okafor', profession: 'Illustrator & Artist', location: 'Lagos, Nigeria', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1887&auto=format&fit=crop' }
      ]
    },
    'photographers': {
      name: 'Photographers & Videographers',
      desc: 'Visual storytellers',
      creators: [
        { id: 1, name: 'Kwame Asante', profession: 'Photographer', location: 'Accra, Ghana', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1887&auto=format&fit=crop' },
        { id: 2, name: 'Tunde Adeyemi', profession: 'Videographer', location: 'Nairobi, Kenya', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1887&auto=format&fit=crop' }
      ]
    },
    'technology': {
      name: 'Technology & Developers',
      desc: 'Engineers & tech experts',
      businesses: [
        { id: 3, name: 'Blett', category: 'Technology', location: 'Kampala, Uganda', verified: false, cover: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=400&auto=format&fit=crop' }
      ]
    },
    'professional-services': {
      name: 'Professional Services',
      desc: 'Consultants & specialists',
      services: [
        { id: 1, name: 'Branding & Graphic Design', category: 'Creative', desc: 'Logo, identity, and brand guidelines.', location: 'Remote / Lagos', provider: 'Zanele Dlamini' },
        { id: 2, name: 'Website Development', category: 'Technology', desc: 'Full-stack web apps and e-commerce.', location: 'Remote', provider: 'Kwame Asante' },
        { id: 5, name: 'Business Consultancy', category: 'Professional', desc: 'Strategy and operations for startups.', location: 'Nairobi', provider: 'GreenHarvest Farms' },
        { id: 7, name: 'Accounting', category: 'Professional', desc: 'Bookkeeping and tax advisory.', location: 'Remote', provider: 'Blett' }
      ]
    },
    'agriculture': {
      name: 'Agriculture & Agribusiness',
      desc: 'Farming & food innovation',
      businesses: [
        { id: 1, name: 'GreenHarvest Farms', category: 'Agriculture', location: 'Nairobi, Kenya', verified: true, cover: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=400&auto=format&fit=crop' }
      ]
    },
    'fashion': {
      name: 'Fashion & Design',
      desc: 'Style & apparel creators',
      businesses: [
        { id: 2, name: 'Urban Threads', category: 'Fashion', location: 'Lagos, Nigeria', verified: true, cover: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&auto=format&fit=crop' }
      ]
    },
    'consultants': {
      name: 'Consultants & Advisors',
      desc: 'Business & strategy experts',
      services: [
        { id: 5, name: 'Business Consultancy', category: 'Professional', desc: 'Strategy and operations for startups.', location: 'Nairobi', provider: 'GreenHarvest Farms' }
      ]
    },
    'transport': {
      name: 'Transport & Logistics',
      desc: 'Delivery & freight solutions',
      businesses: [
        { id: 5, name: 'SwiftMove Logistics', category: 'Transport', location: 'Kigali, Rwanda', verified: true, cover: 'https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=400&auto=format&fit=crop' }
      ],
      services: [
        { id: 8, name: 'Transport Services', category: 'Logistics', desc: 'Last-mile delivery and freight.', location: 'Kigali', provider: 'SwiftMove Logistics' }
      ]
    },
    'music': {
      name: 'Music & Entertainment',
      desc: 'Musicians & performers',
      creators: []
    },
    'other': {
      name: 'Other Professionals',
      desc: 'Diverse expertise',
      services: [
        { id: 7, name: 'Accounting', category: 'Professional', desc: 'Bookkeeping and tax advisory.', location: 'Remote', provider: 'Blett' }
      ]
    }
  };

  const categoryData = categories[category] || categories['businesses-startups'];

  const handleBusinessClick = (id) => {
    navigate(`/business/${id}`);
  };

  const handleCreatorClick = (id) => {
    navigate(`/creator/${id}`);
  };

  const handleServiceClick = (id) => {
    navigate(`/service/${id}`);
  };

  return (
    <div className="category-detail-page">
      <div className="container">
        <button onClick={() => navigate('/business')} className="back-link">
          <i className="fas fa-arrow-left"></i> Back to Business
        </button>

        <div className="category-header">
          <h1>{categoryData.name}</h1>
          <p>{categoryData.desc}</p>
        </div>

        {categoryData.businesses && categoryData.businesses.length > 0 && (
          <div className="section">
            <h2>Businesses</h2>
            <div className="card-grid">
              {categoryData.businesses.map((business) => (
                <div key={business.id} className="business-card" onClick={() => handleBusinessClick(business.id)}>
                  <div className="business-cover" style={{backgroundImage: `url('${business.cover}')`}}></div>
                  <h3>{business.name}</h3>
                  <div className="business-cat">{business.category}</div>
                  <div className="location"><MapPin size={12} style={{ verticalAlign: 'text-bottom' }} /> {business.location}</div>
                  {business.verified && <span className="verified-badge">✓ Verified</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {categoryData.creators && categoryData.creators.length > 0 && (
          <div className="section">
            <h2>Creators</h2>
            <div className="card-grid">
              {categoryData.creators.map((creator) => (
                <div key={creator.id} className="creator-card" onClick={() => handleCreatorClick(creator.id)}>
                  <div className="creator-avatar" style={{backgroundImage: `url('${creator.avatar}')`}}></div>
                  <h3>{creator.name}</h3>
                  <div className="creator-profession">{creator.profession}</div>
                  <div className="location"><MapPin size={12} style={{ verticalAlign: 'text-bottom' }} /> {creator.location}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {categoryData.services && categoryData.services.length > 0 && (
          <div className="section">
            <h2>Services</h2>
            <div className="card-grid">
              {categoryData.services.map((service) => (
                <div key={service.id} className="service-card" onClick={() => handleServiceClick(service.id)}>
                  <h3>{service.name}</h3>
                  <div className="service-cat">{service.category}</div>
                  <p>{service.desc}</p>
                  <div className="location"><MapPin size={12} style={{ verticalAlign: 'text-bottom' }} /> {service.location}</div>
                  <div className="service-footer">
                    <button className="btn-card" style={{flex:1}}>View Profile</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(!categoryData.businesses || categoryData.businesses.length === 0) &&
         (!categoryData.creators || categoryData.creators.length === 0) &&
         (!categoryData.services || categoryData.services.length === 0) && (
          <div className="empty-state">
            <p>No listings found in this category yet.</p>
            <button onClick={() => navigate('/business')} className="btn btn-outline" style={{marginTop: '20px'}}>
              Browse Other Categories
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryDetailPage;
