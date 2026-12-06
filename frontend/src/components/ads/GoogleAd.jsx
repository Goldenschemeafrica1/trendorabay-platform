import { useEffect, useRef, useState } from 'react';
import './GoogleAd.css';

const GoogleAd = ({ adSlot, adFormat = 'auto', height = '250px', style = {}, className = '' }) => {
  const adRef = useRef(null);
  const pushedRef = useRef(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Delay ad loading until component is visible and has dimensions
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Only load ads if window.adsbygoogle is available, component is visible,
    // and this unit hasn't already been filled (guards against StrictMode double-push)
    const ins = adRef.current;
    const alreadyFilled = ins && ins.getAttribute('data-ad-status') === 'filled';
    if (isVisible && window.adsbygoogle && ins && !pushedRef.current && !alreadyFilled) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        pushedRef.current = true;
      } catch (error) {
        // Ad already filled or slot invalid — don't retry
        pushedRef.current = true;
      }
    }
  }, [isVisible]);

  // Don't render an empty box when no ad slot is configured
  if (!adSlot) return null;

  return (
    <div className={`google-ad-container ${className}`} style={{ ...style, minHeight: height, minWidth: '300px' }}>
      {isVisible && (
        <ins
          ref={adRef}
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', height }}
          data-ad-client="ca-pub-1861173020933710"
          data-ad-slot={adSlot}
          data-ad-format={adFormat}
          data-full-width-responsive="true"
        />
      )}
    </div>
  );
};

export default GoogleAd;
