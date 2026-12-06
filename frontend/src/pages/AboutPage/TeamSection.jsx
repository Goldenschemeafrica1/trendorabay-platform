import React, { useState, useEffect } from 'react';
import { Linkedin, Instagram, Twitter, Globe } from 'lucide-react';
import teamService from '../../services/teamService';
import './AboutPage.css';

const TeamSection = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTeamMembers = async () => {
      try {
        const response = await teamService.getTeamMembers();

        let members = [];

        if (Array.isArray(response)) {
          members = response;
        } else if (response && Array.isArray(response.data)) {
          members = response.data;
        } else if (response && response.data && Array.isArray(response.data.data)) {
          members = response.data.data;
        }


        // Transform data to match frontend expectations
        const transformed = members.map(member => ({
          id: member.id,
          name: member.name || member.full_name,
          role: member.role || member.position || member.title,
          avatar: member.avatar_url || member.avatar || member.image_url || member.profile_image || 'https://i.pravatar.cc/400?img=' + (member.id || 1),
          bio: member.bio || member.description || member.about || '',
          linkedin: member.linkedin || member.social_linkedin,
          instagram: member.instagram || member.social_instagram,
          twitter: member.twitter || member.social_twitter
        }));

        setTeamMembers(transformed);
      } catch (error) {
        console.error('Error fetching team members:', error);
        setError('Failed to load team members');
      } finally {
        setLoading(false);
      }
    };

    fetchTeamMembers();
  }, []);

  const getInitials = (name) => {
    if (!name) return '??';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getGradient = (index) => {
    const gradients = [
      'linear-gradient(135deg, #7c5aa8, #4a3470)',
      'linear-gradient(135deg, #3f8f7a, #1f5f5a)',
      'linear-gradient(135deg, #c08a3e, #8a5c1e)',
      'linear-gradient(135deg, #3f6f9c, #22415f)'
    ];
    return gradients[index % gradients.length];
  };

  if (loading) {
    return (
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow">The team</div>
            <h2>Driven by purpose. Powered by passion.</h2>
            <p>Loading team members...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow">The team</div>
            <h2>Driven by purpose. Powered by passion.</h2>
            <p>{error}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="wrap">
        <div className="section-head">
          <span className="eyebrow">The team</span>
          <h2>Driven by purpose. Powered by passion.</h2>
          <p>A dedicated team of creators, builders and dreamers working across Africa to create something meaningful for the continent.</p>
        </div>
        <div className="team">
          {teamMembers.map((member, index) => (
            <div key={member.id} className="member">
              {member.avatar && !member.avatar.includes('pravatar') ? (
                <div className="member-avatar" style={{ backgroundImage: `url(${member.avatar})`, backgroundSize: 'cover', backgroundPosition: 'center' }}></div>
              ) : (
                <div className="member-avatar" style={{ background: getGradient(index) }}>
                  {getInitials(member.name)}
                </div>
              )}
              <h4>{member.name}</h4>
              <div className="member-role">{member.role}</div>
              <div className="member-socials">
                <a href={member.linkedin || '#'} target={member.linkedin ? '_blank' : '_self'} rel="noopener noreferrer" aria-label="LinkedIn">
                  <Linkedin size={14} />
                </a>
                <a href={member.instagram || '#'} target={member.instagram ? '_blank' : '_self'} rel="noopener noreferrer" aria-label="Instagram">
                  <Instagram size={14} />
                </a>
                <a href={member.twitter || '#'} target={member.twitter ? '_blank' : '_self'} rel="noopener noreferrer" aria-label="X">
                  <Twitter size={14} />
                </a>
                <a href="https://trendorabay.com" target="_blank" rel="noopener noreferrer" aria-label="Trendorabay">
                  <img src="/logo.jpeg" alt="Trendorabay" style={{ width: 14, height: 14, borderRadius: '4px', border: '1px solid var(--line)' }} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
