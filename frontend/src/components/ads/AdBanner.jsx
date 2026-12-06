import { useEffect, useState } from 'react';
import api from '../../services/api';
import './AdBanner.css';

const AdBanner = ({ location, className = '' }) => {
  const [ad, setAd] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await api.get('/advertisements', { params: { location } });
        const ads = res.data?.data || [];
        if (!cancelled && ads.length > 0) {
          // Pick a random ad so multiple placements rotate evenly
          setAd(ads[Math.floor(Math.random() * ads.length)]);
        }
      } catch (err) {
        // Ads are non-critical — fail silently
      }
    };

    load();
    return () => { cancelled = true; };
  }, [location]);

  // Fire an impression once the ad is rendered
  useEffect(() => {
    if (!ad?.id) return;
    api.post(`/advertisements/${ad.id}/track`, { type: 'impression' }).catch(() => {});
  }, [ad?.id]);

  if (!ad) return null;

  const imageUrl = ad.image_url;
  const mobileImageUrl = ad.mobile_image_url || imageUrl;
  const destination = ad.destination_url
    ? (ad.destination_url.startsWith('http') ? ad.destination_url : `https://${ad.destination_url}`)
    : null;

  const content = (
    <>
      <picture>
        <source media="(max-width: 768px)" srcSet={mobileImageUrl} />
        <img src={imageUrl} alt={ad.title || 'Advertisement'} loading="lazy" />
      </picture>
      <span className="ad-label">Advertisement</span>
    </>
  );

  const handleClick = () => {
    if (ad.id) {
      api.post(`/advertisements/${ad.id}/track`, { type: 'click' }).catch(() => {});
    }
  };

  return (
    <div className={`ad-banner ${className}`}>
      {destination ? (
        <a
          href={destination}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="ad-banner-link"
          onClick={handleClick}
        >
          {content}
        </a>
      ) : (
        <div className="ad-banner-link">{content}</div>
      )}
    </div>
  );
};

export default AdBanner;
