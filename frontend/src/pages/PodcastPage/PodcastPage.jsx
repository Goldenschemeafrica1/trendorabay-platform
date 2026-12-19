import React, { useState, useEffect, useRef, useMemo } from 'react';
import podcastService from '../../services/podcastService';
import podcastHostService from '../../services/podcastHostService';
import podcastGuestApplicationService from '../../services/podcastGuestApplicationService';
import './PodcastPage.css';

const PLAY_ICON = 'M8 5.5v13l11-6.5z';
const PAUSE_ICON = 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z';
const ARROW_ICON = 'M5 12h14M13 6l6 6-6 6';

const VIDEO_FILE_RE = /\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i;
const isVideoPodcast = (p) =>
  !!p && (!!p.videoUrl || (!!p.audioUrl && VIDEO_FILE_RE.test(p.audioUrl)));

const initials = (name = '') =>
  name.split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'T';

const formatDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const PodcastSkeleton = () => (
  <>
    {/* Featured skeleton */}
    <section className="section section--flush" aria-hidden="true">
      <div className="wrap">
        <div className="section-head">
          <div>
            <span className="sk sk-eyebrow" />
            <span className="sk sk-title" />
          </div>
        </div>
        <div className="featured sk-card">
          <span className="sk sk-featured-art" />
          <div className="sk-lines">
            <span className="sk sk-pill" />
            <span className="sk sk-title-lg" />
            <span className="sk sk-line" />
            <span className="sk sk-line sk-line--short" />
            <span className="sk sk-meta" />
          </div>
        </div>
      </div>
    </section>

    {/* Episodes skeleton */}
    <section className="section section--alt" aria-hidden="true">
      <div className="wrap">
        <div className="section-head">
          <div>
            <span className="sk sk-eyebrow" />
            <span className="sk sk-title" />
          </div>
        </div>
        <div className="episodes">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="ep-card sk-card">
              <span className="sk sk-ep-art" />
              <div className="sk-lines">
                <span className="sk sk-line sk-line--xs" />
                <span className="sk sk-line" />
                <span className="sk sk-meta" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Series skeleton */}
    <section className="section" aria-hidden="true">
      <div className="wrap">
        <div className="section-head">
          <div>
            <span className="sk sk-eyebrow" />
            <span className="sk sk-title" />
          </div>
        </div>
        <div className="series-list">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="series-row sk-card">
              <span className="sk sk-num" />
              <div className="sk-lines">
                <span className="sk sk-line" />
                <span className="sk sk-line sk-line--short" />
                <span className="sk sk-meta" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Voices skeleton */}
    <section className="section section--alt" aria-hidden="true">
      <div className="wrap">
        <div className="section-head">
          <div>
            <span className="sk sk-eyebrow" />
            <span className="sk sk-title" />
          </div>
        </div>
        <div className="voices">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="voice-card sk-card">
              <span className="sk sk-portrait" />
              <div className="sk-lines">
                <span className="sk sk-line" />
                <span className="sk sk-line sk-line--short" />
                <span className="sk sk-meta" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  </>
);

const PodcastPage = () => {
  const [podcasts, setPodcasts] = useState([]);
  const [hosts, setHosts] = useState([]);
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPodcast, setCurrentPodcast] = useState(null);
  const [videoPodcast, setVideoPodcast] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [subscribed, setSubscribed] = useState(false);
  const [activeSeries, setActiveSeries] = useState(null);
  const [guestForm, setGuestForm] = useState({
    name: '',
    email: '',
    phone: '',
    topic: '',
    bio: '',
    social_media: '',
  });
  const [guestStatus, setGuestStatus] = useState('idle'); // idle | submitting | success | error
  const [guestError, setGuestError] = useState('');
  const [guestFormOpen, setGuestFormOpen] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [podcastData, hostData, guestData] = await Promise.allSettled([
          podcastService.getPodcasts({ status: 'published' }),
          podcastHostService.getHosts({ status: 'active' }),
          podcastHostService.getFeaturedGuests(8),
        ]);

        if (podcastData.status === 'fulfilled') {
          setPodcasts(Array.isArray(podcastData.value) ? podcastData.value : []);
        } else {
          setError('Failed to load podcasts. Please try again later.');
        }

        if (hostData.status === 'fulfilled') {
          const rows = hostData.value?.data?.data || hostData.value?.data || [];
          setHosts(Array.isArray(rows) ? rows : []);
        }
        if (guestData.status === 'fulfilled') {
          const rows = guestData.value?.data?.data || guestData.value?.data || [];
          setGuests(Array.isArray(rows) ? rows : []);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const featuredPodcast =
    podcasts.find((p) => p.is_featured_guest) || podcasts[0] || null;
  const seriesList = useMemo(() => {
    const map = new Map();
    podcasts.forEach((p) => {
      const name = p.series || 'Trendorabay Podcast';
      if (!map.has(name)) {
        map.set(name, {
          name,
          description: p.description || '',
          host: p.host || '',
          count: 0,
        });
      }
      map.get(name).count += 1;
    });
    return Array.from(map.values());
  }, [podcasts]);

  const voices = useMemo(() => {
    const list = [];
    hosts.forEach((h) => {
      list.push({
        key: `host-${h.id}`,
        name: h.name,
        tag: 'Host',
        title: h.series ? `Host, ${h.series}` : 'Podcast Host',
        bio: h.bio || '',
        episodes: null,
      });
    });
    guests.forEach((g) => {
      list.push({
        key: `guest-${g.id}`,
        name: g.name,
        tag: 'Guest',
        title: 'Featured Guest',
        bio: g.bio || '',
        episodes: g.episode_count,
      });
    });
    return list.slice(0, 8);
  }, [hosts, guests]);

  const formatTime = (seconds) => {
    if (!seconds || Number.isNaN(seconds)) return '';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const isActivePodcast = (podcast) =>
    currentPodcast?.id === podcast.id && isPlaying;

  const handlePlay = (podcast, e) => {
    e?.stopPropagation?.();
    if (isVideoPodcast(podcast)) {
      audioRef.current?.pause();
      if (audioRef.current) audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setProgress(0);
      setCurrentPodcast(null);
      setVideoPodcast(podcast);
      return;
    }
    if (currentPodcast?.id === podcast.id) {
      if (isPlaying) {
        audioRef.current?.pause();
        setIsPlaying(false);
      } else {
        audioRef.current?.play().catch(() => setIsPlaying(false));
        setIsPlaying(true);
      }
      return;
    }
    setCurrentPodcast(podcast);
    setProgress(0);
    setDuration(0);
  };

  const handleStop = () => {
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
    setIsPlaying(false);
    setProgress(0);
    setCurrentPodcast(null);
  };

  const handleSeek = (e) => {
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    audioRef.current.currentTime = ratio * duration;
    setProgress(ratio * 100);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentPodcast) return;

    const onTime = () => {
      if (audio.duration) {
        setDuration(audio.duration);
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };
    const onEnd = () => {
      setIsPlaying(false);
      setProgress(0);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnd);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnd);
    };
  }, [currentPodcast]);

  // Autoplay whenever a new episode is selected
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentPodcast?.audioUrl) return;
    audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  }, [currentPodcast]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
    };
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSeriesClick = (name) => {
    setActiveSeries((prev) => (prev === name ? null : name));
    scrollTo('episodes');
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    setSubscribed(true);
  };

  const handleGuestChange = (e) => {
    const { name, value } = e.target;
    setGuestForm((prev) => ({ ...prev, [name]: value }));
    if (guestStatus === 'error') setGuestStatus('idle');
  };

  const handleGuestSubmit = async (e) => {
    e.preventDefault();
    if (!guestForm.name.trim() || !guestForm.email.trim() || !guestForm.bio.trim() || !guestForm.topic.trim()) {
      setGuestError('Please fill in your name, email, bio and topic.');
      setGuestStatus('error');
      return;
    }
    setGuestStatus('submitting');
    setGuestError('');
    try {
      await podcastGuestApplicationService.submitApplication({
        name: guestForm.name.trim(),
        email: guestForm.email.trim(),
        phone: guestForm.phone.trim() || null,
        bio: guestForm.bio.trim(),
        topic: guestForm.topic.trim(),
        social_media: guestForm.social_media.trim() || null,
      });
      setGuestStatus('success');
      setGuestForm({ name: '', email: '', phone: '', topic: '', bio: '', social_media: '' });
    } catch (err) {
      setGuestError(err?.response?.data?.error || 'Something went wrong. Please try again.');
      setGuestStatus('error');
    }
  };

  return (
    <div className="podcast-page">
      {/* Hero — same layout as the landing page hero */}
      <div className="landing-page">
        <section className="hero">
          <div className="hero-grid">
            <div>
              <div className="eyebrow">million in one podcast</div>
              <h1>Conversations that <em>move</em> ideas forward.</h1>
              <p>Discover conversations with entrepreneurs, innovators, creators and people shaping Africa's future.</p>
              <div className="hero-cta">
                <button type="button" className="dark-btn" onClick={() => scrollTo('episodes')}>
                  Explore episodes
                </button>
                <button type="button" className="light-btn" onClick={() => scrollTo('series')}>
                  Discover series
                </button>
              </div>
            </div>
            <div className="hero-art">
              <div className="tile ta"><img src="/landing-hero-3.jpeg" alt="Podcast cover" /></div>
              <div className="tile tb"><img src="/landing-hero-1.jpeg" alt="Podcast host" /></div>
              <div className="tile tc"><img src="/landing-hero-2.jpeg" alt="Podcast studio" /></div>
            </div>
          </div>
        </section>
      </div>

      {loading ? (
        <PodcastSkeleton />
      ) : error ? (
        <div className="wrap page-state">{error}</div>
      ) : podcasts.length === 0 ? (
        <div className="wrap page-state">No episodes available yet. Check back soon.</div>
      ) : (
        <>
          {/* Featured episode */}
          {featuredPodcast && (
            <section className="section section--flush" aria-labelledby="featured-title">
              <div className="wrap">
                <div className="section-head">
                  <div>
                    <p className="eyebrow">Featured</p>
                    <h2 className="section-title" id="featured-title">This week's conversation</h2>
                  </div>
                </div>

                <article className="featured">
                  <div className="featured__art">
                    <span className="featured__tag">Featured episode</span>
                    <img src={featuredPodcast.coverImage} alt={featuredPodcast.title} />
                  </div>

                  <div>
                    {featuredPodcast.series && <span className="pill">{featuredPodcast.series}</span>}
                    <h3>{featuredPodcast.title}</h3>
                    {(featuredPodcast.host || featuredPodcast.guest) && (
                      <p className="featured__people">
                        {featuredPodcast.host && (
                          <>Hosted by <b>{featuredPodcast.host}</b></>
                        )}
                        {featuredPodcast.host && featuredPodcast.guest && (
                          <span> · with </span>
                        )}
                        {featuredPodcast.guest && <b>{featuredPodcast.guest}</b>}
                      </p>
                    )}
                    {featuredPodcast.description && (
                      <p className="featured__desc">
                        {featuredPodcast.description.length > 260
                          ? `${featuredPodcast.description.slice(0, 260)}...`
                          : featuredPodcast.description}
                      </p>
                    )}

                    <div className="featured__meta">
                      {featuredPodcast.duration && <div><span>{featuredPodcast.duration}</span></div>}
                      {(featuredPodcast.published_at || featuredPodcast.created_at) && (
                        <div><span>{formatDate(featuredPodcast.published_at || featuredPodcast.created_at)}</span></div>
                      )}
                      {featuredPodcast.episode_number && <div><span>Episode {featuredPodcast.episode_number}</span></div>}
                    </div>

                    <div className="featured__actions">
                      <button
                        type="button"
                        className="btn btn--primary"
                        onClick={() => handlePlay(featuredPodcast)}
                      >
                        <span className="icon">
                          {isActivePodcast(featuredPodcast) ? (
                            <svg viewBox="0 0 24 24"><path d={PAUSE_ICON} fill="currentColor" /></svg>
                          ) : (
                            <svg viewBox="0 0 24 24"><path d={PLAY_ICON} fill="currentColor" /></svg>
                          )}
                        </span>
                        {isActivePodcast(featuredPodcast)
                          ? 'Pause'
                          : isVideoPodcast(featuredPodcast) ? 'Watch now' : 'Listen now'}
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            </section>
          )}

          {/* Latest episodes */}
          <section className="section section--alt" id="episodes" aria-labelledby="episodes-title">
            <div className="wrap">
              <div className="section-head">
                <div>
                  <p className="eyebrow">Latest</p>
                  <h2 className="section-title" id="episodes-title">Fresh from the studio</h2>
                </div>
                {activeSeries && (
                  <button type="button" className="series-filter-chip" onClick={() => setActiveSeries(null)}>
                    {activeSeries} ×
                  </button>
                )}
              </div>

              <div className="episodes">
                {(activeSeries
                  ? podcasts.filter((p) => (p.series || 'Trendorabay Podcast') === activeSeries)
                  : podcasts
                ).map((podcast, index) => (
                  <article
                    key={podcast.id || index}
                    className="ep-card"
                    onClick={() => handlePlay(podcast)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') handlePlay(podcast);
                    }}
                  >
                    <div className="ep-card__media">
                      <img src={podcast.coverImage} alt={podcast.title} />
                      {isVideoPodcast(podcast) && <span className="ep-card__badge">Video</span>}
                      <button
                        type="button"
                        className="ep-card__play"
                        aria-label={isActivePodcast(podcast) ? 'Pause episode' : 'Play episode'}
                        onClick={(e) => handlePlay(podcast, e)}
                      >
                        {isActivePodcast(podcast) ? (
                          <svg viewBox="0 0 24 24"><path d={PAUSE_ICON} fill="currentColor" /></svg>
                        ) : (
                          <svg viewBox="0 0 24 24"><path d={PLAY_ICON} fill="currentColor" /></svg>
                        )}
                      </button>
                    </div>
                    <div className="ep-card__body">
                      <span className="ep-card__series">{podcast.series || 'Trendorabay Podcast'}</span>
                      <h3 className="ep-card__title">{podcast.title}</h3>
                      <div className="ep-card__meta">
                        <span>{formatDate(podcast.published_at || podcast.created_at)}</span>
                        {podcast.duration && <><i aria-hidden="true" /><span>{podcast.duration}</span></>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Series */}
          {seriesList.length > 0 && (
            <section className="section" id="series" aria-labelledby="series-title">
              <div className="wrap">
                <div className="section-head">
                  <div>
                    <p className="eyebrow">Original productions</p>
                    <h2 className="section-title" id="series-title">Podcast series</h2>
                  </div>
                </div>

                <div className="series-list">
                  {seriesList.map((series, index) => (
                    <button
                      key={series.name}
                      type="button"
                      className="series-row"
                      onClick={() => handleSeriesClick(series.name)}
                    >
                      <span className="series-row__num">{String(index + 1).padStart(2, '0')}</span>
                      <div className="series-row__body">
                        <h3>{series.name}</h3>
                        {series.description && (
                          <p>
                            {series.description.length > 130
                              ? `${series.description.slice(0, 130)}...`
                              : series.description}
                          </p>
                        )}
                        <p className="series-row__meta">
                          {series.host ? `${series.host} · ` : ''}
                          {series.count} {series.count === 1 ? 'episode' : 'episodes'}
                        </p>
                      </div>
                      <span className="series-row__arrow" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ARROW_ICON} /></svg>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Hosts & guests */}
          {voices.length > 0 && (
            <section className="section section--alt" id="voices" aria-labelledby="voices-title">
              <div className="wrap">
                <div className="section-head">
                  <div>
                    <p className="eyebrow">The voices</p>
                    <h2 className="section-title" id="voices-title">Hosts &amp; guests</h2>
                  </div>
                </div>

                <div className="voices">
                  {voices.map((voice, index) => (
                    <article key={voice.key} className="voice-card">
                      <div className={`voice-portrait voice-portrait--${(index % 4) + 1}`}>
                        <span className="voice-portrait__initials" aria-hidden="true">
                          {initials(voice.name)}
                        </span>
                        <span className="voice-tag">{voice.tag}</span>
                      </div>
                      <div className="voice-body">
                        <h3 className="voice-name">{voice.name}</h3>
                        <p className="voice-title">{voice.title}</p>
                        {voice.bio && <p className="voice-bio">{voice.bio}</p>}
                        {voice.episodes != null && voice.episodes > 0 && (
                          <p className="voice-episodes">{voice.episodes} {voice.episodes === 1 ? 'episode' : 'episodes'}</p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Subscribe */}
          <section className="section" id="subscribe" aria-labelledby="subscribe-title">
            <div className="wrap">
              <div className="subscribe">
                <div>
                  <p className="eyebrow">Newsletter</p>
                  <h2 id="subscribe-title">Never miss a conversation.</h2>
                  <p>Stay connected to the latest conversations, ideas and perspectives from Trendorabay Podcasts.</p>
                </div>
                <div>
                  <form className="sub-form" onSubmit={handleSubscribe} noValidate>
                    <label className="sr-only" htmlFor="podcast-email">Email address</label>
                    <input
                      id="podcast-email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      disabled={subscribed}
                    />
                    <button className="btn" type="submit" disabled={subscribed}>
                      {subscribed ? 'Subscribed' : 'Subscribe'}
                    </button>
                  </form>
                  <p className="sub-note">One thoughtful email each week. Unsubscribe anytime.</p>
                  {subscribed && <p className="sub-thanks">You're in. Watch your inbox.</p>}
                </div>
              </div>
            </div>
          </section>

          {/* Guest applications */}
          <section className="section section--alt" id="guest" aria-labelledby="guest-title">
            <div className="wrap">
              <div className="guest-apply">
                <div>
                  <p className="eyebrow">Guest applications</p>
                  <h2 id="guest-title">Want to be a guest on the show?</h2>
                  <p>
                    We feature entrepreneurs, innovators, creators and thinkers shaping Africa's future.
                    Tell us who you are and what you'd like to talk about — we review every application.
                  </p>
                </div>
                <div>
                  {guestStatus === 'success' ? (
                    <div className="guest-success">
                      <h3>Application received.</h3>
                      <p>Thanks for reaching out — we'll be in touch if there's a good fit for an upcoming episode.</p>
                    </div>
                  ) : !guestFormOpen ? (
                    <button
                      type="button"
                      className="btn btn--primary guest-cta"
                      onClick={() => setGuestFormOpen(true)}
                    >
                      Apply to be a guest
                    </button>
                  ) : (
                    <form className="guest-form" onSubmit={handleGuestSubmit} noValidate>
                      <div className="guest-form__row">
                        <div className="guest-field">
                          <label htmlFor="guest-name">Full name *</label>
                          <input
                            id="guest-name"
                            name="name"
                            type="text"
                            placeholder="Amara Okafor"
                            autoComplete="name"
                            value={guestForm.name}
                            onChange={handleGuestChange}
                            required
                          />
                        </div>
                        <div className="guest-field">
                          <label htmlFor="guest-email">Email address *</label>
                          <input
                            id="guest-email"
                            name="email"
                            type="email"
                            placeholder="you@example.com"
                            autoComplete="email"
                            value={guestForm.email}
                            onChange={handleGuestChange}
                            required
                          />
                        </div>
                      </div>
                      <div className="guest-form__row">
                        <div className="guest-field">
                          <label htmlFor="guest-topic">Topic you'd like to discuss *</label>
                          <input
                            id="guest-topic"
                            name="topic"
                            type="text"
                            placeholder="e.g. Building a fintech for rural farmers"
                            value={guestForm.topic}
                            onChange={handleGuestChange}
                            required
                          />
                        </div>
                        <div className="guest-field">
                          <label htmlFor="guest-phone">Phone (optional)</label>
                          <input
                            id="guest-phone"
                            name="phone"
                            type="tel"
                            placeholder="+234 ..."
                            autoComplete="tel"
                            value={guestForm.phone}
                            onChange={handleGuestChange}
                          />
                        </div>
                      </div>
                      <div className="guest-field">
                        <label htmlFor="guest-bio">Short bio *</label>
                        <textarea
                          id="guest-bio"
                          name="bio"
                          rows="3"
                          placeholder="Who you are, what you do, and why you'd make a great guest."
                          value={guestForm.bio}
                          onChange={handleGuestChange}
                          required
                        />
                      </div>
                      <div className="guest-field">
                        <label htmlFor="guest-social">Social links (optional)</label>
                        <input
                          id="guest-social"
                          name="social_media"
                          type="text"
                          placeholder="LinkedIn, X, website…"
                          value={guestForm.social_media}
                          onChange={handleGuestChange}
                        />
                      </div>
                      {guestStatus === 'error' && <p className="guest-error">{guestError}</p>}
                      <button className="btn btn--primary" type="submit" disabled={guestStatus === 'submitting'}>
                        {guestStatus === 'submitting' ? 'Submitting…' : 'Submit application'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Video player modal */}
      {videoPodcast && (
        <div className="video-modal" onClick={() => setVideoPodcast(null)}>
          <div className="video-modal__box" onClick={(e) => e.stopPropagation()}>
            <div className="video-modal__head">
              <div>
                <span className="video-modal__label">Now Playing</span>
                <h3>{videoPodcast.title}</h3>
                <p>{[videoPodcast.series, videoPodcast.host, videoPodcast.guest]
                  .filter(Boolean)
                  .join(' · ')}</p>
              </div>
              <button
                type="button"
                className="video-modal__close"
                onClick={() => setVideoPodcast(null)}
                aria-label="Close video player"
              >
                ✕
              </button>
            </div>
            <video
              src={videoPodcast.videoUrl || videoPodcast.audioUrl}
              poster={videoPodcast.coverImage}
              controls
              autoPlay
              playsInline
              preload="metadata"
            />
          </div>
        </div>
      )}

      {/* Bottom player */}
      {currentPodcast && (
        <div className="player-bar">
          <div className="player-cover">
            <img src={currentPodcast.coverImage} alt={currentPodcast.title} />
          </div>
          <div className="player-info">
            <span className="player-label">Now Playing</span>
            <h4>{currentPodcast.title}</h4>
            <p>{[currentPodcast.series, currentPodcast.host, currentPodcast.guest]
              .filter(Boolean)
              .join(' · ')}</p>
          </div>
          <div className="player-controls">
            <button
              type="button"
              className="player-play"
              onClick={() => handlePlay(currentPodcast)}
            >
              {isPlaying ? (
                <svg viewBox="0 0 24 24"><path d={PAUSE_ICON} fill="currentColor" /></svg>
              ) : (
                <svg viewBox="0 0 24 24"><path d={PLAY_ICON} fill="currentColor" /></svg>
              )}
            </button>
            <button type="button" className="player-close" onClick={handleStop}>
              ✕
            </button>
          </div>
          <div className="player-progress-wrap">
            <span className="player-time">{formatTime(audioRef.current?.currentTime || 0)}</span>
            <div className="player-progress" onClick={handleSeek}>
              <div className="player-progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <span className="player-time">{formatTime(duration)}</span>
          </div>
          <audio ref={audioRef} src={currentPodcast.audioUrl} preload="metadata" />
        </div>
      )}
    </div>
  );
};

export default PodcastPage;
