import { useNavigate } from 'react-router-dom';

const CommunityCard = () => {
  const navigate = useNavigate();

  const handleJoinClick = () => {
    navigate('/communities');
  };

  return (
    <section className="nl-section">
      <div className="community-card">
        <div className="eyebrow">Community</div>
        <h2>Join Our Community</h2>
        <p className="subtitle">Connect with storytellers, creators and innovators across Africa.</p>
        <p className="body">Be part of a growing community of writers, readers, and changemakers shaping the African narrative. Share ideas, collaborate on projects, and amplify voices that matter.</p>
        <button className="join-btn" onClick={handleJoinClick}>
          Explore Communities <span className="arrow">→</span>
        </button>
      </div>
    </section>
  );
};

export default CommunityCard;
