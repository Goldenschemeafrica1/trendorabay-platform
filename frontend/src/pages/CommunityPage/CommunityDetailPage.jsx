import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';
import CommunityDetailPageSkeleton from '../../components/CommunityDetailPageSkeleton';
import useSEO, { absoluteUrl, toPlainText } from '../../hooks/useSEO';
import './CommunityDetailPage.css';

const PostImageCarousel = ({ imgs }) => {
  const [idx, setIdx] = useState(0);
  const bust = (u) => u.startsWith('/uploads') ? `${u}?v=2` : u;
  return (
    <div className="cp-carousel">
      <img src={bust(imgs[idx])} alt="" />
      {imgs.length > 1 && (
        <>
          <button className="cp-car-nav prev" onClick={() => setIdx((idx - 1 + imgs.length) % imgs.length)} aria-label="Previous image">‹</button>
          <button className="cp-car-nav next" onClick={() => setIdx((idx + 1) % imgs.length)} aria-label="Next image">›</button>
          <div className="cp-car-dots">
            {imgs.map((_, i) => (
              <span key={i} className={i === idx ? 'on' : ''} onClick={() => setIdx(i)} />
            ))}
          </div>
          <span className="cp-car-count">{idx + 1}/{imgs.length}</span>
        </>
      )}
    </div>
  );
};

const AudioCard = ({ src, url }) => {
  const track = url.split('?')[0].split('/').pop().replace(/^post-\d+-\d+-?/, '').replace(/\.[a-z0-9]+$/i, '') || 'Audio track';
  return (
    <div className="thread-audio">
      <div className="thread-audio-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
      </div>
      <div className="thread-audio-main">
        <span className="thread-audio-name">{decodeURIComponent(track)}</span>
        <audio src={src} controls preload="metadata" />
      </div>
    </div>
  );
};

const PostVideo = ({ src, url }) => {
  const [audioOnly, setAudioOnly] = useState(false);
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef(null);
  if (audioOnly) return <AudioCard src={src} url={url} />;
  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.paused ? v.play() : v.pause();
  };
  return (
    <div className="thread-video">
      <video
        ref={videoRef}
        src={src}
        controls={playing}
        preload="metadata"
        playsInline
        onLoadedMetadata={(e) => { if (!e.currentTarget.videoHeight) setAudioOnly(true); }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      {playing && <div className="thread-video-hit" onClick={togglePlay} />}
      {!playing && (
        <button className="thread-video-play" onClick={togglePlay} aria-label="Play video">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7z"/></svg>
        </button>
      )}
    </div>
  );
};

const MAX_IMAGE_DIM = 1920;

const compressImageFile = (file) => new Promise((resolve) => {
  if (!file.type.startsWith('image/') || ['image/gif', 'image/svg+xml'].includes(file.type) || file.size < 300 * 1024) {
    return resolve(file);
  }
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    URL.revokeObjectURL(url);
    const scale = Math.min(1, MAX_IMAGE_DIM / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) return resolve(file);
      const name = file.name.replace(/\.[a-z0-9]+$/i, '') + '.jpg';
      resolve(new File([blob], name, { type: 'image/jpeg' }));
    }, 'image/jpeg', 0.85);
  };
  img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
  img.src = url;
});

const renderLinkedText = (text) => {
  if (!text) return text;
  return String(text).split(/(https?:\/\/[^\s<>"']+)/g).map((part, i) => {
    if (i % 2 === 0) return part;
    const m = part.match(/^(.*?)([.,;:!?)\]]+)$/);
    const url = m ? m[1] : part;
    const trail = m ? m[2] : '';
    return (
      <span key={i}>
        <a href={url} target="_blank" rel="noopener noreferrer">{url}</a>
        {trail}
      </span>
    );
  });
};

const STORY_URL_RE = /(?:https?:\/\/)?(?:[\w-]+\.)*trendorabay\.com\/(?:stories|share\/story)\/([A-Za-z0-9][A-Za-z0-9-]*)/;

const extractStorySlug = (text) => {
  if (!text) return null;
  return String(text).match(STORY_URL_RE)?.[1] || null;
};

const storyPreviewCache = new Map();

const storyCoverImage = (story) => {
  const fiu = story?.featured_image_url;
  if (Array.isArray(fiu)) return fiu[0] || null;
  return story?.imageUrl || fiu || story?.image_url || null;
};

const StoryLinkPreview = ({ content }) => {
  const slug = extractStorySlug(content);
  const [story, setStory] = useState(() =>
    slug && storyPreviewCache.has(slug) ? storyPreviewCache.get(slug) : null
  );
  const [prevSlug, setPrevSlug] = useState(slug);

  if (slug !== prevSlug) {
    setPrevSlug(slug);
    setStory(slug && storyPreviewCache.has(slug) ? storyPreviewCache.get(slug) : null);
  }

  useEffect(() => {
    if (!slug || storyPreviewCache.has(slug)) return;
    let alive = true;
    api.get(`/stories/${slug}`)
      .then((res) => {
        const data = res.data?.data;
        if (!alive || !data) return;
        storyPreviewCache.set(slug, data);
        setStory(data);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [slug]);

  if (!slug || !story) return null;
  const img = storyCoverImage(story);
  const title = story.title || 'Trendorabay story';
  const target = `/stories/${story.slug || slug}`;

  return (
    <Link to={target} className="story-link-card">
      {img && <img src={img} alt="" loading="lazy" />}
      <span className="slc-body">
        <span className="slc-kicker">Trendorabay Story</span>
        <strong>{title}</strong>
      </span>
    </Link>
  );
};

const CommunityDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [community, setCommunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isJoined, setIsJoined] = useState(false);
  const [posts, setPosts] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [members, setMembers] = useState([]);
  const [events, setEvents] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [activeTab, setActiveTab] = useState('posts');
  const [postModal, setPostModal] = useState(null); // 'text' | 'image' | 'video' | 'poll' | 'audio'
  const [postText, setPostText] = useState('');
  const [mediaFiles, setMediaFiles] = useState([]);
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [posting, setPosting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const mediaPreviews = useMemo(() => mediaFiles.map(f => URL.createObjectURL(f)), [mediaFiles]);
  useEffect(() => () => mediaPreviews.forEach(u => URL.revokeObjectURL(u)), [mediaPreviews]);
  const [postMenuOpen, setPostMenuOpen] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [openComments, setOpenComments] = useState(null);
  const [commentsMap, setCommentsMap] = useState({});
  const [commentInput, setCommentInput] = useState('');
  const [discForm, setDiscForm] = useState(false);
  const [discTitle, setDiscTitle] = useState('');
  const [discContent, setDiscContent] = useState('');
  const [discTag, setDiscTag] = useState('general');
  const [discPosting, setDiscPosting] = useState(false);
  const [openReplies, setOpenReplies] = useState(null);
  const [repliesMap, setRepliesMap] = useState({});
  const [replyInput, setReplyInput] = useState('');
  const [descExpanded, setDescExpanded] = useState(false);
  const descRef = useRef(null);
  const [descFit, setDescFit] = useState(null); // null = measuring, 'full' = fits, {short} = truncated

  useEffect(() => {
    fetchCommunity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Measure description and truncate to 3 lines with inline "See more"
  useEffect(() => {
    setDescExpanded(false);
    const text = community?.description || '';
    const el = descRef.current;
    if (!el || !text) { setDescFit(null); return; }

    let measurer = null;
    const compute = () => {
      const cs = getComputedStyle(el);
      const lineHeight = parseFloat(cs.lineHeight);
      const maxH = (Number.isNaN(lineHeight) ? parseFloat(cs.fontSize) * 1.6 : lineHeight) * 3;
      if (!measurer) {
        measurer = document.createElement('div');
        measurer.style.cssText =
          'position:absolute;visibility:hidden;pointer-events:none;white-space:pre-wrap;word-break:break-word;' +
          `width:${el.clientWidth}px;font:${cs.font};font-size:${cs.fontSize};` +
          `font-family:${cs.fontFamily};font-weight:${cs.fontWeight};` +
          `letter-spacing:${cs.letterSpacing};` +
          `text-transform:${cs.textTransform};line-height:${cs.lineHeight};`;
        document.body.appendChild(measurer);
      }
      measurer.style.width = `${el.clientWidth}px`;
      const fits = (s) => { measurer.textContent = s; return measurer.offsetHeight <= maxH; };

      if (fits(text)) {
        setDescFit('full');
        return;
      }
      const suffix = '… See more';
      let lo = 0, hi = text.length, best = 0;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (fits(text.slice(0, mid) + suffix)) { best = mid; lo = mid + 1; } else { hi = mid - 1; }
      }
      let cut = text.slice(0, best);
      const sp = cut.lastIndexOf(' ');
      if (sp > best * 0.8) cut = cut.slice(0, sp);
      setDescFit({ short: cut });
    };

    compute();
    const onResize = () => { setDescFit(null); requestAnimationFrame(compute); };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (measurer) measurer.remove();
    };
  }, [community?.description]);

  const fetchCommunity = async () => {
    setLoading(true);
    try {
      // Fetch all communities and find the requested one
      const response = await fetch(`${api.defaults.baseURL}/communities`);
      const data = await response.json();
      if (data.success && data.data) {
        const foundCommunity = data.data.find(c => c.id == id);
        if (foundCommunity) {
          setCommunity({
            ...foundCommunity,
            members: foundCommunity.member_count || 0,
            description: foundCommunity.short_description || foundCommunity.description || 'A community for creative professionals',
            cover: foundCommunity.cover_image_url || '',
            joined: false
          });
          
          // Fetch members for this community
          fetchMembers(id);
          
          // Fetch posts (feed) for this community
          fetchPosts(id);
          fetchSavedIds();
          fetchOpportunities();
          
          // Fetch discussions for this community
          fetchDiscussions(id);
          
          // Fetch events for this community
          fetchEvents(id);
          
          setLoading(false);
          return;
        }
      }
    } catch (error) {
      console.error('Error fetching community:', error);
    }

    setLoading(false);
  };

  const fetchMembers = async (communityId) => {
    try {
      const response = await fetch(`${api.defaults.baseURL}/communities/${communityId}/members`);
      const data = await response.json();
      if (data.success && data.data) {
        setMembers(data.data);
        setIsJoined(data.data.some(m => m.id === getUserId()));
      }
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const fetchPosts = async (communityId) => {
    try {
      const uid = getUserId();
      const response = await fetch(`${api.defaults.baseURL}/community-posts/community/${communityId}${uid ? `?user_id=${uid}` : ''}`);
      const data = await response.json();
      if (data.success && data.data) {
        setPosts(data.data); // Using discussions state for posts (feed)
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const getCurrentUser = () => {
    const s = localStorage.getItem('trendorabay-user');
    return s ? JSON.parse(s) : null;
  };

  const getUserId = () => getCurrentUser()?.id || null;

  useEffect(() => {
    if (!postMenuOpen) return;
    const close = () => setPostMenuOpen(null);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [postMenuOpen]);

  const requireMember = () => {
    if (isJoined) return true;
    toast.error('Join this community to post');
    return false;
  };

  const openComposer = (type) => {
    if (!getUserId()) { navigate('/login'); return; }
    if (!requireMember()) return;
    setPostText(''); setMediaFiles([]); setPollOptions(['', '']);
    setPostModal(type);
  };

  const deletePost = async (post) => {
    setPostMenuOpen(null);
    if (!window.confirm('Delete this post?')) return;
    try {
      const res = await api.delete(`/community-posts/${post.id}`);
      const data = res.data;
      if (data.success) {
        setPosts(ps => ps.filter(p => p.id !== post.id));
        toast.success('Post deleted');
      } else {
        toast.error(data.error || 'Failed to delete post');
      }
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const submitPost = async () => {
    const userId = getUserId();
    if (!userId) { navigate('/login'); return; }
    const content = postText.trim();


    const isMedia = ['image', 'video', 'audio'].includes(postModal);
    if (!content && !mediaFiles.length && postModal !== 'poll') return;
    if (postModal === 'poll') {
      const opts = pollOptions.map(o => o.trim()).filter(Boolean);
      if (!content || opts.length < 2) { toast.error('Poll needs a question and at least 2 options'); return; }
    }
    setPosting(true);
    setUploadProgress(0);
    try {
      let mediaUrl = null;
      if (isMedia && mediaFiles.length) {
        const prepared = postModal === 'image'
          ? await Promise.all(mediaFiles.map(compressImageFile))
          : mediaFiles;
        const urls = [];
        for (const f of prepared) {
          const fd = new FormData();
          fd.append('media', f);
          const up = await api.post('/community-posts/upload', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 300000,
            onUploadProgress: (e) => {
              if (e.total) setUploadProgress(Math.round((e.loaded / e.total) * 100));
            }
          });
          urls.push(up.data.data.url);
        }
        setUploadProgress(0);
        mediaUrl = postModal === 'image' && urls.length > 1 ? JSON.stringify(urls) : urls[0];
      }
      const pollData = postModal === 'poll'
        ? { options: pollOptions.filter(o => o.trim()).map(text => ({ text: text.trim(), votes: 0 })), voters: [] }
        : null;
      const res = await api.post('/community-posts', {
        community_id: id, user_id: userId, content, image_url: mediaUrl, poll_data: pollData
      });
      const data = res.data;
      if (data.success) {
        setPosts(p => [{ ...data.data, likes_count: 0, comments_count: 0 }, ...p]);
        setPostModal(null);
        toast.success('Post published');
      } else {
        toast.error(data.error || 'Failed to post');
      }
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to create post');
    } finally {
      setPosting(false);
      setUploadProgress(0);
    }
  };

  const votePoll = async (postId, optionIndex) => {
    const userId = getUserId();
    if (!userId) { navigate('/login'); return; }
    try {
      const res = await api.post(`/community-posts/${postId}/poll-vote`, {
        user_id: userId, option_index: optionIndex
      });
      const data = res.data;
      if (data.success) {
        setPosts(ps => ps.map(p => p.id === postId ? { ...p, poll_data: JSON.stringify(data.data) } : p));
      }
    } catch {
      toast.error('Failed to vote');
    }
  };

  const avatarSrc = (u) => {
    const p = u?.profile_image;
    if (!p) return null;
    return p.startsWith('/uploads') ? `${p}?v=2` : p;
  };

  const renderPostMedia = (url) => {
    const bust = (u) => u.startsWith('/uploads') ? `${u}?v=2` : u;
    if (url.startsWith('[')) {
      let imgs = [];
      try { imgs = JSON.parse(url); } catch { return null; }
      return <PostImageCarousel imgs={imgs} />;
    }
    const src = bust(url);
    const ext = url.split('?')[0].split('.').pop().toLowerCase();
    if (['mp4', 'webm', 'mov', 'm4v'].includes(ext)) {
      return <PostVideo src={src} url={url} />;
    }
    if (['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'opus', 'oga', 'weba', 'amr', 'aif', 'aiff', 'caf', 'mid', 'midi'].includes(ext)) {
      return <AudioCard src={src} url={url} />;
    }
    return (
      <div className="thread-images single-image">
        <img src={src} alt="Post" style={{ width: '100%', borderRadius: '4px', objectFit: 'cover' }} />
      </div>
    );
  };

  const renderPoll = (post) => {
    let poll = post.poll_data;
    if (typeof poll === 'string') { try { poll = JSON.parse(poll); } catch { return null; } }
    if (!poll?.options) return null;
    const total = poll.options.reduce((s, o) => s + (o.votes || 0), 0);
    const voted = (poll.voters || []).includes(getUserId());
    return (
      <div className="cp-poll">
        {poll.options.map((opt, i) => {
          const pct = total ? Math.round(((opt.votes || 0) / total) * 100) : 0;
          return (
            <button key={i} className="cp-poll-opt" disabled={voted} onClick={() => votePoll(post.id, i)}>
              <span className="cp-poll-fill" style={{ width: voted ? `${pct}%` : 0 }} />
              <span className="cp-poll-text">{opt.text}</span>
              {voted && <span className="cp-poll-pct">{pct}%</span>}
            </button>
          );
        })}
        <div className="cp-poll-meta">{total} vote{total === 1 ? '' : 's'}</div>
      </div>
    );
  };

  const saveKey = (type, id) => `${type}:${id}`;

  const fetchSavedIds = async () => {
    if (!getUserId()) return;
    try {
      const res = await api.get('/users/saved');
      setSavedIds(new Set((res.data.data || []).map(s => saveKey(s.item_type, s.item_id))));
    } catch { /* not logged in or endpoint unavailable */ }
  };

  const toggleLike = async (post) => {
    const userId = getUserId();
    if (!userId) { navigate('/login'); return; }
    try {
      const res = await api.post(`/community-posts/${post.id}/like`, { user_id: userId });
      const data = res.data;
      if (data.success) {
        setPosts(ps => ps.map(p => p.id === post.id
          ? { ...p, liked: data.liked, likes_count: (p.likes_count || 0) + (data.liked ? 1 : -1) }
          : p));
      }
    } catch { toast.error('Failed to like'); }
  };

  const toggleComments = async (post) => {
    if (openComments === post.id) { setOpenComments(null); return; }
    setOpenComments(post.id);
    setCommentInput('');
    if (!commentsMap[post.id]) {
      try {
        const res = await fetch(`${api.defaults.baseURL}/community-posts/${post.id}`);
        const data = await res.json();
        if (data.success) setCommentsMap(m => ({ ...m, [post.id]: data.data.comments || [] }));
      } catch { /* ignore */ }
    }
  };

  const submitComment = async (post) => {
    const userId = getUserId();
    if (!userId) { navigate('/login'); return; }
    const content = commentInput.trim();
    if (!content) return;
    try {
      const res = await api.post(`/community-posts/${post.id}/comments`, { user_id: userId, content });
      const data = res.data;
      if (data.success) {
        setCommentsMap(m => ({ ...m, [post.id]: [...(m[post.id] || []), data.data] }));
        setPosts(ps => ps.map(p => p.id === post.id ? { ...p, comments_count: (p.comments_count || 0) + 1 } : p));
        setCommentInput('');
      }
    } catch { toast.error('Failed to comment'); }
  };

  const toggleSave = async (item, type, title) => {
    if (!getUserId()) { navigate('/login'); return; }
    try {
      const res = await api.post('/users/saved/toggle', {
        item_type: type,
        item_id: item.id,
        title: title.substring(0, 80),
        source: community.name
      });
      if (res.data.success) {
        const key = saveKey(type, item.id);
        setSavedIds(prev => {
          const next = new Set(prev);
          res.data.saved ? next.add(key) : next.delete(key);
          return next;
        });
        toast.success(res.data.saved ? 'Saved' : 'Removed from saved');
      }
    } catch { toast.error('Failed to save'); }
  };

  const shareItem = (title, text) => {
    const url = `${window.location.origin}/communities/${id}`;
    if (navigator.share) {
      navigator.share({ title, text: (text || '').substring(0, 100), url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).then(() => toast.success('Link copied'));
    }
  };

  const fetchOpportunities = async () => {
    try {
      const response = await fetch(`${api.defaults.baseURL}/opportunities?limit=6`);
      const data = await response.json();
      if (data.success && data.data) {
        setOpportunities(data.data.slice(0, 6));
      }
    } catch (error) {
      console.error('Error fetching opportunities:', error);
    }
  };

  const fetchDiscussions = async (communityId) => {
    try {
      const response = await fetch(`${api.defaults.baseURL}/community-discussions/community/${communityId}`);
      const data = await response.json();
      if (data.success && data.data) {
        setDiscussions(data.data);
      }
    } catch (error) {
      console.error('Error fetching discussions:', error);
    }
  };

  const submitDiscussion = async () => {
    if (!getUserId()) { navigate('/login'); return; }
    if (!requireMember()) return;
    if (!discTitle.trim() || !discContent.trim()) {
      toast.error('Title and content are required');
      return;
    }
    setDiscPosting(true);
    try {
      const res = await api.post('/community-discussions', {
        community_id: id,
        title: discTitle.trim(),
        content: discContent.trim(),
        tag: discTag
      });
      if (res.data.success) {
        setDiscussions(d => [{ ...res.data.data, replies_count: 0 }, ...d]);
        setDiscTitle(''); setDiscContent(''); setDiscTag('general'); setDiscForm(false);
        toast.success('Discussion posted');
      } else {
        toast.error(res.data.error || 'Failed to post');
      }
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to post discussion');
    } finally {
      setDiscPosting(false);
    }
  };

  const toggleReplies = async (discussion) => {
    if (openReplies === discussion.id) { setOpenReplies(null); return; }
    setOpenReplies(discussion.id);
    setReplyInput('');
    if (!repliesMap[discussion.id]) {
      try {
        const res = await fetch(`${api.defaults.baseURL}/community-discussions/${discussion.id}`);
        const data = await res.json();
        if (data.success) setRepliesMap(m => ({ ...m, [discussion.id]: data.data.replies || [] }));
      } catch { /* ignore */ }
    }
  };

  const submitReply = async (discussion) => {
    if (!getUserId()) { navigate('/login'); return; }
    if (!requireMember()) return;
    const content = replyInput.trim();
    if (!content) return;
    try {
      const res = await api.post(`/community-discussions/${discussion.id}/replies`, { content });
      if (res.data.success) {
        setRepliesMap(m => ({ ...m, [discussion.id]: [...(m[discussion.id] || []), res.data.data] }));
        setDiscussions(ds => ds.map(d => d.id === discussion.id ? { ...d, replies_count: (d.replies_count || 0) + 1 } : d));
        setReplyInput('');
      }
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to reply'); }
  };

  const fetchEvents = async () => {
    try {
      const response = await fetch(`${api.defaults.baseURL}/events?limit=10`);
      const data = await response.json();
      if (data.success && data.data) {
        setEvents(data.data.map(e => ({
          ...e,
          date: e.event_date || e.date,
          time: e.start_time || e.time,
          category: e.event_type || e.category
        })));
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const toggleJoin = async () => {
    try {
      // Get user ID from localStorage
      const userStr = localStorage.getItem('trendorabay-user');
      if (!userStr) {
        localStorage.setItem('redirectAfterLogin', window.location.pathname);
        navigate('/login');
        return;
      }
      const user = JSON.parse(userStr);
      const userId = user.id;

      const endpoint = isJoined ? 'leave' : 'join';
      const response = await api.post(`/communities/${id}/${endpoint}`, {
        user_id: userId,
      });
      const data = response.data;
      if (data.success) {
        setIsJoined(!isJoined);
        // Update member count locally
        setCommunity(prev => ({
          ...prev,
          members: isJoined ? prev.members - 1 : prev.members + 1
        }));
      } else {
        alert(data.error || 'Failed to update membership');
      }
    } catch (error) {
      console.error('Error toggling join:', error);
      alert('Failed to update membership');
    }
  };

  const seoImage = absoluteUrl(community?.cover || community?.cover_image_url || community?.icon_url);

  useSEO({
    title: community?.name ? `${community.name} Community | Trendorabay` : 'Community | Trendorabay',
    description: community ? toPlainText(community.description) : undefined,
    path: `/community/${community?.slug || id}`,
    image: seoImage,
  });

  if (loading) {
    return <CommunityDetailPageSkeleton />;
  }

  if (!community) {
    return <div className="error">Community not found</div>;
  }

  return (
    <div className="community-detail-page">
      {/* Hero Section */}
      <section className="cd-hero">
        <div className="hero-grid">
          <div className="hero-left">
            <div className="hero-left-main">
              <div className="hero-logo">{community.name.substring(0, 2).toUpperCase()}</div>
              <div className="hero-info">
                <div className="eyebrow">{community.category} Community</div>
                <h1>
                  {community.name}
                  <span className="tick-badge" title="Verified community">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                  </span>
                </h1>
                {descFit === 'full' || descExpanded ? (
                  <p ref={descRef} className="hero-desc">
                    {community.description}
                    {descFit !== 'full' && (
                      <>
                        {' '}<button type="button" className="hero-desc-toggle" onClick={() => setDescExpanded(false)}>See less</button>
                      </>
                    )}
                  </p>
                ) : descFit ? (
                  <p ref={descRef} className="hero-desc">
                    {descFit.short}…{' '}
                    <button type="button" className="hero-desc-toggle" onClick={() => setDescExpanded(true)}>See more</button>
                  </p>
                ) : (
                  <p ref={descRef} className="hero-desc hero-desc-clamp">{community.description}</p>
                )}
                <div className="hero-badges">
                  <span className="badge verified">Verified</span>
                  <span className="badge active">Active</span>
                </div>
              </div>
            </div>
            <div className="hero-cta">
              <button className={`btn ${isJoined ? 'btn-outline' : 'btn-solid'}`} onClick={toggleJoin}>
                {isJoined ? 'Member' : 'Join Community'}
              </button>
              <button className="btn btn-outline">Share</button>
            </div>
          </div>
          <div className="hero-art">
            <div className="tile ta">
              <img src={community.cover || '/community-hero-1.jpg'} alt={community.name} />
            </div>
            <div className="tile tb">
              <img src="/landing-hero-1.jpeg" alt="" />
            </div>
            <div className="tile tc">
              <img src="/landing-hero-2.jpeg" alt="" />
            </div>
          </div>
        </div>
        <div className="hero-stats">
          <div>
            <strong>{community.members.toLocaleString()}</strong>
            <span>Members</span>
          </div>
          <div>
            <strong>{posts.length.toLocaleString()}</strong>
            <span>Posts</span>
          </div>
          <div>
            <strong>{events.length.toLocaleString()}</strong>
            <span>Events</span>
          </div>
        </div>
      </section>

      {/* Tab bar */}
      <div className="cd-tabs">
        <div className="wrap">
          {['posts', 'discussions', 'opportunities', 'events', 'members', 'about'].map(tab => (
            <button
              key={tab}
              className={`cd-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* About Section */}
      {activeTab === 'about' && (
      <section className="biz-section">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">About</span>
              <h2 style={{marginTop: '11px'}}>About This Community</h2>
              <p>Learn more about this community's purpose, rules, and leadership.</p>
            </div>
          </div>
          <div className="ov-grid">
            <div className="ov-main">
              <div className="ov-block">
                <h3>About</h3>
                <p>{community.description}</p>
                <p>This community is dedicated to {community.category.toLowerCase()} professionals and enthusiasts. Share your work, get feedback, collaborate on projects, and grow your network with like-minded individuals.</p>
              </div>
              <div className="ov-block">
                <h3>Community Rules</h3>
                <ul className="rules-mini">
                  <li>Be generous with feedback — crit the work, not the person.</li>
                  <li>Give credit. Always tag the maker, model or collaborator.</li>
                  <li>No promotional spam. Share work, not sales pitches.</li>
                  <li>Ask for permission before using someone's work in progress.</li>
                  <li>Keep it kind — this is a place to grow, not to flex.</li>
                </ul>
              </div>
            </div>
            <div className="ov-side">
              <div className="side-card">
                <h4>Moderators</h4>
                <div className="mods-grid">
                  <div className="mod-card">
                    <div className="av av-1">AD</div>
                    <div>
                      <div className="mod-name">Admin</div>
                      <div className="mod-role">Moderator</div>
                      <div className="mod-tag">Founder</div>
                    </div>
                  </div>
                  <div className="mod-card">
                    <div className="av av-2">JS</div>
                    <div>
                      <div className="mod-name">John Smith</div>
                      <div className="mod-role">Moderator</div>
                      <div className="mod-tag">Member</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="side-card">
                <h4>Quick Facts</h4>
                <div className="quick-facts">
                  <div className="fact">
                    <span>Founded</span>
                    <strong>2021</strong>
                  </div>
                  <div className="fact">
                    <span>Category</span>
                    <strong>{community.category}</strong>
                  </div>
                  <div className="fact">
                    <span>Activity</span>
                    <strong>Very Active</strong>
                  </div>
                  <div className="fact">
                    <span>Type</span>
                    <strong>Public</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}


      {activeTab === 'posts' && (
      <section className="biz-section alt posts-section">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Feed</span>
              <h2 style={{marginTop: '11px'}}>Community Posts</h2>
              <p>Posts shared by community members — updates, work, announcements and more.</p>
            </div>
          </div>
          <div className="composer" onClick={() => openComposer('text')}>
            <div className="composer-top">
              {(() => {
                const me = getCurrentUser();
                return avatarSrc(me) ? (
                  <img src={avatarSrc(me)} alt="" className="av av-img" />
                ) : (
                  <div className="av av-1">{(me?.first_name || me?.username || 'U').substring(0, 2).toUpperCase()}</div>
                );
              })()}
              <div className="composer-text">Create a post...</div>
              <button className="btn btn-solid btn-sm" onClick={(e) => { e.stopPropagation(); openComposer('text'); }}>Post</button>
            </div>
            <div className="composer-actions">
              <button className="composer-action" onClick={(e) => { e.stopPropagation(); openComposer('image'); }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
                Image
              </button>
              <button className="composer-action" onClick={(e) => { e.stopPropagation(); openComposer('video'); }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>
                Video
              </button>
              <button className="composer-action" onClick={(e) => { e.stopPropagation(); openComposer('poll'); }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>
                Poll
              </button>
              <button className="composer-action" onClick={(e) => { e.stopPropagation(); openComposer('audio'); }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
                Audio
              </button>
            </div>
          </div>
          <div className="feed">
            {posts.length > 0 ? posts.map((post, index) => (
              <div key={post.id} className="thread">
                <div className="thread-head">
                  {avatarSrc(post) ? (
                    <img src={avatarSrc(post)} alt="" className="av av-img" />
                  ) : (
                    <div className={`av av-${(index % 6) + 1}`}>
                      {post.first_name ? post.first_name.substring(0, 2).toUpperCase() : post.username.substring(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="thread-author">
                    <div className="thread-name">
                      {post.first_name ? `${post.first_name} ${post.last_name || ''}` : post.username}
                    </div>
                    <div className="thread-meta">
                      <span>{new Date(post.created_at).toLocaleDateString()}</span>
                      <span className="dot"></span>
                      <span>{community.name}</span>
                    </div>
                  </div>
                  {post.user_id === getUserId() && (
                    <div className="post-menu-wrap" onClick={(e) => e.stopPropagation()}>
                      <button className="post-menu-btn" onClick={() => setPostMenuOpen(postMenuOpen === post.id ? null : post.id)}>⋮</button>
                      {postMenuOpen === post.id && (
                        <div className="post-menu">
                          <button className="danger" onClick={() => deletePost(post)}>Delete</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {post.content && <p className="thread-body">{renderLinkedText(post.content)}</p>}
                <StoryLinkPreview content={post.content} />
                {post.image_url && renderPostMedia(post.image_url)}
                {post.poll_data && renderPoll(post)}
                <div className="thread-foot">
                  <div className="thread-foot-left">
                    <button className={`thread-action ${post.liked ? 'liked' : ''}`} onClick={() => toggleLike(post)}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill={post.liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                      <strong>{post.likes_count || 0}</strong>
                    </button>
                    <button className={`thread-action ${openComments === post.id ? 'on' : ''}`} onClick={() => toggleComments(post)}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                      <strong>{post.comments_count || 0}</strong> comments
                    </button>
                    <button className={`thread-action ${savedIds.has(saveKey('community_post', post.id)) ? 'saved' : ''}`} onClick={() => toggleSave(post, 'community_post', post.content || 'Post')}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill={savedIds.has(saveKey('community_post', post.id)) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                      {savedIds.has(saveKey('community_post', post.id)) ? 'Saved' : 'Save'}
                    </button>
                    <button className="thread-action" onClick={() => shareItem('Trendorabay Community Post', post.content)}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
                      Share
                    </button>
                  </div>
                </div>
                {openComments === post.id && (
                  <div className="thread-comments">
                    {(commentsMap[post.id] || []).map(c => (
                      <div key={c.id} className="thread-comment">
                        {avatarSrc(c) ? (
                          <img src={avatarSrc(c)} alt="" className="av av-img" />
                        ) : (
                          <div className="av av-1">{c.first_name ? c.first_name.substring(0, 2).toUpperCase() : c.username.substring(0, 2).toUpperCase()}</div>
                        )}
                        <div>
                          <div className="tc-name">{c.first_name ? `${c.first_name} ${c.last_name || ''}` : c.username}</div>
                          <div className="tc-body">{renderLinkedText(c.content)}</div>
                        </div>
                      </div>
                    ))}
                    <div className="thread-comment-form">
                      <input
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && submitComment(post)}
                        placeholder="Write a comment…"
                      />
                      <button className="btn btn-solid btn-sm" onClick={() => submitComment(post)}>Post</button>
                    </div>
                  </div>
                )}
              </div>
            )) : (
              <p style={{color: 'var(--muted)'}}>No posts yet</p>
            )}
          </div>
        </div>
      </section>

      )}

      {activeTab === 'discussions' && (
      <section className="biz-section">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Discussions</span>
              <h2 style={{marginTop: '11px'}}>Community Discussions</h2>
              <p>Q&A, critiques, and conversations from community members.</p>
            </div>
            <button className="btn btn-solid" onClick={() => {
              if (!getUserId()) { navigate('/login'); return; }
              if (requireMember()) setDiscForm(!discForm);
            }}>
              {discForm ? 'Cancel' : 'New Discussion'}
            </button>
          </div>
          {discForm && (
            <div className="disc-form">
              <input
                className="disc-input"
                placeholder="Discussion title…"
                value={discTitle}
                onChange={(e) => setDiscTitle(e.target.value)}
                autoFocus
              />
              <textarea
                className="disc-textarea"
                placeholder="What would you like to discuss?"
                value={discContent}
                onChange={(e) => setDiscContent(e.target.value)}
                rows={4}
              />
              <div className="disc-form-foot">
                <select className="disc-select" value={discTag} onChange={(e) => setDiscTag(e.target.value)}>
                  <option value="general">General</option>
                  <option value="question">Question</option>
                  <option value="critique">Critique</option>
                  <option value="wip">Work in Progress</option>
                  <option value="meetup">Meetup</option>
                </select>
                <button className="btn btn-solid" onClick={submitDiscussion} disabled={discPosting || !discTitle.trim() || !discContent.trim()}>
                  {discPosting ? 'Posting…' : 'Post Discussion'}
                </button>
              </div>
            </div>
          )}
          <div className="feed">
            {discussions.length > 0 ? discussions.map((discussion, index) => (
              <div key={discussion.id} className="thread">
                <div className="thread-head">
                  {avatarSrc(discussion) ? (
                    <img src={avatarSrc(discussion)} alt="" className="av av-img" />
                  ) : (
                    <div className={`av av-${(index % 6) + 1}`}>
                      {discussion.first_name ? discussion.first_name.substring(0, 2).toUpperCase() : discussion.username.substring(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="thread-author">
                    <div className="thread-name">
                      {discussion.first_name ? `${discussion.first_name} ${discussion.last_name || ''}` : discussion.username}
                      {discussion.role === 'mod' && <span className="role mod">MOD</span>}
                    </div>
                    <div className="thread-meta">
                      <span>{new Date(discussion.created_at).toLocaleDateString()}</span>
                      <span className="dot"></span>
                      <span>{community.name}</span>
                    </div>
                  </div>
                </div>
                <span className={`thread-cat ${discussion.tag || 'general'}`}>{discussion.tag === 'wip' ? 'WIP' : (discussion.tag || 'Discussion')}</span>
                <h3 className="thread-title">{discussion.title || 'Discussion'}</h3>
                <p className="thread-body">{renderLinkedText(discussion.content) || 'No content'}</p>
                <div className="thread-foot">
                  <div className="thread-foot-left">
                    <button className={`thread-action ${openReplies === discussion.id ? 'on' : ''}`} onClick={() => toggleReplies(discussion)}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                      <strong>{discussion.replies_count || 0}</strong> replies
                    </button>
                    <div className="thread-stat">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      <strong>{discussion.views || 0}</strong> views
                    </div>
                  </div>
                  <div className="thread-foot-right">
                    <button className={`thread-action ${savedIds.has(saveKey('community_discussion', discussion.id)) ? 'saved' : ''}`} onClick={() => toggleSave(discussion, 'community_discussion', discussion.title || 'Discussion')}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill={savedIds.has(saveKey('community_discussion', discussion.id)) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                      {savedIds.has(saveKey('community_discussion', discussion.id)) ? 'Saved' : 'Save'}
                    </button>
                    <button className="thread-action" onClick={() => shareItem(discussion.title || 'Trendorabay Discussion', discussion.content)}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
                      Share
                    </button>
                  </div>
                </div>
                {openReplies === discussion.id && (
                  <div className="thread-comments">
                    {(repliesMap[discussion.id] || []).map(r => (
                      <div key={r.id} className="thread-comment">
                        {avatarSrc(r) ? (
                          <img src={avatarSrc(r)} alt="" className="av av-img" />
                        ) : (
                          <div className="av av-1">{r.first_name ? r.first_name.substring(0, 2).toUpperCase() : r.username.substring(0, 2).toUpperCase()}</div>
                        )}
                        <div>
                          <div className="tc-name">{r.first_name ? `${r.first_name} ${r.last_name || ''}` : r.username}</div>
                          <div className="tc-body">{renderLinkedText(r.content)}</div>
                        </div>
                      </div>
                    ))}
                    <div className="thread-comment-form">
                      <input
                        value={replyInput}
                        onChange={(e) => setReplyInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && submitReply(discussion)}
                        placeholder="Write a reply…"
                      />
                      <button className="btn btn-solid btn-sm" onClick={() => submitReply(discussion)}>Reply</button>
                    </div>
                  </div>
                )}
              </div>
            )) : (
              <p style={{color: 'var(--muted)'}}>No discussions yet</p>
            )}
          </div>
        </div>
      </section>

      )}

      {activeTab === 'opportunities' && (
      <section className="biz-section alt opps-section">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Opportunities</span>
              <h2 style={{marginTop: '11px'}}>Opportunities</h2>
              <p>Jobs, calls, grants and collaborations relevant to this community.</p>
            </div>
            <Link to="/opportunities" className="btn btn-outline btn-sm">View All →</Link>
          </div>
          <div className="feed">
            {opportunities.length > 0 ? opportunities.map((opp) => (
              <div key={opp.id} className="thread">
                <div className="thread-head">
                  <div className="thread-author">
                    <div className="thread-name">{opp.title || 'Opportunity'}</div>
                    <div className="thread-meta">
                      <span>{opp.organization || opp.organization_name || 'Trendorabay'}</span>
                      <span className="dot"></span>
                      <span>{opp.type || 'Opportunity'}</span>
                      {opp.location && <><span className="dot"></span><span>{opp.location}</span></>}
                    </div>
                  </div>
                </div>
                {opp.description && <p className="thread-body">{opp.description.substring(0, 160)}{opp.description.length > 160 ? '…' : ''}</p>}
                <div className="thread-foot">
                  <div className="thread-foot-left">
                    {opp.deadline && (
                      <div className="thread-stat">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        Deadline: {new Date(opp.deadline).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )) : (
              <p style={{color: 'var(--muted)'}}>No opportunities yet</p>
            )}
          </div>
        </div>
      </section>

      )}

      {activeTab === 'members' && (
      <section className="biz-section">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Members</span>
              <h2 style={{marginTop: '11px'}}>Community Members</h2>
              <p>People who have joined this community and are actively participating.</p>
            </div>
            <button className="btn btn-outline btn-sm">View All Members →</button>
          </div>
          <div className="members-toolbar">
            <span className="label">Filter by</span>
            <button className="member-chip active">All</button>
            <button className="member-chip">Moderators</button>
            <button className="member-chip">New</button>
            <button className="member-chip">Active</button>
          </div>
          <div className="members-grid">
            {members.length > 0 ? members.map((member, i) => (
              <div key={member.id} className="member-card">
                <div className={`av av-${(i % 6) + 1}`}>
                  {member.first_name ? member.first_name.substring(0, 2).toUpperCase() : member.username.substring(0, 2).toUpperCase()}
                </div>
                <div className="member-name">{member.first_name ? `${member.first_name} ${member.last_name || ''}` : member.username}</div>
                {member.role && <div className="member-role">{member.role}</div>}
              </div>
            )) : (
              <p style={{color: 'var(--muted)'}}>No members yet</p>
            )}
          </div>
        </div>
      </section>

      )}

      {activeTab === 'events' && (
      <section className="biz-section alt events-section">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-sub">
              <span className="eyebrow">Events</span>
              <h2 style={{marginTop: '11px'}}>Upcoming Events</h2>
              <p>Workshops, meetups, critiques, studio tours and talks organized by this community.</p>
            </div>
            <button className="btn btn-solid btn-sm">Create Event</button>
          </div>
          <div className="events-list">
            {events.length > 0 ? events.map((event) => (
              <div key={event.id} className="event-row">
                <div className="event-date-block">
                  <div className="month">{new Date(event.date).toLocaleString('default', { month: 'short' }).toUpperCase()}</div>
                  <div className="day">{new Date(event.date).getDate()}</div>
                </div>
                <div className="event-body">
                  <div className="event-cat">{event.category || 'Event'}</div>
                  <div className="event-name">{event.title || 'Event'}</div>
                  <div className="event-info">
                    <div className="row">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      {event.time || 'TBD'}
                    </div>
                    <div className="row">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      {event.location || 'TBD'}
                    </div>
                  </div>
                </div>
                <button className="btn btn-outline btn-sm">Register</button>
              </div>
            )) : (
              <p style={{color: 'var(--muted)'}}>No events yet</p>
            )}
          </div>
        </div>
      </section>

      )}

      {/* Post composer modal */}
      {postModal && (
        <div className="cp-modal-overlay" onClick={() => setPostModal(null)}>
          <div className="cp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cp-modal-head">
              <h3>Create post{postModal !== 'text' ? ` — ${postModal.charAt(0).toUpperCase() + postModal.slice(1)}` : ''}</h3>
              <button className="cp-close" onClick={() => setPostModal(null)}>×</button>
            </div>
            <textarea
              className="cp-textarea"
              placeholder={postModal === 'poll' ? 'Ask a question…' : "What's on your mind?"}
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              autoFocus
            />
            {['image', 'video', 'audio'].includes(postModal) && (
              <div className="cp-upload-zone">
                <label className="cp-upload">
                  {postModal === 'image' ? `Add images${mediaFiles.length ? ` (${mediaFiles.length} selected)` : ''}` : mediaFiles.length ? mediaFiles[0].name : `Click to add ${postModal}`}
                  <input
                    type="file"
                    accept={`${postModal}/*`}
                    multiple={postModal === 'image'}
                    hidden
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      setMediaFiles(prev => postModal === 'image' ? [...prev, ...files] : files.slice(0, 1));
                      e.target.value = '';
                    }}
                  />
                </label>
                {postModal === 'image' && mediaFiles.length > 0 && (
                  <div className="cp-thumbs">
                    {mediaFiles.map((f, i) => (
                      <div key={i} className="cp-thumb">
                        <img src={mediaPreviews[i]} alt="" />
                        <button className="cp-thumb-del" onClick={() => setMediaFiles(mediaFiles.filter((_, j) => j !== i))}>×</button>
                      </div>
                    ))}
                  </div>
                )}
                {postModal !== 'image' && mediaFiles.length > 0 && (
                  postModal === 'video'
                    ? <video src={mediaPreviews[0]} controls className="cp-preview" />
                    : <audio src={mediaPreviews[0]} controls style={{ width: '100%' }} />
                )}
              </div>
            )}
            {postModal === 'poll' && (
              <div className="cp-poll-form">
                {pollOptions.map((opt, i) => (
                  <div key={i} className="cp-poll-form-row">
                    <input
                      value={opt}
                      placeholder={`Option ${i + 1}`}
                      onChange={(e) => setPollOptions(pollOptions.map((o, j) => j === i ? e.target.value : o))}
                    />
                    {pollOptions.length > 2 && (
                      <button className="cp-opt-del" onClick={() => setPollOptions(pollOptions.filter((_, j) => j !== i))}>×</button>
                    )}
                  </div>
                ))}
                {pollOptions.length < 6 && (
                  <button className="cp-add-opt" onClick={() => setPollOptions([...pollOptions, ''])}>+ Add option</button>
                )}
              </div>
            )}
            <button
              className="btn btn-solid cp-submit"
              onClick={submitPost}
              disabled={posting || (!postText.trim() && !mediaFiles.length && postModal !== 'poll')}
            >
              {posting ? (uploadProgress > 0 ? `Uploading… ${uploadProgress}%` : 'Posting…') : 'Post'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunityDetailPage;
